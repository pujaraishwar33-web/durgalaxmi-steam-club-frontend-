import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 480);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#142B45]/15 bg-white text-[#142B45] shadow-md transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer"
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
