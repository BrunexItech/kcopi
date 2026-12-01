"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // The admin panel re-renders on every click to a different piece of data
  // (destinations, tours, settings...); animating a fade+slide on every one
  // of those navigations reads as the whole screen "shaking" rather than a
  // deliberate transition, and it was also remounting AdminShell (header,
  // nav, auth check) on every switch since AnimatePresence tears down and
  // rebuilds the keyed subtree. The public site still gets the transition.
  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
