import { ArrowLeft, LoaderCircle, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { MatchItem } from '../../../types/profile.types';
import { ProfileImage } from '../../../components/profile/ProfileImage';
import { useMatchMessages, useSendMatchMessage } from '../hooks/useMatchChat';

interface MatchChatDialogProps {
  match: MatchItem;
  onClose: () => void;
}

export function MatchChatDialog({ match, onClose }: MatchChatDialogProps) {
  const [text, setText] = useState('');
  const messagesQuery = useMatchMessages(match.id);
  const sendMessage = useSendMatchMessage(match.id);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  const messages = messagesQuery.data ?? [];
  const trimmedText = text.trim();

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedText || sendMessage.isPending) return;

    try {
      await sendMessage.mutateAsync(trimmedText);
      setText('');
    } catch {
      // The mutation state renders a retry-friendly error beneath the composer.
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/60 p-0 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        className="flex h-[min(44rem,92dvh)] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FAF8F5] shadow-2xl sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center gap-3 border-b border-zinc-200/80 bg-white px-4 py-3.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <ProfileImage
            src={match.profile.photoUrl}
            alt=""
            className="h-10 w-10 shrink-0 rounded-full"
          />
          <div className="min-w-0">
            <h2 id="chat-title" className="truncate font-display text-base font-bold text-zinc-900">
              {match.profile.name}
            </h2>
            <p className="text-xs font-medium text-rose-500">You matched</p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          {messagesQuery.isLoading ? (
            <div className="flex h-full items-center justify-center text-sm text-zinc-500">
              <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Loading conversation…
            </div>
          ) : messagesQuery.isError ? (
            <div className="mx-auto max-w-xs rounded-2xl bg-white p-5 text-center shadow-sm">
              <p className="text-sm font-medium text-zinc-800">Couldn’t load this conversation.</p>
              <button
                type="button"
                onClick={() => void messagesQuery.refetch()}
                className="mt-3 text-sm font-semibold text-rose-500 hover:text-rose-600"
              >
                Try again
              </button>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ProfileImage
                src={match.profile.photoUrl}
                alt=""
                className="h-16 w-16 rounded-full shadow-sm"
              />
              <h3 className="mt-3 font-display font-bold text-zinc-900">Say hello to {match.profile.name}</h3>
              <p className="mt-1 max-w-xs text-sm leading-relaxed text-zinc-500">
                You both liked each other. Start the conversation with something genuine.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((message) => {
                const isCurrentUser = message.senderId === 'demo-user';
                return (
                  <div
                    key={message.id}
                    className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <p
                      className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        isCurrentUser
                          ? 'rounded-br-md bg-rose-500 text-white'
                          : 'rounded-bl-md bg-white text-zinc-800 shadow-sm'
                      }`}
                    >
                      {message.text}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
          <div ref={endOfMessagesRef} />
        </div>

        <form onSubmit={handleSubmit} className="border-t border-zinc-200/80 bg-white p-3 sm:p-4">
          <div className="flex items-end gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5 focus-within:border-rose-300 focus-within:ring-2 focus-within:ring-rose-100">
            <label htmlFor="chat-message" className="sr-only">Message {match.profile.name}</label>
            <textarea
              id="chat-message"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={`Message ${match.profile.name}`}
              rows={1}
              maxLength={500}
              disabled={sendMessage.isPending}
              className="max-h-28 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled={!trimmedText || sendMessage.isPending}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500 text-white transition-colors hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {sendMessage.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </div>
          {sendMessage.isError && (
            <p role="alert" className="mt-2 px-1 text-xs text-rose-600">
              Your message couldn’t be sent. Please try again.
            </p>
          )}
        </form>
      </section>
    </div>
  );
}
