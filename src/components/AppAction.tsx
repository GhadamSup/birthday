import type { ReactNode } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";

interface AppActionProps {
  children: ReactNode;
  onClick: () => void;
  className?: string;
  restart?: boolean;
}

export default function AppAction({ children, onClick, className = "", restart = false }: AppActionProps) {
  const Icon = restart ? RotateCcw : ArrowRight;
  return (
    <button type="button" className={`app-primary-action ${className}`} onClick={onClick}>
      {children}<Icon size={18} aria-hidden="true" />
    </button>
  );
}
