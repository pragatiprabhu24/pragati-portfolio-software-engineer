import { describe, it, expect, vi, afterEach } from 'vitest';
import * as client from './client';
import { fetchProfile } from './profile';
import { fetchExperiences } from './experiences';
import { fetchProjects, fetchProjectBySlug } from './projects';
import { fetchSkills } from './skills';
import { fetchEducation } from './education';
import { fetchSocialLinks } from './socialLinks';
import { fetchSettings } from './settings';
import { submitContactMessage } from './contact';
import { fetchMessages, markMessageRead, deleteMessage } from './messages';

describe('resource API modules', () => {
  afterEach(() => vi.restoreAllMocks());

  it('fetchProfile calls GET /api/profile', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({});
    await fetchProfile();
    expect(spy).toHaveBeenCalledWith('/api/profile');
  });

  it('fetchExperiences calls GET /api/experiences', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchExperiences();
    expect(spy).toHaveBeenCalledWith('/api/experiences');
  });

  it('fetchProjects calls GET /api/projects', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchProjects();
    expect(spy).toHaveBeenCalledWith('/api/projects');
  });

  it('fetchProjectBySlug calls GET /api/projects/:slug', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({});
    await fetchProjectBySlug('hospital-management-system');
    expect(spy).toHaveBeenCalledWith('/api/projects/hospital-management-system');
  });

  it('fetchSkills calls GET /api/skills', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchSkills();
    expect(spy).toHaveBeenCalledWith('/api/skills');
  });

  it('fetchEducation calls GET /api/education', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchEducation();
    expect(spy).toHaveBeenCalledWith('/api/education');
  });

  it('fetchSocialLinks calls GET /api/social-links', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchSocialLinks();
    expect(spy).toHaveBeenCalledWith('/api/social-links');
  });

  it('fetchSettings calls GET /api/settings', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({});
    await fetchSettings();
    expect(spy).toHaveBeenCalledWith('/api/settings');
  });

  it('submitContactMessage POSTs to /api/contact with the input as JSON', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({ ok: true });
    const input = { name: 'Jane', email: 'jane@example.com', subject: 'Hi', message: 'Hello' };
    await submitContactMessage(input);
    expect(spy).toHaveBeenCalledWith('/api/contact', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  });
});

describe('messages API module', () => {
  afterEach(() => vi.restoreAllMocks());

  it('fetchMessages calls GET /api/admin/messages', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue([]);
    await fetchMessages();
    expect(spy).toHaveBeenCalledWith('/api/admin/messages');
  });

  it('markMessageRead PATCHes /api/admin/messages/:id/read', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue({});
    await markMessageRead(7);
    expect(spy).toHaveBeenCalledWith('/api/admin/messages/7/read', { method: 'PATCH' });
  });

  it('deleteMessage DELETEs /api/admin/messages/:id', async () => {
    const spy = vi.spyOn(client, 'apiFetch').mockResolvedValue(undefined);
    await deleteMessage(7);
    expect(spy).toHaveBeenCalledWith('/api/admin/messages/7', { method: 'DELETE' });
  });
});
