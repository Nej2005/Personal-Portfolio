import React from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

export default function AIStatus({ status }) {
  if (!status || status === 'speaking') return null;

  let label = 'Thinking...';
  if (status === 'generating') label = 'Formulating response...';
  if (status === 'error') label = 'Voice playback temporarily unavailable.';

  return (
    <div className="flex items-start gap-2.5 my-2 pl-[38px]">
      <div className="inline-flex items-center gap-2 py-2 px-3 rounded-xl bg-[#F7F7F5] dark:bg-[#1C1C1C] border border-[#E8E8E3] dark:border-[#2C2C2C] text-xs text-[#555555] dark:text-[#CCCCCC] w-fit animate-fadeIn">
        {status === 'error' ? (
          <AlertCircle className="w-3.5 h-3.5 text-[#111111] dark:text-white shrink-0" />
        ) : (
          <Loader2 className="w-3.5 h-3.5 text-[#111111] dark:text-white animate-spin shrink-0" />
        )}
        <span className="font-medium">{label}</span>
      </div>
    </div>
  );
}
