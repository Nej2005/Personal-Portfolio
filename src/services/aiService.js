import { buildNavLinks, getGroundedFallbackResponse } from '../data/fallbackResponses';

const CHAT_REQUEST_TIMEOUT_MS = 28000;
const RETRY_DELAY_MS = 500;

async function postChatRequest(messages, activeQuestion) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CHAT_REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        message: activeQuestion,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const err = new Error(errData.error || `Server responded with status ${res.status}`);
      err.status = res.status;
      throw err;
    }

    return await res.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function sendChatMessage(messages, activeQuestion) {
  let lastError;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const data = await postChatRequest(messages, activeQuestion);
      return {
        reply: data.reply,
        ...(data.navLinks ? { navLinks: data.navLinks } : {}),
      };
    } catch (error) {
      lastError = error;
      const isTransient = !error.status || error.status >= 500;
      if (attempt === 0 && isTransient) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
        continue;
      }
      break;
    }
  }

  console.error('aiService sendChatMessage error:', lastError);
  const reply = getGroundedFallbackResponse(activeQuestion);
  const navLinks = buildNavLinks(reply);
  return {
    reply,
    ...(navLinks.length > 0 ? { navLinks } : {}),
  };
}

let currentUtterance = null;
let cachedVoices = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  cachedVoices = window.speechSynthesis.getVoices() || [];
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoices = window.speechSynthesis.getVoices() || [];
  };
}

const femaleVoiceKeywords = [
  'zira',
  'jenny',
  'aria',
  'samantha',
  'victoria',
  'karen',
  'susan',
  'hazel',
  'catherine',
  'clara',
  'sonia',
  'natasha',
  'libby',
  'neerja',
  'fiona',
  'tessa',
  'stephanie',
  'moira',
  'female',
  'woman'
];

const maleVoiceKeywords = [
  'david',
  'mark',
  'george',
  'richard',
  'guy',
  'stefan',
  'paul',
  'male',
  'man',
  'boy',
  'james',
  'steve',
  'daniel',
  'oliver',
  'brian',
  'christopher',
  'eric'
];

function getSoftFemaleVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = (cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices()) || [];
  if (voices.length === 0) return null;

  const topFemaleVoice = voices.find(v => {
    const name = (v.name || '').toLowerCase();
    const isMale = maleVoiceKeywords.some(m => name.includes(m));
    if (isMale) return false;
    return femaleVoiceKeywords.some(f => name.includes(f));
  });

  if (topFemaleVoice) return topFemaleVoice;

  const nonMaleEnglishVoice = voices.find(v => {
    const name = (v.name || '').toLowerCase();
    const lang = (v.lang || '').toLowerCase();
    const isEnglish = lang.startsWith('en') || lang.startsWith('fil');
    const isMale = maleVoiceKeywords.some(m => name.includes(m));
    return isEnglish && !isMale;
  });

  if (nonMaleEnglishVoice) return nonMaleEnglishVoice;

  return voices.find(v => {
    const name = (v.name || '').toLowerCase();
    return !maleVoiceKeywords.some(m => name.includes(m));
  }) || voices[0] || null;
}

export function speakText(text, onStart, onEnd, onError) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onError) onError(new Error('Speech synthesis is not supported on this browser.'));
    return;
  }

  stopSpeaking();

  const cleanText = text
    .replace(/[#*`_~[\]()]/g, '')
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  
  utterance.rate = 0.92;
  utterance.pitch = 1.22;
  utterance.lang = 'en-US';

  const softVoice = getSoftFemaleVoice();
  if (softVoice) {
    utterance.voice = softVoice;
  }

  utterance.onstart = () => {
    if (onStart) onStart();
  };

  utterance.onend = () => {
    currentUtterance = null;
    if (onEnd) onEnd();
  };

  utterance.onerror = (err) => {
    currentUtterance = null;
    if (onError) onError(err);
  };

  currentUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    currentUtterance = null;
  }
}
