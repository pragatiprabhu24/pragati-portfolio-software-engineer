import { useState, type CSSProperties } from 'react';
import { motion, type MotionValue } from 'framer-motion';
import { KEYBOARD_ROWS } from './keyboardLayout';
import { KeyboardKey } from './KeyboardKey';

interface AnimatedKeyboardProps {
  currentKeyId: string | null;
  strongPress: boolean;
  x: MotionValue<number>;
  y: MotionValue<number>;
}

export function AnimatedKeyboard({ currentKeyId, strongPress, x, y }: AnimatedKeyboardProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div style={{ '--ku': 'clamp(20px, 2.6vw, 40px)' } as CSSProperties}>
      <motion.div
        style={{ x, y }}
        className="select-none rounded-2xl border border-white/10 bg-[#05070c] p-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.55)] sm:p-3"
      >
        <div className="flex flex-col gap-[3px]">
          {KEYBOARD_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-[3px]">
              {row.map((key) => (
                <KeyboardKey
                  key={key.id}
                  label={key.label}
                  width={key.width}
                  pressed={currentKeyId === key.id}
                  strong={currentKeyId === key.id && strongPress}
                  hovered={hoveredId === key.id}
                  onHoverStart={() => setHoveredId(key.id)}
                  onHoverEnd={() => setHoveredId(null)}
                />
              ))}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
