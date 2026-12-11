import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_LABELS } from '../data/initialData';
import { useStore } from '../context/useStore';
import { publicAssetUrl } from '../lib/publicAssetUrl';

export default function ProductCard({ product }) {
  const { addToCart } = useStore();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 900);
  };

  const categoryLabel = CATEGORY_LABELS[product.category] || product.category;

  return (
    <article className="bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden flex flex-col justify-between h-full shadow-sm transition-transform duration-state-change ease-state-change hover:-translate-y-0.5">
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-[4/3] w-full bg-surface-container-low overflow-hidden block group"
      >
        <img
          src={publicAssetUrl(product.image)}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-state-change ease-state-change group-hover:scale-[1.02]"
        />
        {product.discount > 0 && (
          <span className="absolute top-2 right-2 md:top-3 md:right-3 inline-flex items-center rounded-full bg-surface-container-lowest text-primary-text border border-outline-variant px-2 py-0.5 md:px-2.5 font-label text-label-md tabular-nums">
            خصم {product.discount}%
          </span>
        )}
      </Link>

      <div className="p-gutter-sm md:p-gutter-md flex flex-col gap-2 md:gap-3 flex-1 justify-between">
        <div className="flex flex-col gap-0.5 md:gap-1">
          <div className="flex items-center justify-between gap-1 md:gap-2">
            <span className="font-label text-label-md text-secondary">{categoryLabel}</span>
            <span
              className="inline-flex items-center gap-0.5 font-label text-label-md text-on-surface tabular-nums"
              aria-label={`التقييم ${product.rating}`}
            >
              <span
                className="material-symbols-outlined material-symbols-filled text-body-sm md:text-body-md text-primary-text"
                aria-hidden="true"
              >
                star
              </span>
              {product.rating}
            </span>
          </div>

          <Link to={`/product/${product.id}`} className="hover:text-primary-text transition-colors duration-state-change">
            <h3 className="font-title text-title-md text-on-surface line-clamp-1">
              {product.name}
            </h3>
          </Link>

          <div className="flex items-baseline gap-1.5 md:gap-2">
            <p className="font-title text-title-md md:text-title-lg text-primary-text tabular-nums">
              {product.price} د.ت
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className="font-body text-body-sm text-on-surface-variant line-through tabular-nums">
                {product.originalPrice} د.ت
              </p>
            )}
          </div>
        </div>

        <footer>
          <button
            type="button"
            onClick={handleAdd}
            disabled={product.stock === 0}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-3 py-2 md:px-4 md:py-2.5 font-label transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              added
                ? 'bg-secondary text-on-secondary'
                : 'bg-primary text-on-primary hover:bg-primary-container'
            }`}
          >
            <span className="text-label-md md:text-label-lg">
              {product.stock === 0 ? 'نفذت الكمية' : added ? 'تمت الإضافة' : (
                <>
                  <span className="sm:hidden">أضف للسلة</span>
                  <span className="hidden sm:inline">أضف إلى السلة</span>
                </>
              )}
            </span>
          </button>
        </footer>
      </div>
    </article>
  );
}
