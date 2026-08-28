import { Container } from '@/components/Container';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { useEducation } from '@/api/education';

function formatRange(start: string, end: string | null): string {
  if (!start && !end) return '';
  return `${start || '—'} – ${end || 'Present'}`;
}

export function Education() {
  const { data: education = [] } = useEducation();

  return (
    <section id="education" className="py-32">
      <Container className="max-w-2xl">
        <Reveal>
          <SectionHeading eyebrow="Education" title="Foundation." />
        </Reveal>
        <div className="mt-12 space-y-8">
          {education.map((entry) => (
            <Reveal key={entry.id}>
              <p className="font-heading text-xl font-semibold text-fg">{entry.degree}</p>
              <p className="mt-1 text-fg-muted">{entry.institution}</p>
              {(entry.startDate || entry.endDate) && (
                <p className="mt-1 text-sm text-fg-muted">{formatRange(entry.startDate, entry.endDate)}</p>
              )}
              {entry.description && <p className="mt-3 text-sm text-fg-muted">{entry.description}</p>}
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
