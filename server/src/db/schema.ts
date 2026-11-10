import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// SQLite's bare `current_timestamp` renders as "YYYY-MM-DD HH:MM:SS" (no `T`,
// no `Z`), which is not valid ISO 8601 and is ambiguous about timezone
// (some clients parse it as local time, others reject it outright). Format
// explicitly as ISO 8601 UTC instead.
const isoNow = sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`;

const timestamps = {
  createdAt: text('created_at').notNull().default(isoNow),
  updatedAt: text('updated_at').notNull().default(isoNow),
};

export const adminUsers = sqliteTable('admin_users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  ...timestamps,
});

export const profile = sqliteTable('profile', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  title: text('title').notNull(),
  intro: text('intro').notNull(),
  aboutText: text('about_text').notNull(),
  profileImageUrl: text('profile_image_url'),
  resumeUrl: text('resume_url'),
  ...timestamps,
});

export const socialLinks = sqliteTable('social_links', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  platform: text('platform').notNull(),
  url: text('url').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const experiences = sqliteTable('experiences', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  company: text('company').notNull(),
  position: text('position').notNull(),
  location: text('location').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date'),
  description: text('description').notNull(),
  technologies: text('technologies').notNull().default('[]'),
  highlights: text('highlights').notNull().default('[]'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const projects = sqliteTable('projects', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
  detailedDescription: text('detailed_description').notNull(),
  technologies: text('technologies').notNull().default('[]'),
  category: text('category').notNull(),
  images: text('images').notNull().default('[]'),
  githubUrl: text('github_url'),
  liveUrl: text('live_url'),
  featured: integer('featured', { mode: 'boolean' }).notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const skills = sqliteTable('skills', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  category: text('category').notNull(),
  level: text('level', { enum: ['familiar', 'proficient', 'advanced'] }).notNull(),
  icon: text('icon').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const education = sqliteTable('education', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  institution: text('institution').notNull(),
  degree: text('degree').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date'),
  description: text('description').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const siteSettings = sqliteTable('site_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  heroHeadline: text('hero_headline').notNull(),
  heroSubtext: text('hero_subtext').notNull(),
  themeMode: text('theme_mode', { enum: ['dark', 'light'] }).notNull().default('dark'),
  accentColor: text('accent_color').notNull().default('#7C6FF5'),
  fontHeading: text('font_heading').notNull().default('sora'),
  fontBody: text('font_body').notNull().default('inter'),
  seoTitle: text('seo_title').notNull(),
  seoDescription: text('seo_description').notNull(),
  ogImageUrl: text('og_image_url'),
  ...timestamps,
});

export const contactMessages = sqliteTable('contact_messages', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  isRead: integer('is_read', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull().default(isoNow),
});

// Uploaded images live in the database (base64 in a TEXT column) rather than
// on local disk: free hosts like Render wipe the filesystem on every restart
// and redeploy, so disk-stored uploads would silently vanish. Files are
// capped at 5MB by the upload route, which keeps rows comfortably small.
export const uploads = sqliteTable('uploads', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  filename: text('filename').notNull().unique(),
  mimeType: text('mime_type').notNull(),
  data: text('data').notNull(),
  createdAt: text('created_at').notNull().default(isoNow),
});
