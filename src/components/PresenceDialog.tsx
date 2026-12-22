import type { ReactNode, Ref } from "react";
import { motion, useIsPresent, useReducedMotion } from "motion/react";

export default function PresenceDialog({ className, label, ref, children }: {
  className: string;
  label: string;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  const isPresent = useIsPresent();
  const reduced = useReducedMotion();
  return (
    <motion.div ref={ref} className={className} role="dialog" aria-modal="true" aria-label={label}
      inert={!isPresent} style={{ pointerEvents: isPresent ? undefined : "none" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: reduced ? .01 : .2 }}>
      {children}
    </motion.div>
  );
}
