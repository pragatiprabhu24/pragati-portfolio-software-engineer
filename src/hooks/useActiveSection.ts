import { useEffect, useState } from 'react';

export function pickMostVisibleSection(
  entries: IntersectionObserverEntry[],
  previous: string | null,
): string | null {
  const visible = entries.filter((entry) => entry.isIntersecting);
  if (visible.length === 0) return previous;
  const mostVisible = visible.reduce((best, entry) =>
    entry.intersectionRatio > best.intersectionRatio ? entry : best,
  );
  return mostVisible.target.id;
}

export function useActiveSection(sectionIds: string[]): string | null {
  const [active, setActive] = useState<string | null>(sectionIds[0] ?? null);

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => setActive((prev) => pickMostVisibleSection(entries, prev)),
      { threshold: [0.25, 0.5, 0.75] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sectionIds]);

  return active;
}
