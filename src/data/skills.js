import { portfolioData } from './portfolioData.js';

export const skillGroups = [
  {
    title: 'Languages',
    items: ['JavaScript', 'TypeScript', 'Java', 'Python', 'Rust', 'PHP'],
    notes: 'Java and PHP were also used in academic coursework. JavaScript was also used in Barbeque ni Bebang, STAT!, PLP Lost and Found, and the Student Violation Monitoring System.',
  },
  {
    title: 'Frontend',
    items: ['React', 'Next.js', 'HTML5', 'CSS3', 'Tailwind CSS', 'Vite'],
    notes: 'HTML5 and CSS3 were also used in the portfolio, Barbeque ni Bebang, and academic projects.',
  },
  {
    title: 'Desktop & Browser',
    items: ['Electron', 'Win32 API', 'Chrome Extension API'],
  },
  {
    title: 'Backend & Data',
    items: ['Node.js', 'Express', 'Spring Boot', 'Docker', 'PostgreSQL', 'MySQL', 'SQLite', 'Supabase'],
    notes: 'PostgreSQL was also used in PLP Lost and Found. Database work includes relational modeling, SQL queries, and cloud storage.',
  },
  {
    title: 'AI & Automation',
    items: ['Gemini API', 'Groq AI', 'Codex', 'Claude Code', 'Random Forest', 'NocoBase', 'Userscripts', 'Browser Automation'],
    notes: 'Codex, Claude Code, and Gemini are used for AI-assisted engineering and prompt workflows.',
  },
  {
    title: 'Tools & Design',
    items: ['VS Code', 'HERDR', 'Git', 'GitHub', 'Figma', 'Canva', 'Draw.io', 'Notion', 'Discord'],
    notes: 'VS Code is the primary editor. Git and GitHub support version control. Figma, Canva, and Draw.io are used for design, wireframes, and diagrams. Notion and Discord support documentation and team collaboration.',
  },
];

// Keep new project and work technologies visible until they have a category.
const excluded = new Set(['GDI', 'DWM', 'Serde']);
const grouped = new Set(skillGroups.flatMap(group => group.items));
const technologies = [...portfolioData.projects, ...portfolioData.experience]
  .flatMap(entry => entry.technologies);
const additional = [...new Set(technologies)].filter(name => !grouped.has(name) && !excluded.has(name));

if (additional.length) {
  skillGroups.push({ title: 'Other Technologies', items: additional });
}
