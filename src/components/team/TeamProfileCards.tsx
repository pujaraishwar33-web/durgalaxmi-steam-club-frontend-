import { Facebook, Github, Globe, Instagram, Linkedin, Mail } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import type { TeamMember, TeamSocialLinks } from '../../types/api';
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

function MemberSocialRow({ name, links }: { name: string; links?: TeamSocialLinks }) {
  if (!links) return null;

  const candidates: Array<SocialEntry | null> = [
    links.linkedin
      ? {
          key: 'linkedin',
          href: links.linkedin,
          label: `${name} on LinkedIn`,
          icon: <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />,
          external: true,
        }
      : null,
    links.facebook
      ? {
          key: 'facebook',
          href: links.facebook,
          label: `${name} on Facebook`,
          icon: <Facebook className="h-3.5 w-3.5" aria-hidden="true" />,
          external: true,
        }
      : null,
    links.instagram
      ? {
          key: 'instagram',
          href: links.instagram,
          label: `${name} on Instagram`,
          icon: <Instagram className="h-3.5 w-3.5" aria-hidden="true" />,
          external: true,
        }
      : null,
    links.github
      ? {
          key: 'github',
          href: links.github,
          label: `${name} on GitHub`,
          icon: <Github className="h-3.5 w-3.5" aria-hidden="true" />,
          external: true,
        }
      : null,
    links.tiktok
      ? {
          key: 'tiktok',
          href: links.tiktok,
          label: `${name} on TikTok`,
          icon: <TikTokIcon className="h-3.5 w-3.5" />,
          external: true,
        }
      : null,
    links.website
      ? {
          key: 'website',
          href: links.website,
          label: `${name} website`,
          icon: <Globe className="h-3.5 w-3.5" aria-hidden="true" />,
          external: true,
        }
      : null,
    links.email
      ? {
          key: 'email',
          href: links.email.startsWith('mailto:') ? links.email : `mailto:${links.email}`,
          label: `Email ${name}`,
          icon: <Mail className="h-3.5 w-3.5" aria-hidden="true" />,
          external: false,
        }
      : null,
  ];

  const entries = candidates.filter((item): item is SocialEntry => item !== null);
  if (entries.length === 0) return null;

  return (
    <div className="mt-3.5 flex flex-wrap items-center gap-2">
      {entries.map((item) => (
        <a
          key={item.key}
          href={item.href}
          aria-label={item.label}
          target={item.external ? '_blank' : undefined}
          rel={item.external ? 'noopener noreferrer' : undefined}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#142B45] hover:bg-white hover:text-[#142B45] transition-colors"
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
}

export function ExecutiveMemberCard({ member }: { member: TeamMember }) {
  const [imgFailed, setImgFailed] = useState(false);
  const photo = !imgFailed ? resolveMediaUrl(member.photo_url) : null;
  const roleLabel = member.position?.trim() || member.designation?.trim();
  const introText = member.introduction?.trim();

  return (
    <article className="group flex flex-col text-left">
      <div className="aspect-[4/4.6] w-full overflow-hidden rounded-xl bg-[#F1F5F9]">
        {photo ? (
          <img
            src={photo}
            alt={member.full_name}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#142B45] to-[#1D3A5C] text-3xl font-bold tracking-wider text-white"
          >
            {getInitials(member.full_name)}
          </div>
        )}
      </div>

      <h3 className="mt-3.5 text-[17px] font-bold tracking-tight text-[#142B45] leading-snug [overflow-wrap:anywhere]">
        {member.full_name}
      </h3>

      {roleLabel && (
        <p className="mt-0.5 text-[13.5px] font-medium text-[#475569] leading-snug [overflow-wrap:anywhere]">
          {roleLabel}
        </p>
      )}

      {introText && (
        <p className="mt-0.5 text-xs text-[#64748B] leading-relaxed line-clamp-2 [overflow-wrap:anywhere]">
          {introText}
        </p>
      )}

      <MemberSocialRow name={member.full_name} links={member.social_links} />
    </article>
  );
}

export function AdvisoryMemberCard({ member }: { member: TeamMember }) {
  const [imgFailed, setImgFailed] = useState(false);
  const photo = !imgFailed ? resolveMediaUrl(member.photo_url) : null;
  const roleLabel = member.designation?.trim() || member.position?.trim();
  const bioText = member.biography?.trim() || member.introduction?.trim();

  return (
    <article className="group flex flex-col text-left">
      <div className="aspect-[4/4.6] w-full overflow-hidden rounded-xl bg-[#EDE8DD] ring-1 ring-[#DFD7C8]">
        {photo ? (
          <img
            src={photo}
            alt={member.full_name}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center bg-[#142B45] font-[var(--font-serif)] text-3xl font-medium tracking-wide text-[#F3D78D]"
          >
            {getInitials(member.full_name)}
          </div>
        )}
      </div>

      <h3 className="mt-3.5 font-[var(--font-serif)] text-[19px] font-medium tracking-tight text-[#142B45] leading-snug [overflow-wrap:anywhere]">
        {member.full_name}
      </h3>

      {roleLabel && (
        <p className="mt-0.5 text-[13.5px] font-semibold text-[#8A6112] leading-snug [overflow-wrap:anywhere]">
          {roleLabel}
        </p>
      )}

      {bioText && (
        <p className="mt-1 text-xs text-[#5F6368] leading-relaxed line-clamp-3 [overflow-wrap:anywhere]">
          {bioText}
        </p>
      )}

      <MemberSocialRow name={member.full_name} links={member.social_links} />
    </article>
  );
}

export function TeamGridSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="grid gap-x-6 gap-y-10 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[4/4.6] w-full rounded-xl bg-slate-200/75" />
          <div className="mt-3.5 h-5 w-3/4 rounded bg-slate-200" />
          <div className="mt-1.5 h-3.5 w-1/2 rounded bg-slate-100" />
          <div className="mt-1 h-3 w-2/3 rounded bg-slate-100" />
          <div className="mt-3.5 flex items-center gap-2">
            {[0, 1, 2, 3].map((circle) => (
              <div key={circle} className="h-8 w-8 rounded-full bg-slate-100" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
