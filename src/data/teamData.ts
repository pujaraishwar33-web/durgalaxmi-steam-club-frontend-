export interface MemberSocialLinks {
  facebook?: string;
  tiktok?: string;
  linkedin?: string;
  github?: string;
  instagram?: string;
  website?: string;
  email?: string;
}

export interface ExecutiveMember {
  id: string;
  fullName: string;
  position: string;
  photoUrl?: string | null;
  introduction?: string;
  socialLinks?: MemberSocialLinks;
}

export type AdvisoryRole =
  | 'Chief Advisor'
  | 'Club Advisor'
  | 'Academic Advisor'
  | 'Technical Advisor'
  | 'Innovation and Research Advisor';

export interface AdvisoryMember {
  id: string;
  fullName: string;
  designation: AdvisoryRole | string;
  photoUrl?: string | null;
  biography?: string;
}

export const ADVISORY_ROLE_CATEGORIES: readonly AdvisoryRole[] = [
  'Chief Advisor',
  'Club Advisor',
  'Academic Advisor',
  'Technical Advisor',
  'Innovation and Research Advisor',
] as const;

/**
 * Verified Executive Team profiles.
 * Populated only with confirmed club records (no fabricated placeholders).
 */
export const EXECUTIVE_TEAM: ExecutiveMember[] = [];

/**
 * Verified Advisory Committee (सलाहकार समिति) profiles.
 * Populated only with confirmed advisor records (no fabricated placeholders).
 */
export const ADVISORY_COMMITTEE: AdvisoryMember[] = [];
