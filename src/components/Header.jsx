import { Link, NavLink } from 'react-router-dom';
import { useStore } from '../context/useStore';

export default function Header({ variant = 'default' }) {
  const { cartCount } = useStore();

  if (variant === 'contextual') {
    return (
      <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-3xl mx-auto px-gutter-md md:px-page-margin h-14 md:h-16 flex items-center justify-between gap-gutter-sm md:gap-gutter-md">
          <Link
            to="/yassine-123/dashboard"
            className="inline-flex items-center gap-1.5 md:gap-2 text-on-surface hover:text-primary font-label transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_forward
            </span>
            <span className="text-label-lg md:hidden">لوحة التحكم</span>
            <span className="text-label-lg hidden md:inline">العودة إلى لوحة التحكم</span>
          </Link>
          <Link to="/" className="font-headline text-title-md text-primary-text">
            Yassine Store
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-14 md:h-16 flex items-center justify-between gap-gutter-sm md:gap-gutter-lg">
        <div className="flex items-center gap-gutter-md md:gap-gutter-xl">
          <Link to="/" className="flex items-center gap-1.5 md:gap-2 text-primary-text">
            <span
              className="font-headline text-title-lg md:text-headline-md text-[#FF610C] leading-none"
              aria-hidden="true"
            >
              Y
            </span>
            <span className="font-headline text-title-md md:text-headline-sm text-primary-text">
              Yassine Store
            </span>
          </Link>

          <nav aria-label="التنقل الرئيسي" className="flex items-center gap-gutter-md md:gap-gutter-lg">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `font-label text-label-md md:text-label-lg py-1 transition-colors duration-state-change ${
                  isActive
                    ? 'text-primary-text border-b-2 border-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              المتجر
            </NavLink>
            {/* <NavLink
              to="/yassine-123/dashboard"
              className={({ isActive }) =>
                `font-label text-label-md md:text-label-lg py-1 transition-colors duration-state-change ${
                  isActive
                    ? 'text-primary-text border-b-2 border-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              لوحة التحكم
            </NavLink> */}
          </nav>
        </div>

        <NavLink
          to="/cart"
          aria-label="سلة التسوق"
          className={({ isActive }) =>
            `relative inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full bg-surface-container-lowest text-on-surface border transition-colors duration-state-change ease-state-change hover:bg-surface-container-low ${
              isActive ? 'border-primary' : 'border-outline-variant'
            }`
          }
        >
          <span className="material-symbols-outlined text-title-md md:text-title-lg" aria-hidden="true">
            shopping_bag
          </span>
          <span
            id="cart-count"
            className="absolute -top-1 -left-1 min-w-4 md:min-w-[20px] h-4 md:h-5 px-1 rounded-full bg-primary text-on-primary font-label text-label-md flex items-center justify-center tabular-nums"
          >
            {cartCount}
          </span>
        </NavLink>
      </div>
    </header>
  );
}
