import { motion } from "motion/react";
import { Heart, Sparkles } from "lucide-react";

import AppWindow from "../components/AppWindow";
import { texts } from "../config/texts";

interface LetterAppProps {
  onBack: () => void;
  onContinue: () => void;
}

export default function LetterApp({
  onBack,
  onContinue,
}: LetterAppProps) {
  const t = texts.letter;

  return (
    <AppWindow
      title={t.title}
      onBack={onBack}
    >
      <div className="letter-app">
        <motion.div
          className="letter-header"
          initial={{
            opacity: 0,
            y: 15,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
          }}
        >
          <div className="letter-icon">
            <Heart
              size={19}
              fill="currentColor"
            />
          </div>

          <span>{t.kicker}</span>

          <h1>
            {t.headingLine1}
            <br />
            {t.headingLine2}
          </h1>

          <p>{t.headingDescription}</p>
        </motion.div>

        <motion.article
          className="letter-paper glass"
          initial={{
            opacity: 0,
            y: 25,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.25,
            duration: 0.7,
          }}
        >
          <div className="letter-decoration">
            <Sparkles size={15} />
          </div>

          <p className="letter-greeting">
            {t.greeting}
          </p>

          {t.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}

          <p className="letter-final">
            {t.finalLine1}
            <br />
            {t.finalLine2}
          </p>

          <div className="letter-signature">
            <span>{t.signature}</span>

            <Heart
              size={14}
              fill="currentColor"
            />
          </div>
        </motion.article>

        <motion.div
          className="letter-ending"
          initial={{
            opacity: 0,
          }}
          whileInView={{
            opacity: 1,
          }}
          viewport={{
            once: true,
            amount: 0.5,
          }}
          transition={{
            duration: 0.8,
          }}
        >
          <p>{t.endingText}</p>

          <button
            className="letter-continue glass"
            onClick={onContinue}
          >
            {t.continue}
            <span>←</span>
          </button>
        </motion.div>
      </div>
    </AppWindow>
  );
}
