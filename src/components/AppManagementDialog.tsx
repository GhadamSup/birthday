import { useEffect, useRef } from "react";
import { Eye, X } from "lucide-react";
import { launcherAppName } from "../config/launcherAppNames";

export type AppManagement = { type: "remove"; id: string } | { type: "hidden" };

export default function AppManagementDialog({ mode, hidden, installed, onClose, onHide, onDelete, onRestore }: {
  mode: AppManagement;
  hidden: string[];
  installed: string[];
  onClose: () => void;
  onHide: (id: string) => void;
  onDelete: (id: string) => void;
  onRestore: (id: string) => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    close.current?.focus({ preventScroll: true });
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onClose(); }
      if (event.key !== "Tab") return;
      const buttons = panel.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
      if (!buttons?.length) return;
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("keydown", key, true);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [onClose]);
  const name = mode.type === "remove" ? launcherAppName(mode.id) : "";
  return <div className="app-management-overlay" onClick={onClose}>
    <div className="app-management-dialog" ref={panel} role="dialog" aria-modal="true"
      aria-label={mode.type === "remove" ? `Remove ${name}` : "Hidden apps"} onClick={(event) => event.stopPropagation()}>
      <header><h2>{mode.type === "remove" ? `Remove ${name}?` : "Hidden apps"}</h2>
        <button ref={close} className="app-management-close" onClick={onClose} aria-label="Close"><X size={18} /></button></header>
      {mode.type === "remove" ? <>
        <p>Remove the icon from the Home Screen and Dock.</p>
        <button className="app-management-option" onClick={() => { onHide(mode.id); onClose(); }}>Remove from Home Screen</button>
        {installed.includes(mode.id) && <button className="app-management-option danger"
          onClick={() => { onDelete(mode.id); onClose(); }}>Delete App</button>}
        <button className="app-management-option" onClick={onClose}>Cancel</button>
      </> : <>
        <p>Show a hidden app on the Home Screen again.</p>
        {hidden.length ? hidden.map((id) => <button key={id} className="app-management-option"
          onClick={() => onRestore(id)}><span>{launcherAppName(id)}</span><Eye size={17} /> Show</button>) : <p>No hidden apps.</p>}
        <button className="app-management-option" onClick={onClose}>Done</button>
      </>}
    </div>
  </div>;
}
