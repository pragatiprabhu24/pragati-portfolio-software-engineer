import type { Project } from '@/types';

const RUN_COMMANDS: Record<string, string> = {
  'react.js': 'npm run dev',
  react: 'npm run dev',
  'python flask': 'flask run',
  flask: 'flask run',
  'java spring boot': './mvnw spring-boot:run',
  'spring boot': './mvnw spring-boot:run',
  'node.js': 'npm start',
  express: 'npm start',
};

function findRunCommand(technologies: string[]): string {
  for (const tech of technologies) {
    const match = RUN_COMMANDS[tech.toLowerCase()];
    if (match) return match;
  }
  return 'npm run dev';
}

// A stylized, illustrative build sequence derived from the project's real
// tech stack — not a literal deploy log, but not fabricated facts either.
export function buildProjectCommands(project: Project): string[] {
  return [
    `$ git clone ${project.slug}.git`,
    `$ cd ${project.slug}`,
    `$ npm install`,
    `$ ${findRunCommand(project.technologies)}`,
    `✓ ${project.name} compiled successfully`,
    `✓ ready on http://localhost:3000`,
  ];
}
