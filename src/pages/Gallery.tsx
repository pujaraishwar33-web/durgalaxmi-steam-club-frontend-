import { useCallback, useEffect, useMemo, useState } from 'react';
import { MediaFrame } from '../components/common/MediaFrame';
import {
  EmptyStateCard,
  ErrorBanner,
  GalleryGridSkeleton,
} from '../components/common/StateFeedback';
import { LightboxModal, type LightboxSlide } from '../components/gallery/LightboxModal';
import { resolveMediaUrl } from '../services/api';
import { getGalleryItems } from '../services/gallery';
import type { GalleryItem } from '../types/api';

export default function Gallery() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getGalleryItems();
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load photographs from the gallery.'
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGallery();
  }, [loadGallery]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(items.map((item) => item.category?.trim()).filter(Boolean))
    );
    return ['All', ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return items;
    return items.filter(
      (item) => item.category?.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [items, selectedCategory]);

  const lightboxSlides: LightboxSlide[] = useMemo(
    () =>
      filteredItems
        .map((item) => {
          const src = resolveMediaUrl(item.image);
          if (!src) return null;
          return {
            id: item.id,
            src,
            title: item.title,
            description: item.description,
            category: item.category,
            date: item.uploaded_at,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [filteredItems]
  );

  return (
    <div className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B45]">
            Gallery
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#5F6368]">
            Moments from club workshops, science fairs, and student creations.
          </p>
        </div>

        {!loading && !error && categories.length > 1 && (
          <div
            role="group"
            aria-label="Filter gallery"
            className="mt-8 flex flex-wrap items-center gap-2 border-y border-[#EEEEEE] py-4"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#142B45] text-white'
                    : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#142B45]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="mt-10">
          {loading ? (
            <GalleryGridSkeleton count={6} />
          ) : error ? (
            <ErrorBanner message={error} onRetry={loadGallery} />
          ) : filteredItems.length === 0 ? (
            <EmptyStateCard
              title="No photographs available"
              description="Gallery photographs from the Django backend will appear here."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => {
                const src = resolveMediaUrl(item.image);
                const slideIdx = lightboxSlides.findIndex((s) => s.id === item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (slideIdx >= 0) setLightboxIndex(slideIdx);
                    }}
                    disabled={slideIdx < 0}
                    className="group overflow-hidden rounded-lg border border-[#E8EAED] bg-white text-left cursor-pointer disabled:cursor-default"
                  >
                    <MediaFrame
                      src={src}
                      alt={item.title}
                      aspectClassName="aspect-[4/3]"
                      className="border-0"
                      imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="p-4">
                      <p className="text-sm font-semibold text-[#142B45] truncate">
                        {item.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <LightboxModal
        slides={lightboxSlides}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
