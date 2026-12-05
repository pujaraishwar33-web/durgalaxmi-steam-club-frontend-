import { Facebook, Github, Globe, Instagram, Linkedin, Mail } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import type { AdvisoryMember, ExecutiveMember, MemberSocialLinks } from '../../data/teamData';
import { resolveMediaUrl } from '../../services/api';

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3Z" />
    </svg>
  );
}

interface SocialEntry {
  key: string;
  href: string;
  label: string;
  icon: ReactNode;
  external: boolean;
}

function MemberSocialRow({ name, links }: { name: string; links?: MemberSocialLinks }) {
  if (!links) return null;

  const candidates: Array<SocialEntry | null> = [
    links.facebook
      ? {
          key: 'facebook',
          href: links.facebook,
          label: `${name} on Facebook`,
          icon: <Facebook className="h-4 w-4" aria-hidden="true" />,
          external: true,
        }
      : null,
    links.tiktok
      ? {
          key: 'tiktok',
          href: links.tiktok,
          label: `${name} on TikTok`,
          icon: <TikTokIcon className="h-4 w-4" />,
          external: true,
        }
      : null,
    links.linkedin
      ? {
          key: 'linkedin',
          href: links.linkedin,
          label: `${name} on LinkedIn`,
          icon: <Linkedin className="h-4 w-4" aria-hidden="true" />,
          external: true,
        }
      : null,
    links.github
      ? {
          key: 'github',
          href: links.github,
          label: `${name} on GitHub`,
          icon: <Github className="h-4 w-4" aria-hidden="true" />,
          external: true,
        }
      : null,
    links.instagram
      ? {
          key: 'instagram',
          href: links.instagram,
          label: `${name} on Instagram`,
          icon: <Instagram className="h-4 w-4" aria-hidden="true" />,
          external: true,
        }
      : null,
    links.website
      ? {
          key: 'website',
          href: links.website,
          label: `${name} website`,
          icon: <Globe className="h-4 w-4" aria-hidden="true" />,
          external: true,
        }
      : null,
    links.email
      ? {
          key: 'email',
          href: links.email.startsWith('mailto:') ? links.email : `mailto:${links.email}`,
          label: `Email ${name}`,
          icon: <Mail className="h-4 w-4" aria-hidden="true" />,
          external: false,
        }
      : null,
  ];

  const entries = candidates.filter((item): item is SocialEntry => item !== null);

  if (entries.length === 0) return null;

  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 pt-4 border-t border-[#E8EAED] w-full">
      {entries.map((item) => (
        <a
          key={item.key}
          href={item.href}
          aria-label={item.label}
          target={item.external ? '_blank' : undefined}
          rel={item.external ? 'noopener noreferrer' : undefined}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#5F6368] hover:border-[#2563EB]/30 hover:text-[#2563EB] transition-colors"
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
}

export function ExecutiveMemberCard({ member }: { member: ExecutiveMember }) {
  const [imgFailed, setImgFailed] = useState(false);
  const photo = !imgFailed ? resolveMediaUrl(member.photoUrl) : null;

  return (
    <article className="group flex flex-col items-center text-center rounded-2xl border border-[#E8EAED] bg-[#FAFBFD] px-6 py-8 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:bg-white hover:border-[#CBD5E1] hover:shadow-sm">
      {photo ? (
        <img
          src={photo}
          alt={member.fullName}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-24 w-24 rounded-full object-cover ring-4 ring-white shadow-xs transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#142B45] to-[#1D3A5C] text-xl font-bold tracking-wider text-white ring-4 ring-white shadow-xs transition-transform duration-300 group-hover:scale-105"
        >
          {getInitials(member.fullName)}
        </div>
      )}

      <h3 className="mt-5 text-lg font-bold tracking-tight text-[#142B45]">
        {member.fullName}
      </h3>

      <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
        {member.position}
      </p>

      {member.introduction && (
        <p className="mt-3 text-sm leading-relaxed text-[#5F6368] max-w-xs">
          {member.introduction}
        </p>
      )}

      <MemberSocialRow name={member.fullName} links={member.socialLinks} />
    </article>
  );
}

export function AdvisoryMemberCard({ member }: { member: AdvisoryMember }) {
  const [imgFailed, setImgFailed] = useState(false);
  const photo = !imgFailed ? resolveMediaUrl(member.photoUrl) : null;

  return (
    <article className="group flex flex-col sm:flex-row sm:items-start gap-6 rounded-2xl border border-[#E2DDD3] bg-white p-6 sm:p-7 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#C9BEA6] hover:shadow-sm">
      {photo ? (
        <img
          src={photo}
          alt={member.fullName}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-24 w-24 sm:h-28 sm:w-28 shrink-0 rounded-xl object-cover border border-[#E5B34B]/40 bg-[#FAF8F4] transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-24 w-24 sm:h-28 sm:w-28 shrink-0 items-center justify-center rounded-xl border border-[#E5B34B]/40 bg-[#142B45] font-[var(--font-serif)] text-2xl font-medium tracking-wide text-[#F3D78D] transition-transform duration-300 group-hover:scale-[1.03]"
        >
          {getInitials(member.fullName)}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6112]">
          {member.designation}
        </p>
        <h3 className="mt-1.5 font-[var(--font-serif)] text-xl sm:text-2xl font-medium tracking-tight text-[#142B45]">
          {member.fullName}
        </h3>
        {member.biography && (
          <p className="mt-2.5 text-sm leading-relaxed text-[#5F6368]">
            {member.biography}
          </p>
        )}
      </div>
    </article>
  );
}
