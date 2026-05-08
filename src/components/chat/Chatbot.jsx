import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useDashboardStore } from '../../store/dashboardStore';
import { Button } from '../ui';

const MotionSection = motion.section;

export const Chatbot = () => {
  const [input, setInput] = useState('');
  const chat = useDashboardStore((state) => state.chat);
  const setChatOpen = useDashboardStore((state) => state.setChatOpen);
  const sendChatMessage = useDashboardStore((state) => state.sendChatMessage);
  const clearChat = useDashboardStore((state) => state.clearChat);

  const submit = (event) => {
    event.preventDefault();
    const value = input.trim();
    if (!value || chat.typing) return;
    setInput('');
    sendChatMessage(value);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {chat.open ? (
          <MotionSection
            animate={{ opacity: 1, y: 0, scale: 1 }}
            aria-label="Restricted dashboard chatbot"
            className="mb-3 flex h-[540px] w-[min(440px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-cyan-300/20 bg-slate-950/92 shadow-[0_30px_110px_rgba(34,211,238,0.18)] backdrop-blur-2xl"
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
          >
            <header className="flex items-center justify-between border-b border-white/10 p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300/80">Restricted AI</p>
                <h2 className="font-semibold text-white">Dashboard AI</h2>
                <p className="text-xs text-slate-400">Answers only from current dashboard state.</p>
              </div>
              <div className="flex gap-2">
                <Button onClick={clearChat} variant="secondary" className="min-h-9 px-3" aria-label="Clear chat">
                  Clear
                </Button>
                <Button onClick={() => setChatOpen(false)} variant="secondary" className="min-h-9 px-3" aria-label="Close chat">
                  Close
                </Button>
              </div>
            </header>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {chat.messages.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-white/[0.045] p-3 text-sm text-slate-300">
                  Ask about the current ISS position, astronauts, loaded articles, or chart summaries.
                </p>
              ) : null}
              {chat.messages.map((message) => (
                <div
                  className={`rounded-lg p-3 text-sm ${
                    message.role === 'user'
                      ? 'ml-8 bg-cyan-300 text-slate-950'
                      : 'mr-8 border border-white/10 bg-white/[0.045] text-slate-100'
                  }`}
                  key={message.id}
                >
                  {message.content}
                </div>
              ))}
              {chat.typing ? (
                <div className="mr-8 rounded-lg border border-white/10 bg-white/[0.045] p-3 text-sm text-slate-400">
                  Typing...
                </div>
              ) : null}
            </div>
            <form className="flex gap-2 border-t border-white/10 p-4" onSubmit={submit}>
              <input
                aria-label="Ask dashboard AI"
                className="min-h-10 flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-300/30"
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask from dashboard data"
                value={input}
              />
              <Button disabled={chat.typing || !input.trim()} type="submit">
                Send
              </Button>
            </form>
          </MotionSection>
        ) : null}
      </AnimatePresence>
      <Button
        aria-expanded={chat.open}
        aria-label={chat.open ? 'Close dashboard chatbot' : 'Open dashboard chatbot'}
        className="h-14 rounded-full px-6 shadow-soft"
        onClick={() => setChatOpen(!chat.open)}
      >
        {chat.open ? 'Hide AI' : 'Ask AI'}
      </Button>
    </div>
  );
};
