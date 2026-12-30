"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

interface RevealMaskProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function RevealMask({ children, className, delay = 0 }: RevealMaskProps) {
  return (
    <motion.div
      initial={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0.2 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.95,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn("overflow-hidden will-change-[clip-path,opacity]", className)}
    >
      {children}
    </motion.div>
  );
}

interface TextRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function TextReveal({ children, className, delay = 0 }: TextRevealProps) {
  return (
    <div className={cn("overflow-hidden", className)}>
      <motion.div
        initial={{ y: "105%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true, amount: "some" }}
        transition={{
          duration: 0.85,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
