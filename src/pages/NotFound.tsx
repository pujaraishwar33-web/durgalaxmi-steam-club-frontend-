import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="mx-auto max-w-[1280px] px-4 pt-12 pb-20 sm:px-6 sm:pt-16 lg:px-8 text-center">
      <p className="font-[var(--font-mono)] text-xs font-semibold text-[#2563EB]">404</p>
      <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#142B45]">
        Page not found
      </h1>
      <p className="mx-auto mt-3 max-w-md text-base text-[#667085]">
        The requested page could not be located on the Durgalaxmi STEAM Club portal.
      </p>
      <div className="mt-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-[#142B45] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return to Home
        </Link>
      </div>
    </section>
  );
}
