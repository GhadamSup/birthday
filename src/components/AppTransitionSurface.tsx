import type { ReactNode } from "react";
import { motion, useIsPresent } from "motion/react";
import { appNavigationVariants, type NavigationMotion } from "../navigationMotion";

export default function AppTransitionSurface({ navigation, blocked, children }: {
  navigation: NavigationMotion;
  blocked: boolean;
  children: ReactNode;
}) {
  const isPresent = useIsPresent();
  return (
    <motion.div className="app-launch-surface" custom={navigation} variants={appNavigationVariants}
      inert={blocked || !isPresent} aria-hidden={blocked || !isPresent || undefined}
      style={{ pointerEvents: isPresent ? undefined : "none" }}
      initial="enter" animate="visible" exit="exit"
      transition={{ duration: navigation.reduced ? .12 : .36, ease: [.22, 1, .36, 1] }}>
      {children}
    </motion.div>
  );
}
