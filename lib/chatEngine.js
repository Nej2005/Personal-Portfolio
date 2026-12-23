import { portfolioContextPrompt } from '../src/data/portfolioContext.js';
import { buildNavLinks, getGroundedFallbackResponse } from '../src/data/fallbackResponses.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

export const DEFAULT_MODEL_CANDIDATES = [
  'gemini-flash-lite-latest',
  'gemini-flash-latest',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3-flash-preview',
];

const PERMANENT_FAIL_COOLDOWN_MS = 60 * 60 * 1000; // 60 min for retired / unsupported models (404 / 400)
const TRANSIENT_FAIL_COOLDOWN_MS = 2 * 60 * 1000;  // 2 min for 429 / 5xx / timeouts / empty text
const DISCOVERY_CACHE_TTL_MS = 15 * 60 * 1000;     // 15 min cache for ListModels

const TOTAL_REQUEST_BUDGET_MS = 22000;
const PRIMARY_ATTEMPT_TIMEOUT_MS = 7000;
const FALLBACK_ATTEMPT_TIMEOUT_MS = 6000;
const DISCOVERY_TIMEOUT_MS = 4000;
const MAX_MODEL_ATTEMPTS = 6;
const MAX_HISTORY_MESSAGES = 20;

const EXCLUDED_MODEL_REGEX = /(tts|image|banana|lyria|transcribe|embedding|aqa|vision|robotics|computer-use|customtools|antigravity|audio|live|veo)/i;

// Module-level caches persisted across warm serverless invocations
const modelCooldownUntil = new Map();
let discoveredModelsCache = { models: [], expiresAt: 0 };

export function resetChatEngineCaches() {
  modelCooldownUntil.clear();
  discoveredModelsCache = { models: [], expiresAt: 0 };
}

function normalizeModelName(name) {
  if (!name || typeof name !== 'string') return '';
  return name.trim().replace(/^['"]|['"]$/g, '').replace(/^models\//i, '').trim();
}

function cleanApiKey(key) {
  if (!key || typeof key !== 'string') return '';
  return key.trim().replace(/^['"]|['"]$/g, '').trim();
}

function isInCooldown(model, now = Date.now()) {
  const until = modelCooldownUntil.get(model);
  if (!until) return false;
  if (now >= until) {
    modelCooldownUntil.delete(model);
    return false;
  }
  return true;
}

function setCooldown(model, durationMs) {
  modelCooldownUntil.set(model, Date.now() + durationMs);
}

export function buildContents(messages, message) {
  const normalized = [];

  if (Array.isArray(messages)) {
    const recent = messages.slice(-MAX_HISTORY_MESSAGES);
    for (const m of recent) {
      const text = typeof m?.content === 'string' ? m.content.trim() : '';
      if (!text) continue;
      const role = m.role === 'user' ? 'user' : 'model';
      normalized.push({ role, text });
    }
  }

  const fallbackUserText = typeof message === 'string' ? message.trim() : '';

  // Drop leading model messages — Gemini generateContent requires starting with a user turn
  while (normalized.length > 0 && normalized[0].role !== 'user') {
    normalized.shift();
  }

  // Merge consecutive same-role turns
  const merged = [];
  for (const item of normalized) {
    const prev = merged[merged.length - 1];
    if (prev && prev.role === item.role) {
      prev.text = `${prev.text}\n\n${item.text}`;
    } else {
      merged.push({ role: item.role, text: item.text });
    }
  }

  // Ensure the final message is from the user
  if (merged.length === 0) {
    if (fallbackUserText) {
      merged.push({ role: 'user', text: fallbackUserText });
    }
  } else if (merged[merged.length - 1].role !== 'user' && fallbackUserText) {
    merged.push({ role: 'user', text: fallbackUserText });
  }

  return merged.map((m) => ({
    role: m.role,
    parts: [{ text: m.text }],
  }));
}

function parseSemverScore(name) {
  const match = name.match(/(\d+)(?:\.(\d+))?/);
  if (!match) return 0;
  const major = Number(match[1]) || 0;
  const minor = Number(match[2]) || 0;
  return major * 100 + minor;
}

function rankDiscoveredModel(model) {
  const lower = model.toLowerCase();
  if (lower === 'gemini-flash-lite-latest') return [0, 0, 0];
  if (lower === 'gemini-flash-latest') return [0, 1, 0];

  const ver = parseSemverScore(lower);
  const isPreview = lower.includes('preview') ? 1 : 0;

  if (/^gemini-.*flash-lite/.test(lower)) return [1, -ver, isPreview];
  if (/^gemini-.*flash/.test(lower)) return [2, -ver, isPreview];
  if (lower === 'gemini-pro-latest') return [3, -99999, 0];
  if (/^gemini-.*pro/.test(lower)) return [3, -ver, isPreview];
  if (/^gemma-/.test(lower)) return [4, -ver, isPreview];
  return [5, -ver, isPreview];
}

function compareRanks(a, b) {
  const ra = rankDiscoveredModel(a);
  const rb = rankDiscoveredModel(b);
  for (let i = 0; i < ra.length; i++) {
    if (ra[i] !== rb[i]) return ra[i] - rb[i];
  }
  return a.localeCompare(b);
}

async function discoverLiveModels(apiKey, deadlineMs, forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && discoveredModelsCache.models.length > 0 && now < discoveredModelsCache.expiresAt) {
    return discoveredModelsCache.models;
  }

  const remaining = deadlineMs - now;
  if (remaining < 1000) return discoveredModelsCache.models;

  try {
    const res = await fetch(`${GEMINI_API_BASE}/models`, {
      method: 'GET',
      headers: {
        'x-goog-api-key': apiKey,
      },
      signal: AbortSignal.timeout(Math.min(DISCOVERY_TIMEOUT_MS, remaining)),
    });

    if (!res.ok) {
      return discoveredModelsCache.models;
    }

    const data = await res.json();
    const rawModels = Array.isArray(data?.models) ? data.models : [];

    const filtered = rawModels
      .filter((m) => {
        const methods = m?.supportedGenerationMethods;
        if (!Array.isArray(methods) || !methods.includes('generateContent')) return false;
        const name = normalizeModelName(m?.name);
        if (!/^(gemini|gemma)-/i.test(name)) return false;
        if (EXCLUDED_MODEL_REGEX.test(name)) return false;
        return true;
      })
      .map((m) => normalizeModelName(m.name));

    const unique = [...new Set(filtered)].sort(compareRanks);
    discoveredModelsCache = {
      models: unique,
      expiresAt: Date.now() + DISCOVERY_CACHE_TTL_MS,
    };
    return unique;
  } catch {
    return discoveredModelsCache.models;
  }
}

function extractReplyText(json) {
  const parts = json?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts
    .filter((p) => !p?.thought && typeof p?.text === 'string')
    .map((p) => p.text)
    .join('')
    .trim();
}

async function callGeminiModel(apiKey, model, contents, timeoutMs) {
  try {
    const res = await fetch(`${GEMINI_API_BASE}/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: portfolioContextPrompt }],
        },
        contents,
        generationConfig: {
          temperature: 0.7,
        },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const errStatus = errBody?.error?.status || '';
      const errMessage = errBody?.error?.message || res.statusText || '';
      const summary = `${res.status}${errStatus ? ` ${errStatus}` : ''}: ${errMessage.slice(0, 140)}`;

      if (res.status === 401 || res.status === 403 || /API_KEY_INVALID/i.test(errMessage)) {
        return { ok: false, authError: true, reason: summary };
      }

      const isUnsupportedModel =
        res.status === 404 ||
        (res.status === 400 && /model|not found|not supported|deprecated/i.test(errMessage));

      setCooldown(model, isUnsupportedModel ? PERMANENT_FAIL_COOLDOWN_MS : TRANSIENT_FAIL_COOLDOWN_MS);
      return { ok: false, permanent: isUnsupportedModel, reason: summary };
    }

    const data = await res.json();
    const reply = extractReplyText(data);
    if (!reply) {
      setCooldown(model, TRANSIENT_FAIL_COOLDOWN_MS);
      return { ok: false, reason: 'empty response text' };
    }

    modelCooldownUntil.delete(model);
    return { ok: true, reply };
  } catch (err) {
    const isTimeout = err?.name === 'AbortError' || err?.name === 'TimeoutError';
    setCooldown(model, TRANSIENT_FAIL_COOLDOWN_MS);
    return {
      ok: false,
      reason: isTimeout ? `timeout after ${timeoutMs}ms` : err?.message || 'network error',
    };
  }
}

function buildFallbackPayload(userPrompt) {
  const reply = getGroundedFallbackResponse(userPrompt);
  const navLinks = buildNavLinks(reply);
  return {
    reply,
    model: 'nini-fallback',
    fallback: true,
    navLinks: navLinks.length > 0 ? navLinks : undefined,
  };
}

export async function generateChatResponse({
  messages,
  message,
  apiKey,
  configuredModel,
  _testOverrides,
} = {}) {
  const userPrompt =
    (typeof message === 'string' && message.trim()) ||
    (Array.isArray(messages) && messages.length > 0 ? String(messages[messages.length - 1]?.content || '').trim() : '');

  const key = cleanApiKey(apiKey);
  if (!key) {
    return buildFallbackPayload(userPrompt);
  }

  const contents = buildContents(messages, userPrompt);
  if (contents.length === 0) {
    return buildFallbackPayload(userPrompt);
  }

  const baseCandidates = Array.isArray(_testOverrides?.staticCandidates)
    ? _testOverrides.staticCandidates
    : DEFAULT_MODEL_CANDIDATES;

  const primary = normalizeModelName(configuredModel);
  const staticQueue = [...new Set([primary, ...baseCandidates.map(normalizeModelName)].filter(Boolean))];

  const startMs = Date.now();
  const deadlineMs = startMs + TOTAL_REQUEST_BUDGET_MS;
  const attempted = new Set();
  const failures = [];
  let attempts = 0;

  const tryCandidate = async (model, isFirstAttempt) => {
    if (!model || attempted.has(model) || attempts >= MAX_MODEL_ATTEMPTS) return null;
    const remainingMs = deadlineMs - Date.now();
    if (remainingMs < 1500) return null;

    attempted.add(model);
    attempts += 1;
    const perAttemptCap = isFirstAttempt ? PRIMARY_ATTEMPT_TIMEOUT_MS : FALLBACK_ATTEMPT_TIMEOUT_MS;
    const timeoutMs = Math.min(perAttemptCap, remainingMs);

    const result = await callGeminiModel(key, model, contents, timeoutMs);
    if (result.ok) {
      const navLinks = buildNavLinks(result.reply);
      return {
        reply: result.reply,
        model,
        navLinks: navLinks.length > 0 ? navLinks : undefined,
      };
    }

    failures.push(`${model} (${result.reason})`);
    if (result.authError) {
      return { authError: true };
    }
    return null;
  };

  // Phase 1: Try healthy (non-cooled-down) static candidates
  const healthyStatic = staticQueue.filter((m) => !isInCooldown(m));
  for (const model of healthyStatic) {
    const outcome = await tryCandidate(model, attempts === 0);
    if (outcome?.authError) break;
    if (outcome) return outcome;
  }

  // Phase 2: Self-healing discovery via ListModels if all static candidates failed or were cooled down
  const authFailed = failures.some((f) => /\b(401|403)\b|API_KEY_INVALID/i.test(f));
  if (!authFailed && attempts < MAX_MODEL_ATTEMPTS && deadlineMs - Date.now() >= 2500) {
    const discovered = await discoverLiveModels(key, deadlineMs);
    const healthyDiscovered = discovered.filter((m) => !attempted.has(m) && !isInCooldown(m));

    for (const model of healthyDiscovered) {
      const outcome = await tryCandidate(model, attempts === 0);
      if (outcome?.authError) break;
      if (outcome) return outcome;
    }
  }

  // Phase 3: Last-resort retry on any cooled-down static candidates if we still haven't hit attempt cap
  const authFailedFinal = failures.some((f) => /\b(401|403)\b|API_KEY_INVALID/i.test(f));
  if (!authFailedFinal && attempts < MAX_MODEL_ATTEMPTS && deadlineMs - Date.now() >= 2500) {
    const remainingStatic = staticQueue.filter((m) => !attempted.has(m));
    for (const model of remainingStatic) {
      const outcome = await tryCandidate(model, false);
      if (outcome?.authError) break;
      if (outcome) return outcome;
    }
  }

  console.warn(`Chat engine falling back to grounded response after failures: ${failures.join(' | ')}`);
  return buildFallbackPayload(userPrompt);
}
