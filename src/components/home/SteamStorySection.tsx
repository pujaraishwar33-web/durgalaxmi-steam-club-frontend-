import { useState } from 'react';
import { STEAM_PILLARS } from '../../data/siteContent';

export function SteamStorySection() {
  const [selected, setSelected] = useState(0);
  const current = STEAM_PILLARS[selected];

  return (
    <section id="steam-story" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B45] leading-[1.08]">
            Five disciplines. One creative mindset.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#5F6368]">
            Hands-on exploration connecting scientific inquiry with engineering and design.
          </p>
        </div>

        {/* Minimal Discipline Tabs */}
        <div
          role="tablist"
          aria-label="STEAM Disciplines"
          className="mt-10 flex flex-wrap gap-2 border-b border-[#EEEEEE] pb-4"
        >
          {STEAM_PILLARS.map((pillar, idx) => {
            const active = idx === selected;
            return (
              <button
                key={pillar.title}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(idx)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#142B45] text-white'
                    : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#142B45]'
                }`}
              >
                {pillar.title}
              </button>
            );
          })}
        </div>

        {/* Visual Storytelling Frame */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8 overflow-hidden rounded-lg border border-[#E8EAED] bg-[#F8F9FA]">
            <img
              key={current.image}
              src={current.image}
              alt={current.alt}
              loading="lazy"
              className="aspect-[16/9] w-full object-cover animate-ken-burns"
            />
          </div>

          <div className="lg:col-span-4 lg:pl-4">
            <span
              className="font-[var(--font-display)] text-5xl font-extrabold"
              style={{ color: current.accent }}
            >
              {current.letter}
            </span>
            <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-[#142B45]">
              {current.title}
            </h3>
            <p className="mt-3 text-base text-[#5F6368] leading-relaxed">
              {current.line}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
