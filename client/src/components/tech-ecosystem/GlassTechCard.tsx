import type { ReactNode, CSSProperties } from 'react';

interface GlassTechCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// The one, reusable glass container every floating technology icon renders
// inside — kept as its own presentational component so the "glass card"
// look (translucent surface, blur, border, soft glow) has exactly one
// definition, per the requested TechnologyBackground/FloatingTechIcon/
// GlassTechCard decomposition. Shape is a rounded square (a "card"), not a
// circle, to match the spec's own glass-card mockup.
export function GlassTechCard({ children, className, style }: GlassTechCardProps) {
  return (
    <div className={`glass-chip flex items-center justify-center rounded-2xl ${className ?? ''}`} style={style}>
      {children}
    </div>
  );
}
