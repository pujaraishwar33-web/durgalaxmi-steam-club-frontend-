import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { ABOUT_CONTENT, STEAM_PILLARS } from '../../data/siteContent';

export function SteamStorySection() {
  const [selected, setSelected] = useState(0);
  const current = STEAM_PILLARS[selected];

  const goPrev = () =>
    setSelected((prev) => (prev - 1 + STEAM_PILLARS.length) % STEAM_PILLARS.length);
  const goNext = () => setSelected((prev) => (prev + 1) % STEAM_PILLARS.length);

  return (
    <section id="steam-story" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Editorial STEAM Vision Header */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end border-b border-[#EEEEEE] pb-10">
          <div className="lg:col-span-7">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B45] leading-[1.08]">
              Five disciplines. One shared vision.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="font-[var(--font-serif)] text-lg sm:text-xl text-[#142B45] leading-relaxed">
              {ABOUT_CONTENT.vision}
            </p>
          </div>
        </div>

        {/* Clean Hairline Discipline Rail */}
        <div
          role="tablist"
          aria-label="STEAM Disciplines"
          className="no-scrollbar mt-6 flex items-center gap-6 sm:gap-8 overflow-x-auto border-b border-[#EEEEEE]"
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
                className={`relative pb-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-[#142B45]' : 'text-[#5F6368] hover:text-[#142B45]'
                }`}
              >
                <span>{pillar.title}</span>
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: pillar.accent }}
                  className={`absolute inset-x-0 bottom-0 h-[2px] transition-transform duration-200 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Balanced 2-Column Visual Vision Showcase */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[#E8EAED] bg-[#F8F9FA]">
            <img
              key={current.image}
              src={current.image}
              alt={current.alt}
              loading="lazy"
              className="aspect-[16/10] lg:h-full w-full object-cover animate-ken-burns"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#E8EAED] bg-[#FAFBFD] p-8 sm:p-10">
            <div key={current.letter} className="animate-page-enter">
              <div className="flex items-baseline justify-between">
                <span
                  className="font-[var(--font-display)] text-5xl sm:text-6xl font-extrabold leading-none"
                  style={{ color: current.accent }}
                >
                  {current.letter}
                </span>
                <span className="font-[var(--font-mono)] text-xs font-medium text-[#5F6368] tabular-nums">
                  0{selected + 1} / 0{STEAM_PILLARS.length}
                </span>
              </div>

              <h3 className="mt-6 text-2xl sm:text-3xl font-bold tracking-tight text-[#142B45]">
                {current.title}
              </h3>

              <p className="mt-4 text-base sm:text-[17px] text-[#5F6368] leading-relaxed">
                {current.line}
              </p>
            </div>

            <div className="mt-10 flex items-center justify-between border-t border-[#EEEEEE] pt-5">
              <div className="flex items-center gap-2" aria-hidden="true">
                {STEAM_PILLARS.map((pillar, idx) => (
                  <button
                    key={pillar.letter}
                    type="button"
                    tabIndex={-1}
                    onClick={() => setSelected(idx)}
                    style={{
                      backgroundColor: idx === selected ? pillar.accent : '#E2E8F0',
                    }}
                    className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                      idx === selected ? 'w-6' : 'w-2'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous STEAM discipline"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#142B45] transition-colors hover:border-[#142B45] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next STEAM discipline"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#142B45] transition-colors hover:border-[#142B45] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
