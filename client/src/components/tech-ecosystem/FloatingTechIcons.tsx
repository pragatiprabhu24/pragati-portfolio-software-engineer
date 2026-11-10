import { pickSectionIcons, generateFloatingLayout } from './techEcosystemLayout';
import { TECH_ECOSYSTEM_ICONS } from './techEcosystemIcons';
import { FloatingTechIcon } from './FloatingTechIcon';
import { TechConnections } from './TechConnections';

interface FloatingTechIconsProps {
  seed: string;
  count?: number;
  className?: string;
}

export function FloatingTechIcons({ seed, count = 6, className }: FloatingTechIconsProps) {
  const icons = pickSectionIcons(seed, count, TECH_ECOSYSTEM_ICONS);
  const layout = generateFloatingLayout(seed, icons.length);

  return (
    <>
      <TechConnections positions={layout} />
      <div className={`absolute inset-0 hidden sm:block ${className ?? ''}`}>
        {icons.map((tech, i) => (
          <FloatingTechIcon key={tech.id} tech={tech} item={layout[i]!} />
        ))}
      </div>
    </>
  );
}
