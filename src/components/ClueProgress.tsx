import { useClues } from "../clueContext";
import { clues, clueDigit } from "../config/clues";

export default function ClueProgress() {
  const { found } = useClues();
  return <div className="clue-progress">
    <strong>Secret clues · {found.length} of 4</strong>
    <div className="clue-slots">{clues.map(({ id }, index) =>
      <span key={id} aria-label={`Digit ${index + 1}: ${found.includes(id) ? clueDigit(id) : "unknown"}`}>
        {found.includes(id) ? clueDigit(id) : "?"}
      </span>)}</div>
    <details><summary>Clue hints</summary>
      <ol>{clues.map(({ id, hint }) => <li key={id}>{hint}</li>)}</ol>
    </details>
  </div>;
}
