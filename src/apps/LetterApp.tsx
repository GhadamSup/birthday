import AppWindow from "../components/AppWindow";
import AppAction from "../components/AppAction";
import { texts } from "../config/texts";

interface LetterAppProps {
  onBack: () => void;
  onContinue: () => void;
}

export default function LetterApp({ onBack, onContinue }: LetterAppProps) {
  const t = texts.letter;

  return (
    <AppWindow title={t.title} onBack={onBack} className="letter-window"
      navigationCenter={<span className="notes-nav-label">Notes</span>}>
      <article className="notes-document">
        <header className="notes-document-header">
          <h1>{t.headingLine1} {t.headingLine2}</h1>
          <p>{t.headingDescription}</p>
        </header>
        <div className="notes-document-body">
          <p className="notes-greeting">{t.greeting}</p>
          {t.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          <p className="notes-final">{t.finalLine1}<br />{t.finalLine2}</p>
          <p className="notes-signature">{t.signature}</p>
        </div>
        <footer className="notes-document-footer">
          <p>{t.endingText}</p>
          <AppAction className="letter-continue" onClick={onContinue}>{t.continue}</AppAction>
        </footer>
      </article>
    </AppWindow>
  );
}
