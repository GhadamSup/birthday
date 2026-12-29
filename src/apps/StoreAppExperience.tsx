import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import type { StoreApp } from "../config/storeApps";
import FlappyBird from "./FlappyBird";
import FruitPop from "./FruitPop";

export default function StoreAppExperience({ app, onBack }: { app: StoreApp; onBack: () => void }) {
  const [taps, setTaps] = useState(0);
  const Icon = app.icon;
  return <section className="store-app store-installed-app" aria-label={app.name}>
    <header className="store-backbar"><button onClick={onBack}><ArrowLeft size={20} /> Home</button></header>
    <div className="store-scroll">
      {app.experience === "flappy" ? <FlappyBird /> :
      app.experience === "fruit" ? <FruitPop /> :
      <div className="store-experience" style={{ background: `linear-gradient(160deg, ${app.colors[0]}, ${app.colors[1]})` }}>
        <span className={`store-art large ${app.iconFile ? "store-art-image" : ""}`} style={{ background: `linear-gradient(145deg, ${app.colors[0]}, ${app.colors[1]})` }} aria-hidden="true">
          {app.iconFile ? <img src={`${import.meta.env.BASE_URL}app_icons/${encodeURIComponent(app.iconFile)}`} alt="" /> : <Icon />}
        </span>
        <h1>{app.name}</h1>
        {taps < app.taps ? <>
          <p>Tap to uncover the surprise.</p>
          <div className="store-progress" aria-label={`${taps} of ${app.taps}`}><span style={{ width: `${taps / app.taps * 100}%` }} /></div>
          <button onClick={() => setTaps((n) => Math.min(app.taps, n + 1))}>{app.action}</button>
        </> : <>
          <p className="store-reveal" role="status">{app.reveal}</p>
          <button onClick={() => setTaps(0)}>Play again</button>
        </>}
      </div>}
    </div>
  </section>;
}
