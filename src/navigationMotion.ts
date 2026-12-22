import type { Variants } from "motion/react";

export interface NavigationMotion {
  mode: "launch" | "switch" | "home" | "reset";
  origin: { x: number; y: number; scaleX: number; scaleY: number };
  reduced: boolean;
}

export const defaultOrigin = { x: 0, y: 0, scaleX: 0.16, scaleY: 0.16 };

export const appNavigationVariants: Variants = {
  enter: ({ mode, origin, reduced }: NavigationMotion) => {
    if (reduced || mode === "reset") return { opacity: 0 };
    if (mode === "switch") return { opacity: 0, x: 28 };
    return { opacity: .8, ...origin, borderRadius: 56 };
  },
  visible: { opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 0 },
  exit: ({ mode, origin, reduced }: NavigationMotion) => {
    if (reduced || mode === "reset") return { opacity: 0 };
    if (mode === "switch") return { opacity: 0, x: -24 };
    return { opacity: 0, ...origin, borderRadius: 56 };
  },
};
