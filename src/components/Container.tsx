import type { ReactNode } from 'react';
import clsx from 'clsx';

interface ContainerProps {
  children: ReactNode;
  className?: string;
  size?: 'default' | 'narrow' | 'prose';
}

const SIZE_CLASSES: Record<NonNullable<ContainerProps['size']>, string> = {
  default: 'max-w-6xl',
  narrow: 'max-w-2xl',
  prose: 'max-w-3xl',
};

export function Container({ children, className, size = 'default' }: ContainerProps) {
  return <div className={clsx('mx-auto w-full px-6 md:px-10', SIZE_CLASSES[size], className)}>{children}</div>;
}
