import { type ReactNode } from "react";
import { motion, type MotionStyle, useMotionValue, useReducedMotion, useSpring } from "motion/react";

// Normalized pointer position keeps the artwork in step, without rendering React on every move.
export default function Scene({ className, children }: { className: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = { stiffness: 85, damping: 20 };
  const dx = useSpring(x, spring);
  const dy = useSpring(y, spring);
  const center = () => { x.set(0); y.set(0); };
  return (
    <motion.div className={className}
      style={reduce ? undefined : { "--dx": dx, "--dy": dy } as MotionStyle}
      onPointerMove={event => {
        if (reduce || event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - box.left) * 2 / box.width - 1);
        y.set((event.clientY - box.top) * 2 / box.height - 1);
      }}
      onPointerLeave={center}>
      {children}
    </motion.div>
  );
}
