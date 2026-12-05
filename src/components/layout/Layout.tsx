import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { resolveStaticRouteTitle } from '../../hooks/useDocumentTitle';
import { BackToTop } from '../common/BackToTop';
import { Navbar } from '../navigation/Navbar';
import { Footer } from './Footer';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const title = resolveStaticRouteTitle(pathname);
    if (title) {
      document.title = title;
    }
  }, [pathname]);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        window.setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth' });
        }, 60);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#142B45]">
      <Navbar />
      <main key={pathname} className="flex-1 animate-page-enter">
        {children}
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
