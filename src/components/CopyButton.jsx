import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, AlertCircle, Mail } from 'lucide-react';

export default function CopyButton({ value, label, profile = false }) {
  const [feedback, setFeedback] = useState('');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback('Copied!');
    } catch {
      setFeedback('Copy failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFeedback(''), 2000);
  };

  const Icon = feedback === 'Copied!' ? Check : feedback ? AlertCircle : profile ? Mail : Copy;
  return (
    <button
      type="button"
      onClick={copy}
      title={value}
      aria-label={`Copy ${label}`}
      className={profile ? 'profile-action relative' : 'relative grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors'}
    >
      <Icon size={16} aria-hidden="true" />
      {profile && <span>Email</span>}
      <span role="status" className={!feedback ? 'sr-only' : 'absolute bottom-full right-0 whitespace-nowrap rounded-lg bg-neutral-900 px-2 py-1 text-xs text-white dark:bg-white dark:text-black'}>
        {feedback}
      </span>
    </button>
  );
}
