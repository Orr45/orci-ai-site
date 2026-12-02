'use client';

import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';

/* ─── Mat Voyce: giant words stretch with scroll speed and snap back ─── */
export function Stretch({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 220, damping: 34 });
  const scaleY = useTransform(velocity, [-2600, 0, 2600], [1.32, 1, 1.32], { clamp: true });
  const skewX = useTransform(velocity, [-2600, 0, 2600], [5, 0, -5], { clamp: true });
  return (
    <motion.span
      aria-hidden="true"
      className={className}
      // Same element shape on server and client; reduced motion just pins the values.
      style={{ display: 'block', scaleY: reduce ? 1 : scaleY, skewX: reduce ? 0 : skewX, transformOrigin: '50% 100%' }}
    >
      {children}
    </motion.span>
  );
}

/* Stickers pop onto the hero; with reduced motion they appear instantly */
export function Sticker({ className, delay, children }: { className: string; delay: number; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={className}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 18, delay }}
    >
      {children}
    </motion.span>
  );
}
