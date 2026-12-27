import { portfolioData } from './portfolioData.js';
import { joinNames, projectListMarkdown, projectNames, projectNavLinks, projectShortName } from './projectSummary.js';

export function buildNavLinks(replyText) {
  const text = replyText || '';
  const links = [...projectNavLinks(text)];

  if (/careercat|experience|junior software developer|team lead|promot/i.test(text)) {
    links.push({ label: 'View Experience', target: '#experience' });
  }
  if (/certification|certificate|alibaba|packetworx|phildev|isite/i.test(text)) {
    links.push({ label: 'View Certifications', target: '#certifications' });
  }
  if (
    /skill|technolog|stack|programming language|developer tool/i.test(text) &&
    (links.length === 0 || /programming language|developer tool|tech stack|technical skill/i.test(text))
  ) {
    links.push({ label: 'View Skills', target: '#skills' });
  }
  if (/contact|email|phone|reach her|hire/i.test(text)) {
    links.push({ label: 'Contact Jenny', target: '#contact' });
  }

  const seen = new Set();
  return links.filter((link) => {
    if (!link?.target || seen.has(link.target)) return false;
    seen.add(link.target);
    return true;
  });
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findMentionedProject(promptLower) {
  const aliases = {
    'personal-portfolio': ['personal portfolio', 'developer portfolio', 'this portfolio'],
    'barbeque-ni-bebang': ['barbeque ni bebang', 'bbq ni bebang', 'bebang'],
    'ban-tray': ['ban-tray', 'bantray', 'ban tray', 'quota', 'tray monitor'],
    kusa: ['kusa', 'form filler'],
    'stat-app': ['stat!', 'stat app', 'stat', 'to-do board', 'todo board', 'kanban'],
    virspacio: ['virspacio', 'ticketing', 'help desk', 'ojt project', 'ojt'],
    tuklas: ['tuklas', 'examguard', 'examination system'],
    'plp-lost-and-found': ['lost and found', 'lforls'],
    'svms-system': ['svms', 'student violation'],
  };

  for (const project of portfolioData.projects) {
    const shortName = projectShortName(project).toLowerCase().replace(/[^\w\s]+$/g, '').trim();
    const candidates = aliases[project.id] || [shortName, project.id.replace(/-/g, ' ')];

    for (const term of candidates) {
      if (!term) continue;
      if (term === 'personal portfolio' || term === 'developer portfolio' || term === 'this portfolio') {
        if (promptLower.includes(term)) return project;
        continue;
      }
      const pattern = new RegExp(`(^|[^\\w])${escapeRegExp(term)}(?!\\w)`, 'i');
      if (pattern.test(promptLower)) {
        return project;
      }
    }
  }
  return null;
}

function formatProjectDetail(project) {
  const lines = [
    `**${project.title}**${project.category ? ` (${project.category})` : ''}`,
    '',
    project.description,
    '',
    `- **Technologies**: ${project.technologies.join(', ')}`,
  ];
  if (project.role) {
    lines.push(`- **Role**: ${project.role}`);
  }
  if (project.githubUrl) {
    lines.push(`- **GitHub**: ${project.githubUrl}`);
  } else if (project.repoLabel) {
    lines.push(`- **Repository**: ${project.repoLabel}`);
  }
  if (project.demoUrl) {
    lines.push(`- **Live Demo**: ${project.demoUrl}`);
  }
  return lines.join('\n');
}

export function getGroundedFallbackResponse(prompt) {
  const p = (prompt || '').toLowerCase().trim();
  const { personal, about, experience = [], projects, skills, certifications } = portfolioData;
  const latestExp = experience[0];

  // Identity
  if (/\b(who are you|your name|what are you|nini)\b/.test(p)) {
    return `Hi! I'm **Nini**, ${personal.name}'s AI portfolio assistant. I can tell you about her projects, work experience, technical skills, achievements, and certifications.`;
  }

  // Experience / CareerCat
  if (
    latestExp &&
    /\b(experience|careercat|job|company|internship|employment|work history|current role|her role|working|promoted|promotion|team lead)\b/.test(p)
  ) {
    if (Array.isArray(latestExp.roles) && latestExp.roles.length > 0) {
      const current = latestExp.roles[0];
      const previous = latestExp.roles.slice(1);
      const currentHighlights = (current.highlights || []).map((h) => `- ${h}`).join('\n');
      const previousText = previous
        .map((r) => `- **${r.title}** (${r.period}) — ${r.summary}`)
        .join('\n');
      return [
        `${personal.name} is currently **${current.title} (${latestExp.employmentType})** at **${latestExp.company}** (${latestExp.period}, ${latestExp.location})${latestExp.promotedDate ? `, promoted on **${latestExp.promotedDate}**` : ''}.`,
        '',
        current.summary,
        '',
        currentHighlights,
        ...(previousText ? ['', '**Previous Role at CareerCat**:', previousText] : []),
        '',
        `**Technologies**: ${latestExp.technologies.join(', ')}`,
      ].join('\n');
    }

    const highlights = latestExp.highlights.map((h) => `- ${h}`).join('\n');
    return [
      `${personal.name} is working as a **${latestExp.role} (${latestExp.employmentType})** at **${latestExp.company}** (${latestExp.period}, ${latestExp.location}).`,
      '',
      latestExp.summary,
      '',
      highlights,
      '',
      `**Technologies**: ${latestExp.technologies.join(', ')}`,
    ].join('\n');
  }

  // Specific project match
  const matchedProject = findMentionedProject(p);
  if (matchedProject && !/\b(projects|all projects|list)\b/.test(p)) {
    return formatProjectDetail(matchedProject);
  }

  // General projects
  if (/\b(project|projects|built|system|systems|app|apps|extension|website|best project)\b/.test(p)) {
    return `Here are the projects ${personal.name} has built:\n\n${projectListMarkdown()}`;
  }

  // Skills & technologies
  if (/\b(technology|technologies|skill|skills|language|languages|tool|tools|stack|know|tech)\b/.test(p)) {
    const langList = skills.programmingLanguages.map((s) => s.name).join(', ');
    const toolList = skills.developerTools.map((t) => `- **${t.name}**: ${t.usedIn}`).join('\n');
    return [
      `${personal.name} works across backend, web, desktop, and browser extension development:`,
      '',
      `**Languages & Frameworks**: ${langList}`,
      '',
      '**Developer Tools**:',
      toolList,
    ].join('\n');
  }

  // GitHub
  if (/\b(github|git|repo|repos|repository|repositories|account|accounts)\b/.test(p)) {
    const personalGh = personal.githubAccounts?.personal;
    const schoolGh = personal.githubAccounts?.school;
    return [
      `${personal.name} maintains two GitHub profiles:`,
      '',
      `- **${personalGh?.label || 'Personal GitHub'}** (@${personalGh?.username || personal.githubUsername}): ${personalGh?.description || 'Personal builds & capstone systems'} (${personalGh?.url || personal.github})`,
      `- **${schoolGh?.label || 'School / Academic GitHub'}** (@${schoolGh?.username || 'jennyH25'}): ${schoolGh?.description || 'Academic coursework & university projects'} (${schoolGh?.url || 'https://github.com/jennyH25'})`,
    ].join('\n');
  }

  // Certifications
  if (/\b(certification|certifications|certificate|certificates|workshop|workshops|alibaba|packetworx|phildev|isite)\b/.test(p)) {
    const certList = certifications
      .map((c) => `- **${c.name}** — ${c.issuer} (${c.year})`)
      .join('\n');
    return `${personal.name}'s verified certifications and workshop completions include:\n\n${certList}`;
  }

  // Achievements / Education
  if (/\b(award|awards|achievement|achievements|colloquium|school|plp|education|scholar|honor|honors|student|university|college)\b/.test(p)) {
    const achList = about.achievements
      .map((a) => `- **${a.title}** — ${a.subtitle} (${a.date})`)
      .join('\n');
    return `${about.paragraph}\n\n**Achievements**:\n${achList}`;
  }

  // Hire / Contact / Resume
  if (/\b(hire|why|contact|email|phone|number|resume|cv|linkedin|reach|location)\b/.test(p)) {
    const lines = [
      about.paragraph,
      '',
      `You can reach ${personal.name} at:`,
      `- **Email**: ${personal.email}`,
      `- **Phone**: ${personal.phone}${personal.secondaryPhone ? ` / ${personal.secondaryPhone}` : ''}`,
      `- **Location**: ${personal.location}`,
      `- **LinkedIn**: ${personal.linkedin}`,
      `- **Resume**: Available via the Resume button on this portfolio (${personal.resumeUrl})`,
    ];
    return lines.join('\n');
  }

  // Default overview
  const featured = joinNames(
    projects
      .filter((proj) => proj.id !== 'personal-portfolio')
      .slice(0, 3)
      .map(projectShortName)
  );
  return `Hi! I'm **Nini**, ${personal.name}'s AI assistant. ${personal.name} is a 4th-year BSIT student at Pamantasan ng Lungsod ng Pasig${latestExp ? ` and **${latestExp.role}** at **${latestExp.company}**` : ''}. Ask me about her projects (like ${featured}), technical skills, achievements, certifications, or how to contact her!`;
}
