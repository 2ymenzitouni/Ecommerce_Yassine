import { useState } from 'react';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/useStore';
import { publicAssetUrl } from '../lib/publicAssetUrl';

const FILTERS = [
  { id: 'all', label: 'الكل' },
  { id: 'clothes', label: 'ملابس' },
  { id: 'bijoux', label: 'مجوهرات' },
];

export default function HomePage() {
  const { products, heroSettings } = useStore();
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredProducts =
    activeFilter === 'all'
      ? products
      : products.filter((p) => p.category === activeFilter);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg md:gap-section">
      {/* Responsive Hero Banner (Mobile: image top, Desktop: 12-col split) */}
      {heroSettings.visible && (
        <section
          id="hero-banner"
          className="relative rounded-lg lg:rounded-xl overflow-hidden border border-outline-variant bg-surface-container-lowest grid grid-cols-1 lg:grid-cols-12 items-center shadow-sm"
        >
          <div className="lg:col-span-6 p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-sm md:gap-gutter-md items-start order-last lg:order-first">
            <span className="inline-flex items-center rounded-full bg-secondary-container text-on-secondary-container px-3 py-0.5 md:py-1 font-label text-label-md">
              {heroSettings.badge}
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              {heroSettings.title}
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant max-w-prose text-pretty">
              {heroSettings.subtitle}
            </p>
            <a
              href="#catalog"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2 md:px-6 md:py-3 font-label transition-colors duration-state-change ease-state-change hover:bg-primary-container"
            >
              <span className="text-label-lg">تصفح المنتجات</span>
            </a>
          </div>

          <div className="lg:col-span-6 h-44 sm:h-64 lg:h-96 w-full order-first lg:order-last">
            <img
              src={publicAssetUrl(heroSettings.image)}
              alt="تشكيلة أزياء ومجوهرات نول قرطاج"
              className="w-full h-full object-cover"
            />
          </div>
        </section>
      )}

      {/* Catalog Section */}
      <section id="catalog" className="flex flex-col gap-gutter-md md:gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-sm md:gap-gutter-md">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface">
            المنتجات الأساسية
          </h2>

          {/* Category Filter Chips */}
          <div
            className="flex flex-wrap items-center gap-gutter-sm"
            role="group"
            aria-label="تصفية حسب الفئة"
          >
            {FILTERS.map((filter) => {
              const selected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`inline-flex items-center justify-center rounded-full px-4 py-1.5 md:px-5 md:py-2 font-label transition-colors duration-state-change ease-state-change cursor-pointer ${
                    selected
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low'
                  }`}
                >
                  <span className="text-label-md">{filter.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Mobile Grid -> 4-Column Desktop Grid */}
        {filteredProducts.length > 0 ? (
          <div
            id="product-grid"
            className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-md lg:gap-gutter-lg items-stretch"
          >
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-lg text-on-surface-variant"
              aria-hidden="true"
            >
              inventory_2
            </span>
            <p className="font-title text-title-md text-on-surface">
              لا توجد منتجات في هذه الفئة حالياً
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="rounded-full bg-primary text-on-primary px-5 py-2 font-label text-label-md hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
            >
              عرض كل المنتجات
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
