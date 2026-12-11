export default function Footer() {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-lowest py-gutter-md md:py-gutter-lg px-gutter-md md:px-0">
      <div className="max-w-7xl mx-auto md:px-page-margin flex flex-wrap items-center justify-center md:justify-between gap-gutter-md">
        <p className="font-body text-body-sm text-on-surface-variant text-center md:text-right">
          <span className="md:hidden">© 2026 نول قرطاج — تونس (د.ت)</span>
          <span className="hidden md:inline">
            © 2026 نول قرطاج — تونس. جميع الأسعار بالدينار التونسي (د.ت).
          </span>
        </p>
      </div>
    </footer>
  );
}

