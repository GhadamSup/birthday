import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Gift, RotateCcw } from "lucide-react";
import AppNavigation from "../components/AppNavigation";
import { texts } from "../config/texts";

interface GiftAppProps {
  onBack: () => void;
  onRestart: () => void;
}

function GiftIllustration() {
  return (
    <svg viewBox="0 0 220 220" aria-hidden="true" className="gift-illustration">
      <defs>
        <linearGradient id="giftBody" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#ff94b6" /><stop offset=".5" stopColor="#e95188" /><stop offset="1" stopColor="#a92361" />
        </linearGradient>
        <linearGradient id="giftRibbon" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff0c6" /><stop offset=".45" stopColor="#ffd08b" /><stop offset="1" stopColor="#d58a4c" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="199" rx="74" ry="9" fill="#000" opacity=".3" />
      <rect x="39" y="86" width="142" height="106" rx="13" fill="url(#giftBody)" />
      <path d="M96 86h28v106H96z" fill="url(#giftRibbon)" />
      <rect x="31" y="72" width="158" height="33" rx="9" fill="url(#giftBody)" />
      <path d="M96 72h28v33H96z" fill="url(#giftRibbon)" />
      <path d="M109 73C78 72 61 59 67 44c7-17 34-4 43 25C119 40 146 27 153 44c6 15-11 28-42 29z"
        fill="none" stroke="url(#giftRibbon)" strokeWidth="12" strokeLinejoin="round" />
      <circle cx="110" cy="72" r="9" fill="url(#giftRibbon)" />
    </svg>
  );
}

export default function GiftApp({ onBack, onRestart }: GiftAppProps) {
  const [opened, setOpened] = useState(false);
  const reduceMotion = useReducedMotion();
  const t = texts.gift;

  return (
    <section className="gift-app gift-presentation">
      <AppNavigation title="Gift" onBack={onBack} compact={false} />
      <h1 className="gift-presentation-title">Gift</h1>
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div key="gift-closed" className="gift-presentation-content"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? .01 : .25 }}>
            <button className="gift-illustration-button" onClick={() => setOpened(true)} aria-label={t.openAriaLabel}>
              <GiftIllustration />
            </button>
            <div className="gift-presentation-copy">
              <span>{t.kicker}</span>
              <h2>{t.titleLine1} {t.titleLine2}</h2>
              <p>{t.description}</p>
            </div>
            <button className="gift-open-action" onClick={() => setOpened(true)}>{t.tapToOpen}</button>
          </motion.div>
        ) : (
          <motion.div key="gift-opened" className="gift-reveal-sheet"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 32, scale: .98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: reduceMotion ? .01 : .4, ease: [.22, 1, .36, 1] }}>
            <div className="gift-reveal-symbol"><Gift size={32} strokeWidth={1.7} /></div>
            <span>{t.revealKicker}</span>
            <h2>{t.revealLine1} {t.revealLine2}</h2>
            <p>{t.revealText1} {t.revealText2}</p>
            <strong>{t.finalText}</strong>
            <button className="gift-open-action" onClick={onRestart}><RotateCcw size={17} /> {t.backToStart}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
