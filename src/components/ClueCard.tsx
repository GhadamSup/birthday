import { Sparkles } from "lucide-react";
import { clueDigit, clueIndex, type ClueId } from "../config/clues";

export default function ClueCard({ id }: { id: ClueId }) {
  return <div className="clue-card" role="status">
    <Sparkles size={20} aria-hidden="true" />
    <span><strong>Clue {clueIndex(id) + 1} of 4</strong><small>Keep this digit</small></span>
    <b>{clueDigit(id)}</b>
  </div>;
}
