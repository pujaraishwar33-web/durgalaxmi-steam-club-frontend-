import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CLUB_LOGO_URL } from '../../data/siteContent';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Events', to: '/events' },
  { label: 'News', to: '/news' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Projects', to: '/projects' },
  { label: 'Team', to: '/team' },
];

export function Navbar() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Desktop & large-screen transparent-over-hero state on Home when at top and not hovered
  const isTransparentDesktop = isHome && !scrolled && !hovered;

  return (
    <header
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`z-50 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isHome
          ? `sticky top-0 lg:fixed lg:inset-x-0 lg:top-0 ${
              isTransparentDesktop
                ? 'bg-white/95 backdrop-blur-sm lg:bg-transparent lg:backdrop-blur-none'
                : 'bg-white/95 backdrop-blur-md lg:bg-white lg:shadow-xs'
            }`
          : 'sticky top-0 bg-white/95 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div
          className={`flex h-[76px] items-center justify-between gap-6 border-b-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isTransparentDesktop
              ? 'border-[#CBD5E1] lg:border-white/90'
              : 'border-[#CBD5E1]'
          }`}
        >
        {/* Left Side: Two-line Brand Identity */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 whitespace-nowrap shrink-0"
        >
          <img
            src={CLUB_LOGO_URL}
            alt="Durgalaxmi STEAM Club"
            className={`h-9 w-9 object-contain shrink-0 rounded-full transition-colors duration-200 ${
              isTransparentDesktop ? 'lg:bg-white/95 lg:p-0.5' : ''
            }`}
          />
          <div className="flex flex-col leading-none">
            <span
              className={`font-[var(--font-display)] text-[15px] font-extrabold uppercase tracking-[0.06em] transition-colors duration-200 ${
                isTransparentDesktop ? 'text-[#142B45] lg:text-white' : 'text-[#142B45]'
              }`}
            >
              DURGALAXMI
            </span>
            <span
              className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.26em] transition-colors duration-200 ${
                isTransparentDesktop ? 'text-[#5F6368] lg:text-white/80' : 'text-[#5F6368]'
              }`}
            >
              STEAM CLUB
            </span>
          </div>
        </Link>

        {/* Center: Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex flex-1 items-center justify-center gap-4 lg:gap-6 xl:gap-8"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  isTransparentDesktop
                    ? isActive
                      ? 'text-[#142B45] lg:text-white'
                      : 'text-[#5F6368] hover:text-[#142B45] lg:text-white/85 lg:hover:text-white'
                    : isActive
                      ? 'text-[#142B45]'
                      : 'text-[#5F6368] hover:text-[#142B45]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full transition-all duration-200 origin-left ${
                      isTransparentDesktop ? 'bg-[#2563EB] lg:bg-white' : 'bg-[#2563EB]'
                    } ${isActive ? 'scale-x-100' : 'scale-x-0'}`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Side: Rounded-Full JOIN US Button (no arrow) + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/contact?subject=Join%20Durgalaxmi%20STEAM%20Club"
            className={`hidden md:inline-flex items-center justify-center rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm whitespace-nowrap shrink-0 ${
              isTransparentDesktop
                ? 'bg-[#142B45] text-white hover:bg-[#2563EB] lg:bg-white lg:text-[#142B45] lg:hover:bg-[#E5B34B] lg:hover:text-[#142B45]'
                : 'bg-[#142B45] text-white hover:bg-[#2563EB]'
            }`}
          >
            Join Us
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
      </div>

      {/* Clean White Mobile Navigation */}
      {mobileOpen && (
        <div className="bg-white md:hidden">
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
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#142B45] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#2563EB]"
            >
              Join Us
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
