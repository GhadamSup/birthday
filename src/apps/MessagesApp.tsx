import { useEffect, useRef, useState } from "react";
import { ArrowUp, Heart } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import AppWindow from "../components/AppWindow";
import AppAction from "../components/AppAction";
import { texts } from "../config/texts";

interface MessagesAppProps {
  onBack: () => void;
  onContinue: () => void;
}

interface Message {
  id: number;
  text: string;
  fromMe?: boolean;
}

const messages: Message[] = texts.messages.messages.map((text, i) => ({ id: i + 1, text }));

export default function MessagesApp({ onBack, onContinue }: MessagesAppProps) {
  const [visibleMessages, setVisibleMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const nextId = useRef(-1);
  const endRef = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (nearBottom.current || visibleMessages.at(-1)?.fromMe) {
      endRef.current?.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "instant" : "smooth" });
    }
  }, [visibleMessages, reduceMotion]);

  useEffect(() => {
    const timers = messages.map((message, index) => window.setTimeout(() => {
      setVisibleMessages((current) => [...current, message]);
    }, 650 + index * 900));
    return () => timers.forEach(window.clearTimeout);
  }, []);

  return (
    <AppWindow title="Messages" onBack={onBack} className="messages-window"
      onContentScroll={(element) => {
        nearBottom.current = element.scrollHeight - element.scrollTop - element.clientHeight < 120;
      }}
      navigationCenter={
        <div className="conversation-contact">
          <span className="conversation-avatar" aria-hidden="true"><Heart size={19} fill="currentColor" /></span>
          <span>{texts.messages.profileName}</span>
        </div>
      }
      footer={
        <form className="conversation-composer" onSubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (!text) return;
          nearBottom.current = true;
          const id = nextId.current--;
          setVisibleMessages((current) => [...current, { id, text, fromMe: true }]);
          setDraft("");
        }}>
          <div className="conversation-input">
            <input value={draft} onChange={(event) => setDraft(event.target.value)}
              placeholder={texts.messages.inputPlaceholder} aria-label="Message" maxLength={500} />
            <button type="submit" disabled={!draft.trim()} aria-label={texts.messages.sendAriaLabel}>
              <ArrowUp size={19} strokeWidth={2.8} />
            </button>
          </div>
        </form>
      }>
      <div className="conversation">
        <div className="conversation-date">Today</div>
        <div className="message-list" aria-live="polite" aria-relevant="additions">
          <AnimatePresence initial={false}>
            {visibleMessages.map((message, index) => (
              <motion.div key={message.id}
                className={`message-row ${message.fromMe ? "message-from-me" : "message-from-her"}`}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.22 }}>
                <div className={`message-bubble ${visibleMessages[index + 1]?.fromMe === message.fromMe ? "bubble-grouped" : ""}`}>
                  {message.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {visibleMessages.filter((message) => !message.fromMe).length === messages.length && (
            <AppAction className="message-continue" onClick={onContinue}>{texts.messages.continue}</AppAction>
          )}
        </div>
        <div ref={endRef} />
      </div>
    </AppWindow>
  );
}
