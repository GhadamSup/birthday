import { motion } from "motion/react";
import { ChevronRight, Sparkles } from "lucide-react";

import AppWindow from "../components/AppWindow";

import { texts } from "../config/texts";

interface MomentsAppProps {
  onBack: () => void;
  onContinue: () => void;
}

interface Moment {
  id: number;
  date: string;
  title: string;
  text: string;
}

const moments: Moment[] = texts.moments.items.map(
  (item, i) => ({
    id: i + 1,
    ...item,
  }),
);

export default function MomentsApp({
  onBack,
  onContinue,
}: MomentsAppProps) {
  return (
    <AppWindow
      title="Moments"
      onBack={onBack}
    >
      <div className="moments-app">
        <motion.div
          className="moments-intro"
          initial={{
            opacity: 0,
            y: 15,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
        >
          <div className="moments-icon">
            <Sparkles size={20} />
          </div>

          <span>
            {texts.moments.kicker}
          </span>

          <h1>
            {texts.moments.titleLine1}
            <br />
            {texts.moments.titleLine2}
          </h1>

          <p>
            {texts.moments.description}
          </p>
        </motion.div>

        <div className="moments-timeline">
          <div className="moments-line" />

          {moments.map((moment) => (
            <motion.div
              key={moment.id}
              className="moment"
              initial={{
                opacity: 0,
                y: 35,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
                amount: 0.35,
              }}
              transition={{
                duration: 0.5,
                delay: 0.05,
              }}
            >
              <div className="moment-node">
                <span />
              </div>

              <div className="moment-content">
                <span className="moment-date">
                  {moment.date}
                </span>

                <h2>
                  {moment.title}
                </h2>

                <p>
                  {moment.text}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="moments-ending"
          initial={{
            opacity: 0,
            y: 20,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
          }}
        >
          <div className="moments-ending-line" />

          <Sparkles
            size={18}
          />

          <h2>
            {texts.moments.endingTitleLine1}
            <br />
            {texts.moments.endingTitleLine2}
          </h2>

          <p>
            {texts.moments.endingText}
          </p>

          <button
            className="moments-continue glass"
            onClick={onContinue}
          >
            {texts.moments.continue}

            <ChevronRight
              size={16}
            />
          </button>
        </motion.div>
      </div>
    </AppWindow>
  );
}
