import React, { useState } from 'react';
import { Sparkles, User, Clock, Copy, Check, ShieldAlert, Bot } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * Format message text with basic formatting (bold, lists, line breaks)
 */
const formatMessageText = (text) => {
  if (!text) return null;

  // Split lines
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    // Check for bullet items
    const isBullet = line.trim().startsWith('•') || line.trim().startsWith('-') || line.trim().startsWith('* ');
    const cleanedLine = isBullet ? line.trim().replace(/^[•\-\*]\s*/, '') : line;

    // Process bold text **text**
    const parts = cleanedLine.split(/(\*\*.*?\*\*)/g);
    const formattedParts = parts.map((part, pIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={pIdx} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      return part;
    });

    if (isBullet) {
      return (
        <li key={idx} className="ml-4 list-disc marker:text-blue-500 my-0.5">
          {formattedParts}
        </li>
      );
    }

    if (!line.trim()) {
      return <div key={idx} className="h-2" />;
    }

    return (
      <p key={idx} className={idx > 0 ? "mt-1.5" : ""}>
        {formattedParts}
      </p>
    );
  });
};

export const MessageBubble = ({ message, sender, createdAt, studentName = 'Student', isEscalation = false }) => {
  const [copied, setCopied] = useState(false);
  const isAI = sender === 'ai';
  const isSystem = sender === 'system';
  const isUser = sender === 'user' || sender === 'student' || sender === 'mentor';

  const handleCopy = () => {
    if (message) {
      navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return 'Just now';
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Just now';
    }
  };

  if (isSystem) {
    return (
      <div className="flex justify-center my-3">
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium max-w-lg text-center shadow-xs">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{message}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex gap-3 my-3.5 group', isUser ? 'flex-row-reverse' : 'flex-row')}>
      {/* Avatar */}
      <div className="shrink-0 pt-0.5">
        {isAI ? (
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm ring-2 ring-blue-100">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center text-xs font-bold shadow-sm">
            {studentName ? studentName.charAt(0).toUpperCase() : <User className="w-4 h-4 text-white" />}
          </div>
        )}
      </div>

      {/* Message Content Container */}
      <div className={cn('max-w-[82%] sm:max-w-[75%] space-y-1', isUser ? 'items-end flex flex-col' : 'items-start flex flex-col')}>
        {/* Header Name & Role */}
        <div className="flex items-center gap-2 px-1 text-[11px] text-slate-400 font-medium">
          <span>{isAI ? 'Eva • AI Mentor' : (sender === 'mentor' ? 'Academic Mentor' : studentName)}</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-300" />
            {formatTime(createdAt)}
          </span>
        </div>

        {/* Bubble Box */}
        <div
          className={cn(
            'relative px-4 py-3 rounded-2xl text-xs sm:text-sm leading-relaxed transition-all shadow-xs',
            isAI
              ? 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-xs shadow-soft hover:border-slate-300'
              : 'bg-blue-600 text-white rounded-tr-xs shadow-sm font-sans'
          )}
        >
          {isEscalation && (
            <div className="mb-2 pb-1.5 border-b border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
              <span>Priority Escalation Logged</span>
            </div>
          )}

          <div className={cn('space-y-1', isAI ? 'text-slate-800' : 'text-white')}>
            {formatMessageText(message)}
          </div>

          {/* Copy Action Button for AI messages */}
          {isAI && (
            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-[10px] text-slate-400 font-mono">EduPredict AI Assistant</span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-700 p-1 rounded hover:bg-slate-100 transition-colors"
                title="Copy response"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
