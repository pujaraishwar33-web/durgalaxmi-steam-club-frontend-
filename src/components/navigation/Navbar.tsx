import { ArrowRight, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CLUB_LOGO_URL } from '../../data/siteContent';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/projects' },
  { label: 'Events & News', to: '/events' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'About', to: '/about' },
  { label: 'Team', to: '/team' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#EEEEEE] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[76px] max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Left Side: Two-line Brand Identity */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 whitespace-nowrap shrink-0"
        >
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

        {/* Center: Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex flex-1 items-center justify-center gap-5 lg:gap-8"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#142B45]'
                    : 'text-[#5F6368] hover:text-[#142B45]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#2563EB] transition-transform duration-200 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Side: Rounded-Full JOIN US Button + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/contact?subject=Join%20Durgalaxmi%20STEAM%20Club"
            className="hidden md:inline-flex items-center justify-center gap-1.5 rounded-full bg-[#142B45] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-all duration-200 hover:bg-[#2563EB] hover:-translate-y-0.5 hover:shadow-sm whitespace-nowrap shrink-0"
          >
            <span>Join Us</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#EEEEEE] text-[#142B45] md:hidden hover:bg-[#F8F9FA] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Clean White Mobile Navigation */}
      {mobileOpen && (
        <div className="border-t border-[#EEEEEE] bg-white md:hidden">
          <nav
            aria-label="Mobile Navigation"
            className="mx-auto flex max-w-[1280px] flex-col px-4 py-4 sm:px-6"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center border-b border-[#F1F3F4] text-sm font-medium ${
                    isActive ? 'text-[#2563EB] font-semibold' : 'text-[#142B45]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/contact?subject=Join%20Durgalaxmi%20STEAM%20Club"
              onClick={() => setMobileOpen(false)}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#142B45] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#2563EB]"
            >
              <span>Join Us</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
