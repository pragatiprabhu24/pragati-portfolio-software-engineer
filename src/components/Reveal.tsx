import type { ReactNode } from 'react';
import { useScrollReveal } from '@/animations/useScrollReveal';

interface RevealProps {
  children: ReactNode;
  y?: number;
  className?: string;
}

export function Reveal({ children, y, className }: RevealProps) {
  const ref = useScrollReveal<HTMLDivElement>({ y });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
