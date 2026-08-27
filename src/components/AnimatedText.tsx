import { useTextReveal } from '@/animations/useTextReveal';

interface AnimatedTextProps {
  children: string;
  as?: 'h1' | 'h2' | 'p';
  className?: string;
}

export function AnimatedText({ children, as = 'p', className }: AnimatedTextProps) {
  const ref = useTextReveal<HTMLHeadingElement | HTMLParagraphElement>(children);
  const Tag = as;
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
