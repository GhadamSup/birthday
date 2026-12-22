import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Delete, LockKeyhole, Tv } from "lucide-react";
import { TV_PASSCODE } from "../config/spaceCode";
import { useClues } from "../clueContext";
import ClueCard from "../components/ClueCard";

export default function TVApp({ onBack }: { onBack: () => void }) {
  const { reveal } = useClues();
  const [emblemTaps, setEmblemTaps] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [digits, setDigits] = useState("");
  const [error, setError] = useState(false);
  const press = useCallback((key: string) => {
    if (key === "delete") { setDigits((old) => old.slice(0, -1)); setError(false); return; }
    const next = digits + key;
    setError(false);
    if (next.length === 4) {
      setDigits("");
      if (next === TV_PASSCODE) setUnlocked(true);
      else setError(true);
    } else setDigits(next);
  }, [digits]);

  useEffect(() => {
    if (unlocked) return;
    const keydown = (event: KeyboardEvent) => {
      if (/^[0-9]$/.test(event.key)) { event.preventDefault(); press(event.key); }
      else if (event.key === "Backspace") { event.preventDefault(); press("delete"); }
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [press, unlocked]);

  return <section className="tv-app" aria-label="TV">
    <header className="tv-header"><button onClick={onBack}><ArrowLeft size={20} /> Home</button></header>
    {unlocked ? <div className="tv-unlocked">
      <Tv size={44} /><h1>TV</h1><p>Your library is empty.</p>
      <button onClick={() => { setUnlocked(false); setDigits(""); setError(false); }}><LockKeyhole size={17} /> Lock TV</button>
    </div> : <div className="tv-lock">
      <button className="tv-emblem" aria-label="TV emblem" onClick={() => {
        const next = Math.min(5, emblemTaps + 1);
        setEmblemTaps(next);
        if (next === 5) reveal("tv");
      }}><img src={`${import.meta.env.BASE_URL}app_icons/apple%20tv.png`} alt="" /></button>
      <h1>TV is locked</h1><p>Enter the 4-digit passcode to continue.</p>
      <div className="tv-code-dots" role="status" aria-label={`${digits.length} of 4 digits entered`}>
        {Array.from({ length: 4 }, (_, i) => <span key={i} className={i < digits.length ? "filled" : ""} />)}
      </div>
      {error && <p className="tv-code-error" role="alert">Incorrect passcode. Try again.</p>}
      {emblemTaps > 0 && emblemTaps < 5 && <p role="status">{5 - emblemTaps} more taps</p>}
      {emblemTaps >= 5 && <ClueCard id="tv" />}
      <div className="tv-keypad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "delete"].map((key) =>
          key ? <button key={key} onClick={() => press(key)} aria-label={key === "delete" ? "Delete digit" : key}>
            {key === "delete" ? <Delete size={22} /> : key}
          </button> : <span key="empty" />)}
      </div>
    </div>}
  </section>;
}
