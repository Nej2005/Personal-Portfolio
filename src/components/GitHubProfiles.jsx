import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Github, GraduationCap, User } from 'lucide-react';
import { portfolioData } from '../data/portfolioData';

export default function GitHubProfiles({ contact = false }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const panel = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;

    const dismiss = (event) => {
      if (!trigger.current.contains(event.target) && !panel.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const escape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current.focus();
      }
    };

    document.addEventListener('click', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('click', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={contact
          ? 'inline-flex items-center gap-2 rounded-xl border border-portfolio-border bg-white px-3.5 py-2 text-xs font-semibold transition-colors hover:border-current dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-current'
          : 'profile-action'}
      >
        <Github size={16} />
        <span>{contact ? 'GitHub Accounts' : 'GitHub'}</span>
        <ChevronDown size={13} className={`motion-safe:transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <div
        ref={panel}
        id={id}
        hidden={!open}
        className={`github-profiles divide-y divide-neutral-200 border-y border-neutral-200 text-left dark:divide-neutral-800 dark:border-neutral-800 ${contact ? 'order-last basis-full' : 'col-span-full row-start-2'}`}
      >
        {Object.entries(portfolioData.personal.githubAccounts).map(([key, account]) => {
          const Icon = key === 'personal' ? User : GraduationCap;
          return (
            <a
              key={key}
              href={account.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="group flex items-center gap-3 px-1 py-3 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900"
            >
              <Icon size={17} aria-hidden="true" />
              <span className="flex-1">
                <span className="block text-[13px] font-semibold">{account.type}</span>
                <span className="block font-mono text-[11px] text-neutral-500 dark:text-neutral-400">@{account.username}</span>
              </span>
              <ArrowUpRight size={15} className="opacity-60 group-hover:opacity-100 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
            </a>
          );
        })}
      </div>
    </>
  );
}
