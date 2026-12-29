import React from 'react';
import {
  Boxes, Code2, Database, Layout, Monitor, Sparkles, Terminal, Wrench,
} from 'lucide-react';
import { techIcons } from './TechIcons';

const categoryIcons = {
  Languages: Terminal,
  Frontend: Layout,
  'Desktop & Browser': Monitor,
  'Backend & Data': Database,
  'AI & Automation': Sparkles,
  'Tools & Design': Wrench,
};

export default function SkillList({ title, items }) {
  const CategoryIcon = categoryIcons[title] || Boxes;

  return (
    <div className="h-full rounded-2xl border border-portfolio-border dark:border-[#282828] bg-[#FAFAF7] dark:bg-[#141414] p-5 xl:p-6
      transition-[transform,box-shadow,border-color,background-color] duration-200 ease-out motion-reduce:transition-none
      group-hover/skill:border-[#CCCCCA] dark:group-hover/skill:border-[#404040]
      [@media(hover:hover)]:group-hover/skill:shadow-subtle-hover dark:[@media(hover:hover)]:group-hover/skill:shadow-black/25
      motion-safe:[@media(hover:hover)]:group-hover/skill:-translate-y-0.5">
      <div className="flex items-center gap-3 border-b border-portfolio-border dark:border-[#292929] pb-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-portfolio-primary text-white dark:bg-white dark:text-portfolio-primary">
          <CategoryIcon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <h3 className="text-base font-bold tracking-tight text-portfolio-primary dark:text-white">
          {title}
        </h3>
        <span aria-hidden="true" className="ml-auto font-mono text-xs text-portfolio-secondary dark:text-[#999999]">
          {String(items.length).padStart(2, '0')}
        </span>
      </div>

      <ul className="mt-3 -mx-2 grid grid-cols-2 gap-1">
        {items.map(name => {
          const Icon = techIcons[name] || Code2;
          return (
            <li key={name} className="group/tool flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] font-medium leading-tight tracking-tight text-[#363636] dark:text-[#D6D6D6]
                motion-safe:transition-colors duration-150 hover:bg-portfolio-primary hover:text-white dark:hover:bg-white dark:hover:text-portfolio-primary">
              <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0 motion-safe:transition-transform motion-safe:group-hover/tool:-rotate-12 motion-safe:group-hover/tool:scale-110" />
              <span className="text-balance [overflow-wrap:anywhere]">{name === 'Express' ? 'Express.js' : name}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
