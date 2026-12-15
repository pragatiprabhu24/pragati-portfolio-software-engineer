import { pgTable, text, integer, serial, boolean } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// Timestamps are stored as ISO 8601 UTC strings ("2026-01-02T03:04:05.678Z")
// rather than native `timestamp` columns, so the API returns exactly what
// `new Date().toISOString()` (see withUpdatedAt) produces and the client
// never sees two formats.
const isoNow = sql`(to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))`;

const timestamps = {
  createdAt: text('created_at').notNull().default(isoNow),
  updatedAt: text('updated_at').notNull().default(isoNow),
};

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  ...timestamps,
});

export const profile = pgTable('profile', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  title: text('title').notNull(),
  intro: text('intro').notNull(),
  aboutText: text('about_text').notNull(),
  profileImageUrl: text('profile_image_url'),
  resumeUrl: text('resume_url'),
  ...timestamps,
});

export const socialLinks = pgTable('social_links', {
  id: serial('id').primaryKey(),
  platform: text('platform').notNull(),
  url: text('url').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const experiences = pgTable('experiences', {
  id: serial('id').primaryKey(),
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

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
  detailedDescription: text('detailed_description').notNull(),
  technologies: text('technologies').notNull().default('[]'),
  category: text('category').notNull(),
  images: text('images').notNull().default('[]'),
  githubUrl: text('github_url'),
  liveUrl: text('live_url'),
  featured: boolean('featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const skills = pgTable('skills', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  level: text('level', { enum: ['familiar', 'proficient', 'advanced'] }).notNull(),
  icon: text('icon').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const education = pgTable('education', {
  id: serial('id').primaryKey(),
  institution: text('institution').notNull(),
  degree: text('degree').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date'),
  description: text('description').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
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

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: text('created_at').notNull().default(isoNow),
});

// Uploaded images live in the database (base64 in a TEXT column) rather than
// on local disk: free hosts like Render wipe the filesystem on every restart
// and redeploy, so disk-stored uploads would silently vanish. Files are
// capped at 5MB by the upload route, which keeps rows comfortably small.
export const uploads = pgTable('uploads', {
  id: serial('id').primaryKey(),
  filename: text('filename').notNull().unique(),
  mimeType: text('mime_type').notNull(),
  data: text('data').notNull(),
  createdAt: text('created_at').notNull().default(isoNow),
});
