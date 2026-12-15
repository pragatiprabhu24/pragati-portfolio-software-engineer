import { eq, count } from 'drizzle-orm';
import { pathToFileURL } from 'node:url';
import type { Database } from './client.js';
import {
  adminUsers, profile, socialLinks, experiences, projects, skills, education, siteSettings,
} from './schema.js';
import { hashPassword } from '../utils/password.js';
import { env } from '../config/env.js';

async function seedAdmin(db: Database) {
  const [existing] = await db.select().from(adminUsers).where(eq(adminUsers.email, env.ADMIN_EMAIL)).limit(1);
  if (existing) return;
  await db.insert(adminUsers).values({
    email: env.ADMIN_EMAIL,
    passwordHash: await hashPassword(env.ADMIN_PASSWORD),
  });
}

async function seedProfile(db: Database) {
  const [row] = await db.select({ value: count() }).from(profile);
  if (row && row.value > 0) return;
  await db.insert(profile).values({
    name: 'Pragati Prabhu',
    title: 'Full Stack Developer',
    intro:
      'Full-stack engineer building production systems across React, Java/Spring Boot, Python, and Node — currently exploring how generative AI reshapes the products we build.',
    aboutText:
      'I build end-to-end products: React and TypeScript on the frontend, Java/Spring Boot, Node/Express, and Python (Flask) on the backend, across MySQL, PostgreSQL, and MongoDB. My recent work spans healthcare workflow systems and a multi-modal generative AI platform — I care about shipping software that is fast, well-structured, and genuinely useful.',
    profileImageUrl: null,
    resumeUrl: null,
  });
}

async function seedSocialLinks(db: Database) {
  const [row] = await db.select({ value: count() }).from(socialLinks);
  if (row && row.value > 0) return;
  await db.insert(socialLinks).values([
    { platform: 'github', url: 'https://github.com/pragatiprabhu24', sortOrder: 1 },
    { platform: 'linkedin', url: 'https://www.linkedin.com/in/pragati-prabhu-b3a4b51b2/', sortOrder: 2 },
    { platform: 'email', url: 'mailto:pragatiprabhu9@gmail.com', sortOrder: 3 },
  ]);
}

async function seedExperiences(db: Database) {
  const [row] = await db.select({ value: count() }).from(experiences);
  if (row && row.value > 0) return;
  await db.insert(experiences).values([
    {
      company: 'Akni Ai Private Limited',
      position: 'Associate Software Engineer',
      location: '',
      startDate: '2024-12',
      endDate: null,
      description:
        'Building product features across the stack, contributing to systems that apply generative AI to real workflows.',
      technologies: JSON.stringify(['React', 'TypeScript', 'Node.js']),
      highlights: JSON.stringify([]),
      sortOrder: 1,
    },
    {
      company: 'Rytsense Technology',
      position: 'Full Stack Developer',
      location: '',
      startDate: '2024-02',
      endDate: '2024-11',
      description: 'Delivered full-stack features across frontend and backend systems.',
      technologies: JSON.stringify(['React', 'Node.js', 'Express']),
      highlights: JSON.stringify([]),
      sortOrder: 2,
    },
    {
      company: 'Footprynt',
      position: 'Software Developer',
      location: '',
      startDate: '2022-11',
      endDate: '2024-01',
      description: 'Developed and maintained core application features as part of the engineering team.',
      technologies: JSON.stringify(['React', 'Java', 'Spring Boot']),
      highlights: JSON.stringify([]),
      sortOrder: 3,
    },
  ]);
}

// Projects added after the initial launch. seedProjects() only bulk-inserts
// into an empty table, so these are inserted individually by slug — that way
// an already-populated (production) database picks them up on the next
// server start without duplicating anything.
const LATER_PROJECTS: (typeof projects.$inferInsert)[] = [
  {
    name: 'VivahCraft',
    slug: 'vivahcraft',
    description:
      'A free marriage biodata maker for 9 Indian languages — templates, live preview, and a print-ready PDF in minutes.',
    detailedDescription:
      "Marriage biodata is usually typed in English or squeezed into a Word template that can't handle Indian scripts, yet the parents and grandparents reading it often prefer their own language. VivahCraft lets families create a biodata in English, Hindi, Marathi, Gujarati, Tamil, Telugu, Bengali, Kannada, or Malayalam — the whole site switches language, not only the document. It ships proper fonts for every script, multiple templates with font styles and colours, a live preview while you type, and a completion tracker that ticks off each section so nothing important is missed. Built with React and TypeScript on the front end and Node/Express with Prisma and PostgreSQL behind it, hosted on Vercel and Render with photos stored on S3.",
    technologies: JSON.stringify(['React.js', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express.js', 'Prisma', 'PostgreSQL', 'AWS S3']),
    category: 'Side Project',
    images: JSON.stringify([]),
    githubUrl: 'https://github.com/pragatiprabhu24/marriage-biodata-maker',
    liveUrl: null,
    featured: true,
    sortOrder: 3,
  },
];

async function seedProjects(db: Database) {
  const [row] = await db.select({ value: count() }).from(projects);
  if (!row || row.value === 0) await seedInitialProjects(db);

  for (const project of LATER_PROJECTS) {
    const [existing] = await db.select({ id: projects.id }).from(projects).where(eq(projects.slug, project.slug)).limit(1);
    if (!existing) await db.insert(projects).values(project);
  }
}

async function seedInitialProjects(db: Database) {
  await db.insert(projects).values([
    {
      name: 'Hospital Management System',
      slug: 'hospital-management-system',
      description:
        'A healthcare workflow platform covering patient records, appointment scheduling, billing, and reporting.',
      detailedDescription:
        'Built to streamline core hospital operations — patient record management, appointment scheduling, billing, and reporting — with a React frontend and a Java Spring Boot backend backed by PostgreSQL.',
      technologies: JSON.stringify(['React.js', 'Java Spring Boot', 'PostgreSQL']),
      category: 'Healthcare',
      images: JSON.stringify([]),
      githubUrl: null,
      liveUrl: null,
      featured: true,
      sortOrder: 1,
    },
    {
      name: 'GenAI Playground',
      slug: 'genai-playground',
      description: 'A multi-modal AI platform for chat, document/media chat, image generation, and research.',
      detailedDescription:
        'A multi-modal AI platform supporting text chat, media/document chat, image generation, web search, and deep research across multiple AI models, with context retention, personalized settings, and an administration panel. Built with a React frontend, Python Flask backend, and MySQL.',
      technologies: JSON.stringify(['React.js', 'Python Flask', 'MySQL']),
      category: 'Generative AI',
      images: JSON.stringify([]),
      githubUrl: null,
      liveUrl: null,
      featured: true,
      sortOrder: 2,
    },
  ]);
}

async function seedSkills(db: Database) {
  const [row] = await db.select({ value: count() }).from(skills);
  if (row && row.value > 0) return;
  const frontend = ['React.js', 'Next.js', 'Redux', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Bootstrap', 'Tailwind CSS', 'Material UI'];
  const backend = ['Node.js', 'Express.js', 'Java', 'Spring Boot', 'Python', 'Flask', 'FastAPI'];
  const databases = ['MySQL', 'PostgreSQL', 'MongoDB'];
  const devops = ['Docker', 'GitHub'];

  const rows = [
    ...frontend.map((name, i) => ({ name, category: 'Frontend', level: 'proficient' as const, icon: 'code', sortOrder: i })),
    ...backend.map((name, i) => ({ name, category: 'Backend', level: 'proficient' as const, icon: 'server', sortOrder: i })),
    ...databases.map((name, i) => ({ name, category: 'Databases', level: 'proficient' as const, icon: 'database', sortOrder: i })),
    ...devops.map((name, i) => ({ name, category: 'DevOps & Tools', level: 'familiar' as const, icon: 'wrench', sortOrder: i })),
  ];
  await db.insert(skills).values(rows);
}

async function seedEducation(db: Database) {
  const [row] = await db.select({ value: count() }).from(education);
  if (row && row.value > 0) return;
  await db.insert(education).values({
    institution: '[Add your institution name in the admin panel]',
    degree: 'B.Tech, Computer Science',
    startDate: '',
    endDate: '',
    description: 'Placeholder — update with real dates and details via the admin panel.',
    sortOrder: 1,
  });
}

async function seedSiteSettings(db: Database) {
  const [row] = await db.select({ value: count() }).from(siteSettings);
  if (row && row.value > 0) return;
  await db.insert(siteSettings).values({
    heroHeadline: 'Pragati Prabhu',
    heroSubtext: 'Full Stack Developer building end-to-end products across React, Java, Python, and Node.',
    themeMode: 'dark',
    accentColor: '#7C6FF5',
    fontHeading: 'sora',
    fontBody: 'inter',
    seoTitle: 'Pragati Prabhu — Full Stack Developer',
    seoDescription:
      'Portfolio of Pragati Prabhu, a full-stack developer working across React, Java/Spring Boot, Python, and Node, with a focus on generative AI products.',
    ogImageUrl: null,
  });
}

export async function seed(db: Database) {
  await seedAdmin(db);
  await seedProfile(db);
  await seedSocialLinks(db);
  await seedExperiences(db);
  await seedProjects(db);
  await seedSkills(db);
  await seedEducation(db);
  await seedSiteSettings(db);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { createDb } = await import('./client.js');
  const db = createDb(env.DATABASE_URL, env.DATABASE_AUTH_TOKEN);
  await seed(db);
  console.log('Seed complete.');
}
