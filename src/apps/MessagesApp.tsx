import { useEffect, useRef, useState } from "react";
import { Heart, Send } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import AppWindow from "../components/AppWindow";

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

const messages: Message[] = texts.messages.messages.map(
    (text, i) => ({ id: i + 1, text }),
);

export default function MessagesApp({
    onBack,
    onContinue,
}: MessagesAppProps) {
    const [visibleMessages, setVisibleMessages] =
        useState<Message[]>([]);
    const [draft, setDraft] = useState("");
    const nextId = useRef(-1);
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (visibleMessages.some((message) => message.fromMe)) {
            endRef.current?.scrollIntoView({ block: "nearest" });
        }
    }, [visibleMessages]);

    useEffect(() => {
        const timers = messages.map((message, index) =>
            window.setTimeout(() => {
                setVisibleMessages((current) => [
                    ...current,
                    message,
                ]);
            }, 650 + index * 900),
        );

        return () => {
            timers.forEach(window.clearTimeout);
        };
    }, []);

    return (
        <AppWindow
            title="Messages"
            onBack={onBack}
        >
            <div className="messages-app">
                <div className="messages-profile">
                    <div className="messages-avatar">
                        <Heart
                            size={22}
                            fill="currentColor"
                        />
                    </div>

                    <strong>{texts.messages.profileName}</strong>

                    <span>
                        {texts.messages.profileSubtitle}
                    </span>
                </div>

                <div className="message-list" aria-live="polite" aria-relevant="additions">
                    <AnimatePresence initial={false}>
                        {visibleMessages.map((message) => (
                            <motion.div
                                key={message.id}
                                className={`message-row ${message.fromMe
                                        ? "message-from-me"
                                        : "message-from-her"
                                    }`}
                                initial={{
                                    opacity: 0,
                                    y: 18,
                                    scale: 0.92,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                }}
                                transition={{
                                    duration: 0.35,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                            >
                                <div className="message-bubble">
                                    {message.text}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {visibleMessages.length ===
                        messages.length && (
                            <motion.button
                                className="message-continue glass"
                                initial={{
                                    opacity: 0,
                                    y: 15,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                transition={{
                                    delay: 0.5,
                                }}
                                onClick={onContinue}
                            >
                                {texts.messages.continue}
                                <span aria-hidden="true">→</span>
                            </motion.button>
                        )}
                </div>

                <div ref={endRef} />
                <form className="fake-message-input glass" onSubmit={(event) => {
                    event.preventDefault();
                    const text = draft.trim();
                    if (!text) return;
                    const id = nextId.current--;
                    setVisibleMessages((current) => [
                        ...current, { id, text, fromMe: true },
                    ]);
                    setDraft("");
                }}>
                    <input value={draft} onChange={(event) => setDraft(event.target.value)}
                        placeholder={texts.messages.inputPlaceholder} aria-label="Message" maxLength={500} />
                    <button type="submit" disabled={!draft.trim()} aria-label={texts.messages.sendAriaLabel}>
                        <Send size={16} />
                    </button>
                </form>
            </div>
        </AppWindow>
    );
}
