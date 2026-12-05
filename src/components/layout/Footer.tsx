import { Facebook, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CLUB_LOGO_URL, SITE_INFO } from '../../data/siteContent';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#EEEEEE] bg-[#F8F9FA] text-[#142B45]">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Two-line Branding */}
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src={CLUB_LOGO_URL}
                alt="Durgalaxmi STEAM Club"
                className="h-9 w-9 object-contain shrink-0"
              />
              <div className="flex flex-col leading-none">
                <span className="font-[var(--font-display)] text-[15px] font-extrabold uppercase tracking-[0.06em] text-[#142B45]">
                  DURGALAXMI
                </span>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#5F6368]">
                  STEAM CLUB
                </span>
              </div>
            </Link>

            <p className="mt-4 max-w-xs text-sm text-[#5F6368] leading-relaxed">
              {SITE_INFO.institution} · {SITE_INFO.location}
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <a
                href={SITE_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#5F6368] hover:text-[#2563EB] transition-colors"
              >
                <Facebook className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={SITE_INFO.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#5F6368] hover:text-[#142B45] transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Essential Links */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#142B45]">
              Explore
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#5F6368]">
              <li>
                <Link to="/" className="hover:text-[#142B45] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#142B45] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-[#142B45] transition-colors">
                  Projects
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#142B45]">
              Community
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#5F6368]">
              <li>
                <Link to="/events" className="hover:text-[#142B45] transition-colors">
                  Events
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-[#142B45] transition-colors">
                  News
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#142B45] transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/team" className="hover:text-[#142B45] transition-colors">
                  Team
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#142B45]">
              Campus
            </h3>
            <p className="mt-3.5 flex items-start gap-2 text-sm text-[#5F6368]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
              <span>{SITE_INFO.location}</span>
            </p>
            <p className="mt-2 text-sm">
              <Link to="/contact" className="font-medium text-[#2563EB] hover:underline">
                Contact Us
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-center gap-1.5 border-t border-[#E8EAED] pt-6 text-center text-xs text-[#5F6368]">
          <p>© {year} {SITE_INFO.clubName}</p>
          <p>Science · Technology · Engineering · Arts · Mathematics</p>
        </div>
      </div>
    </footer>
  );
}
