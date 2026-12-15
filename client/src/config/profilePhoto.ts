import profilePhoto from '@/assets/profile-photo.webp';

// Bundled default portrait, used by the loading screen and the Contact
// section. A photo uploaded via /admin/profile (Profile.profileImageUrl)
// still takes precedence when set.
export const DEFAULT_PROFILE_PHOTO = profilePhoto;

export function resolveProfilePhoto(profileImageUrl: string | null | undefined): string {
  return profileImageUrl || DEFAULT_PROFILE_PHOTO;
}
