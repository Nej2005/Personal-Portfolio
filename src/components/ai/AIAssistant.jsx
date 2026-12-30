import React, { useState, useLayoutEffect, useRef } from 'react';
import { X, MoreHorizontal, RotateCcw, MoveDiagonal2 } from 'lucide-react';
import RobotAvatar from './RobotAvatar';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import SuggestedQuestions from './SuggestedQuestions';
import AIStatus from './AIStatus';
import { sendChatMessage, speakText, stopSpeaking } from '../../services/aiService';

export default function AIAssistant({ isOpen, onClose, bottomOffset = 24 }) {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState(null);
  const [speakingText, setSpeakingText] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const dialogRef = useRef(null);
  const conversationRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 380, height: 540 });
  const [isResizing, setIsResizing] = useState(false);
  const startPosRef = useRef({ x: 0, y: 0, startWidth: 380, startHeight: 540 });

  const handleResizeStart = (clientX, clientY) => {
    setIsResizing(true);
    startPosRef.current = {
      x: clientX,
      y: clientY,
      startWidth: dimensions.width,
      startHeight: dimensions.height,
    };

    const handleMove = (currentX, currentY) => {
      const deltaX = startPosRef.current.x - currentX;
      const deltaY = startPosRef.current.y - currentY;

      const minWidth = Math.min(300, window.innerWidth - 24);
      const maxWidth = Math.min(750, window.innerWidth - 24);
      const minHeight = 380;
      const maxHeight = Math.min(850, window.innerHeight - 110);

      const nextWidth = Math.max(minWidth, Math.min(maxWidth, startPosRef.current.startWidth + deltaX));
      const nextHeight = Math.max(minHeight, Math.min(maxHeight, startPosRef.current.startHeight + deltaY));

      setDimensions({ width: nextWidth, height: nextHeight });
    };

    const onMouseMove = (e) => {
      e.preventDefault();
      handleMove(e.clientX, e.clientY);
    };

    const onMouseUp = () => {
      setIsResizing(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    const onTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onTouchEnd = () => {
      setIsResizing(false);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const mobile = window.matchMedia('(max-width: 639px), (pointer: coarse)');
    const viewport = window.visualViewport;
    let unlock;
    let frame;
    let settleTimer;

    const fitViewport = () => {
      const list = conversationRef.current;
      const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 8;
      const height = viewport?.height ?? window.innerHeight;
      dialog.style.top = `${Math.max(0, viewport?.offsetTop ?? 0)}px`;
      dialog.style.height = `${height}px`;
      dialog.classList.toggle('chat-compact', height < 340);
      if (atBottom && list.dataset.hasMessages) list.scrollTop = list.scrollHeight;
    };

    // Safari can finish panning the page after its keyboard resize event.
    const queueFit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fitViewport);
      clearTimeout(settleTimer);
      settleTimer = setTimeout(fitViewport, 350);
    };

    const updateMode = () => {
      unlock?.();
      dialog.close();
      dialog.classList.toggle('chat-mobile', mobile.matches);
      if (!mobile.matches) {
        dialog.style.removeProperty('top');
        dialog.style.removeProperty('height');
        dialog.classList.remove('chat-compact');
        dialog.show();
        return;
      }

      // Keep iOS from panning the underlying document at either end of the chat.
      const y = window.scrollY;
      document.body.style.setProperty('--chat-scroll', `-${y}px`);
      document.documentElement.classList.add('chat-open');
      dialog.showModal();
      fitViewport();
      const controller = new AbortController();
      const { signal } = controller;
      viewport?.addEventListener('resize', queueFit, { signal });
      viewport?.addEventListener('scroll', queueFit, { signal });
      window.addEventListener('resize', queueFit, { signal });
      window.addEventListener('scroll', queueFit, { signal });
      dialog.addEventListener('focusin', queueFit, { signal });
      dialog.addEventListener('focusout', queueFit, { signal });
      unlock = () => {
        controller.abort();
        cancelAnimationFrame(frame);
        clearTimeout(settleTimer);
        document.documentElement.classList.remove('chat-open');
        document.body.style.removeProperty('--chat-scroll');
        window.scrollTo({ top: y, behavior: 'instant' });
        unlock = null;
      };
    };

    updateMode();
    mobile.addEventListener('change', updateMode);
    return () => {
      mobile.removeEventListener('change', updateMode);
      dialog.close();
      unlock?.();
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    const list = conversationRef.current;
    if (list) list.scrollTop = messages.length ? list.scrollHeight : 0;
  }, [messages, isOpen]);

  const handleClose = () => {
    stopSpeaking();
    setSpeakingText(null);
    setShowMenu(false);
    onClose();
  };

  const handleClear = () => {
    stopSpeaking();
    setSpeakingText(null);
    setMessages([]);
    setStatus(null);
    setShowMenu(false);
  };

  const handleSendMessage = async (userText) => {
    if (!userText.trim()) return;

    const newMsgList = [...messages, { role: 'user', content: userText }];
    setMessages(newMsgList);
    setStatus('generating');

    try {
      const response = await sendChatMessage(newMsgList, userText);
      
      const assistantMessage = {
        role: 'assistant',
        content: response.reply || "I couldn't process that query.",
        navLinks: response.navLinks
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setStatus(null);
    } catch (err) {
      console.error(err);
      setStatus(null);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: "I ran into an issue connecting to the AI service. Please try asking again in a moment.",
        }
      ]);
    }
  };

  const handleSpeak = (text) => {
    if (speakingText === text) {
      stopSpeaking();
      setSpeakingText(null);
      setStatus(null);
    } else {
      setSpeakingText(text);
      setStatus('speaking');
      speakText(
        text,
        () => setStatus('speaking'),
        () => {
          setSpeakingText(null);
          setStatus(null);
        },
        (err) => {
          console.warn(err);
          setSpeakingText(null);
          setStatus(null);
        }
      );
    }
  };

  const handleNavigate = (targetSelector) => {
    handleClose();
    setTimeout(() => {
      const el = document.querySelector(targetSelector);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 200);
  };

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Nini assistant"
      onCancel={handleClose}
      className={`chat-window fixed z-50 bg-transparent text-inherit overflow-visible ${isResizing ? 'select-none' : ''}`}
      style={{
        '--chat-bottom': `${bottomOffset + 70}px`,
        '--chat-width': `${dimensions.width}px`,
        '--chat-height': `${dimensions.height}px`,
      }}
    >
      <div className="relative h-full max-w-[750px] mx-auto animate-scaleUp">
        <div
          onMouseDown={(e) => {
            e.preventDefault();
            handleResizeStart(e.clientX, e.clientY);
          }}
          onTouchStart={(e) => {
            if (e.touches && e.touches[0]) {
              handleResizeStart(e.touches[0].clientX, e.touches[0].clientY);
            }
          }}
          className={`chat-resize absolute -top-2 -left-2 z-50 w-5.5 h-5.5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center cursor-nwse-resize select-none touch-none transition-all duration-150 shadow-sm border-2 border-white dark:border-[#141414] group/handle ${
            isResizing
              ? 'bg-[#111111] dark:bg-white text-white dark:text-[#111111] scale-110'
              : 'bg-[#111111] dark:bg-white text-white dark:text-[#111111] hover:scale-110 active:scale-95'
          }`}
          title="Click & drag to resize chatbox"
          aria-label="Resize chat window"
        >
          <MoveDiagonal2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
          
          <span className="absolute left-full ml-2 px-1.5 py-0.5 bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[9px] font-medium rounded whitespace-nowrap opacity-0 group-hover/handle:opacity-100 transition-opacity pointer-events-none shadow-sm hidden sm:inline-block">
            resize
          </span>
        </div>

        <div className="chat-panel w-full h-full bg-white dark:bg-[#141414] rounded-2xl sm:rounded-3xl shadow-2xl border border-[#E8E8E3] dark:border-[#282828] overflow-hidden flex flex-col justify-between">
          <div className="chat-header shrink-0 px-4 sm:px-5 py-3 sm:py-4 border-b border-[#F0F0EB] dark:border-[#222222] flex items-center justify-between bg-white dark:bg-[#141414] relative">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <RobotAvatar className="w-7 h-7 sm:w-8 sm:h-8" hasOnlineDot={true} />
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-xs sm:text-sm font-bold text-[#111111] dark:text-white leading-none">
                    Nini
                  </h2>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 rounded-full border border-neutral-200 dark:border-neutral-700">
                    AI
                  </span>
                </div>
                <span className="text-[10px] sm:text-[11px] text-[#888888] dark:text-[#777777] font-medium mt-1 block leading-none">
                  Jenny's Assistant
                </span>
              </div>
            </div>

          <div className="flex items-center gap-1 relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2.5 rounded-full text-[#777777] dark:text-[#AAAAAA] hover:text-black dark:hover:text-white hover:bg-[#F2F2EC] dark:hover:bg-[#222222] transition-colors cursor-pointer"
              aria-label="Options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {showMenu && (
              <div className="absolute right-8 top-8 bg-white dark:bg-[#1C1C1C] border border-[#E8E8E3] dark:border-[#333333] shadow-lg rounded-xl py-1 w-36 z-30 animate-fadeIn text-xs">
                <button
                  onClick={handleClear}
                  className="w-full text-left px-3.5 py-2 hover:bg-[#F7F7F3] dark:hover:bg-[#282828] flex items-center gap-2 text-[#333333] dark:text-[#EDEDED] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Chat</span>
                </button>
              </div>
            )}

            <button
              onClick={handleClose}
              className="p-2.5 rounded-full text-[#777777] dark:text-[#AAAAAA] hover:text-black dark:hover:text-white hover:bg-[#F2F2EC] dark:hover:bg-[#222222] transition-colors cursor-pointer"
              aria-label="Close assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={conversationRef}
          data-has-messages={messages.length || undefined}
          className="chat-messages min-h-0 overscroll-contain [overflow-wrap:anywhere] flex-1 px-3.5 sm:px-5 py-3 sm:py-4 overflow-y-auto bg-white dark:bg-[#141414] space-y-3 sm:space-y-3.5"
        >
          <div className="p-4 rounded-2xl bg-[#F7F7F5] dark:bg-[#1C1C1C] border border-transparent space-y-1.5">
            <p className="text-xs text-[#333333] dark:text-[#EDEDED] leading-relaxed font-semibold">
              👋 Hi! I'm Nini, Jenny's AI assistant.
            </p>
            <p className="text-xs text-[#555555] dark:text-[#AAAAAA] leading-relaxed">
              Ask me anything about her systems, technical skills, certifications, or academic journey at PLP.
            </p>
          </div>

          {messages.length === 0 && (
            <>
              <SuggestedQuestions onSelectQuestion={handleSendMessage} />

              <div className="relative flex items-center justify-center my-3">
                <div className="border-t border-[#EDEDE8] dark:border-[#262626] w-full" />
                <span className="bg-white dark:bg-[#141414] px-3 text-[11px] text-[#999999] dark:text-[#666666] absolute font-medium">
                  or ask anything
                </span>
              </div>
            </>
          )}

          {messages.map((msg, index) => (
            <ChatMessage
              key={index}
              message={msg}
              isSpeaking={speakingText === msg.content}
              onSpeak={handleSpeak}
              onNavigate={handleNavigate}
            />
          ))}

          {status && status !== 'speaking' && <AIStatus status={status} />}

        </div>

        <div className="chat-composer shrink-0 p-3 sm:p-3.5 bg-white dark:bg-[#141414] border-t border-[#F0F0EB] dark:border-[#222222]">
          <ChatInput 
            onSendMessage={handleSendMessage} 
            disabled={status === 'generating'} 
          />
        </div>

        </div>
      </div>
    </dialog>
  );
}
