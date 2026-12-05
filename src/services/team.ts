import type { AdvisoryMember, ExecutiveMember, MemberSocialLinks } from '../data/teamData';
import { apiRequest, normalizeListResponse } from './api';

interface TeamMemberApi {
  id: number;
  section: 'executive' | 'advisory';
  full_name: string;
  position: string;
  designation: string;
  photo_url: string | null;
  introduction: string;
  biography: string;
  social_links: Partial<MemberSocialLinks>;
}

export interface TeamRoster {
  executiveTeam: ExecutiveMember[];
  advisoryCommittee: AdvisoryMember[];
}

export async function getTeamRoster(): Promise<TeamRoster> {
  const response = await apiRequest<unknown>('/api/team/members/');
  const members = normalizeListResponse<TeamMemberApi>(response);

  return {
    executiveTeam: members
      .filter((member) => member.section === 'executive')
      .map((member) => ({
        id: String(member.id),
        fullName: member.full_name,
        position: member.position,
        photoUrl: member.photo_url,
        introduction: member.introduction,
        socialLinks: member.social_links || {},
      })),
    advisoryCommittee: members
      .filter((member) => member.section === 'advisory')
      .map((member) => ({
        id: String(member.id),
        fullName: member.full_name,
        designation: member.designation,
        photoUrl: member.photo_url,
        biography: member.biography,
      })),
  };
}
