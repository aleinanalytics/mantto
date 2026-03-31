"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";

const fabClassName =
  "fixed bottom-24 left-1/2 -translate-x-1/2 z-50 w-[72px] h-[72px] rounded-full bg-mantto-accent flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-mantto-accent focus:ring-offset-2 focus:ring-offset-mantto-bg";

const motionAnim = {
  whileTap: { scale: 0.88 },
  whileHover: { scale: 1.08 },
  animate: {
    boxShadow: [
      "0 8px 32px rgba(10,132,255,0.35), 0 0 0 1px rgba(10,132,255,0.2)",
      "0 8px 40px rgba(10,132,255,0.55), 0 0 0 1px rgba(10,132,255,0.3)",
      "0 8px 32px rgba(10,132,255,0.35), 0 0 0 1px rgba(10,132,255,0.2)",
    ],
  },
  transition: {
    boxShadow: { repeat: Infinity, duration: 2, ease: "easeInOut" as const },
    scale: { type: "spring" as const, damping: 20, stiffness: 400 },
  },
};

const MotionLink = motion(Link);

interface FABProps {
  onClick?: () => void;
  /** Si se define, el FAB navega en lugar de ejecutar onClick */
  href?: string;
}

export default function FAB({ onClick, href }: FABProps) {
  if (href) {
    return (
      <MotionLink
        href={href}
        aria-label="Agregar"
        style={{ touchAction: "manipulation" }}
        className={fabClassName}
        {...motionAnim}
      >
        <Plus size={28} strokeWidth={2.5} className="text-white" />
      </MotionLink>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Agregar"
      style={{ touchAction: "manipulation" }}
      className={fabClassName}
      {...motionAnim}
    >
      <Plus size={28} strokeWidth={2.5} className="text-white" />
    </motion.button>
  );
}
