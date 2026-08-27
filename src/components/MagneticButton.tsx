import { type ButtonHTMLAttributes } from 'react';
import { useMagnetic } from '@/animations/useMagnetic';
import { Button } from './Button';

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
}

export function MagneticButton(props: MagneticButtonProps) {
  const ref = useMagnetic<HTMLButtonElement>();
  return <Button ref={ref} {...props} />;
}
