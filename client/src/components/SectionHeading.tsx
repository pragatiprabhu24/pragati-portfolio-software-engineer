interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  align?: 'left' | 'center';
}

export function SectionHeading({ eyebrow, title, align = 'left' }: SectionHeadingProps) {
  return (
    <div className={align === 'center' ? 'text-center' : 'text-left'}>
      {eyebrow && (
        <p className="mb-3 font-body text-xs font-medium uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
      )}
      <h2 className="font-heading text-4xl font-semibold tracking-tight text-fg md:text-5xl">{title}</h2>
    </div>
  );
}
