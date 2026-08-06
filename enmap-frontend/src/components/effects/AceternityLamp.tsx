import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export default function AceternityLamp({ children }: { children: ReactNode }) {
  return (
    <div className="lamp-shell">
      <div className="lamp-stage">
        <motion.div
          initial={{ opacity: 0.45, width: '16rem' }}
          animate={{ opacity: 1, width: '30rem' }}
          transition={{ delay: 0.3, duration: 0.85, ease: 'easeInOut' }}
          className="lamp-arm lamp-arm-left"
        />
        <motion.div
          initial={{ opacity: 0.45, width: '16rem' }}
          animate={{ opacity: 1, width: '30rem' }}
          transition={{ delay: 0.3, duration: 0.85, ease: 'easeInOut' }}
          className="lamp-arm lamp-arm-right"
        />
        <div className="lamp-bloom" />
        <motion.div
          initial={{ width: '8rem' }}
          animate={{ width: '16rem' }}
          transition={{ delay: 0.3, duration: 0.85, ease: 'easeInOut' }}
          className="lamp-line"
        />
        <div className="lamp-shadow" />
      </div>

      <div className="lamp-content">{children}</div>
    </div>
  );
}