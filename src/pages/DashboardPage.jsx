import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_LABELS } from '../data/initialData';
import { useStore } from '../context/useStore';

function formatStockLabel(stock) {
  if (stock === 1) return 'قطعة واحدة';
  if (stock === 2) return 'قطعتان';
  if (stock >= 3 && stock <= 10) return `${stock} قطع`;
  return `${stock} قطعة`;
}

export default function DashboardPage() {
  const { products, heroSettings, updateHeroSettings, deleteProduct } =
    useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [heroTitle, setHeroTitle] = useState(heroSettings.title);
  const [heroSubtitle, setHeroSubtitle] = useState(heroSettings.subtitle);
  const [heroImage, setHeroImage] = useState(heroSettings.image);
  const [heroSaved, setHeroSaved] = useState(false);

  const clothesCount = products.filter((p) => p.category === 'clothes').length;
  const bijouxCount = products.filter((p) => p.category === 'bijoux').length;

  const trimmedQuery = searchQuery.trim();
  const filteredProducts = trimmedQuery
    ? products.filter((p) => p.name.includes(trimmedQuery))
    : products;

  const handleHeroImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setHeroImage(ev.target.result);
        setHeroSaved(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    updateHeroSettings({
      title: heroTitle.trim() || heroSettings.title,
      subtitle: heroSubtitle.trim() || heroSettings.subtitle,
      image: heroImage,
    });
    setHeroSaved(true);
    window.setTimeout(() => setHeroSaved(false), 3000);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
      {/* Page Title + Primary Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm md:gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            إدارة المنتجات
          </h1>
          <p className="hidden md:block font-body text-body-md text-on-surface-variant">
            إضافة المنتجات الجديدة، تعديل الأسعار والمخزون، أو حذف العناصر.
          </p>
        </div>

        <Link
          to="/yassine-123/dashboard/add"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 md:px-6 font-label transition-colors duration-state-change ease-state-change hover:bg-primary-container"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span className="text-label-lg">إضافة منتج جديد</span>
        </Link>
      </div>

      {/* Home Hero Settings */}
      <section
        aria-label="إعدادات الصفحة الرئيسية"
        className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-sm md:gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-sm md:gap-gutter-md pb-gutter-sm md:pb-gutter-md border-b border-outline-variant">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-title-md text-on-surface">
              <span className="md:hidden">البانر الرئيسي</span>
              <span className="hidden md:inline">البانر الرئيسي في الصفحة الرئيسية</span>
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              <span className="md:hidden">إظهار أو تعديل صورة ونص البانر</span>
              <span className="hidden md:inline">
                إظهار أو إخفاء قسم الترحيب وتعديل صورته ونصه في أعلى المتجر.
              </span>
            </p>
          </div>

          <label className="inline-flex items-center gap-2 md:gap-3 cursor-pointer shrink-0">
            <span
              className={`font-label text-label-md ${
                heroSettings.visible ? 'text-secondary' : 'text-on-surface-variant'
              }`}
            >
              {heroSettings.visible ? 'مفعّل' : 'معطّل'}
            </span>
            <input
              type="checkbox"
              checked={heroSettings.visible}
              onChange={(e) => updateHeroSettings({ visible: e.target.checked })}
              className="w-5 h-5 rounded accent-primary border-outline-variant focus:ring-primary cursor-pointer"
            />
          </label>
        </div>

        <form
          onSubmit={handleHeroSubmit}
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm md:gap-gutter-md items-start"
        >
          {/* Hero Image Upload */}
          <div className="flex flex-col gap-1 md:gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              صورة البانر الرئيسي
            </span>
            <label className="border-2 border-dashed border-outline-variant rounded-lg bg-surface-container-low p-gutter-sm md:p-gutter-md flex items-center gap-3 cursor-pointer hover:bg-surface-container transition-colors duration-state-change">
              <img
                src={heroImage}
                alt="معاينة البانر"
                className="w-14 h-10 md:w-16 md:h-12 rounded-md object-cover border border-outline-variant shrink-0"
              />
              <div className="flex flex-col gap-0.5">
                <span className="inline-flex items-center gap-1 font-label text-label-md text-primary-text">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    upload
                  </span>
                  <span>رفع صورة جديدة</span>
                </span>
                <span className="hidden md:inline font-body text-body-sm text-on-surface-variant">
                  PNG أو JPG
                </span>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleHeroImageChange}
                className="sr-only"
              />
            </label>
          </div>

          {/* Hero Text Inputs */}
          <div className="md:col-span-2 flex flex-col gap-gutter-sm">
            <label className="flex flex-col gap-1 md:gap-1.5 w-full">
              <span className="font-label text-label-md text-on-surface">
                عنوان البانر
              </span>
              <input
                type="text"
                value={heroTitle}
                onChange={(e) => {
                  setHeroTitle(e.target.value);
                  setHeroSaved(false);
                }}
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 md:px-4 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1 md:gap-1.5 w-full">
              <span className="font-label text-label-md text-on-surface">
                النص الفرعي للبانر
              </span>
              <input
                type="text"
                value={heroSubtitle}
                onChange={(e) => {
                  setHeroSubtitle(e.target.value);
                  setHeroSaved(false);
                }}
                className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 md:px-4 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <div className="flex flex-col md:flex-row md:items-center md:justify-end gap-2 md:gap-3 pt-1">
              {heroSaved && (
                <span className="font-body text-body-sm text-secondary text-center md:text-right">
                  تم حفظ إعدادات البانر
                </span>
              )}
              <button
                type="submit"
                className="w-full md:w-auto inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2 font-label transition-colors duration-state-change ease-state-change hover:bg-primary-container cursor-pointer"
              >
                <span className="text-label-md">حفظ إعدادات البانر</span>
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Summary Metric Cards */}
      <section aria-label="ملخص المخزون" className="grid grid-cols-3 gap-gutter-sm md:gap-gutter-md">
        <article className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-sm md:p-gutter-lg shadow-sm flex flex-col gap-1 md:gap-2">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-body text-body-sm md:text-body-md text-on-surface-variant">
              <span className="md:hidden">الكل</span>
              <span className="hidden md:inline">إجمالي المنتجات</span>
            </h2>
            <span
              className="hidden md:inline-block material-symbols-outlined text-primary-text text-title-lg"
              aria-hidden="true"
            >
              inventory_2
            </span>
          </header>
          <p className="font-headline text-headline-sm md:text-headline-md text-on-surface tabular-nums">
            {products.length}
          </p>
        </article>

        <article className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-sm md:p-gutter-lg shadow-sm flex flex-col gap-1 md:gap-2">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-body text-body-sm md:text-body-md text-on-surface-variant">
              <span className="md:hidden">ملابس</span>
              <span className="hidden md:inline">قسم الملابس</span>
            </h2>
            <span
              className="hidden md:inline-block material-symbols-outlined text-secondary text-title-lg"
              aria-hidden="true"
            >
              checkroom
            </span>
          </header>
          <p className="font-headline text-headline-sm md:text-headline-md text-on-surface tabular-nums">
            {clothesCount}
          </p>
        </article>

        <article className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-sm md:p-gutter-lg shadow-sm flex flex-col gap-1 md:gap-2">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-body text-body-sm md:text-body-md text-on-surface-variant">
              <span className="md:hidden">مجوهرات</span>
              <span className="hidden md:inline">قسم المجوهرات</span>
            </h2>
            <span
              className="hidden md:inline-block material-symbols-outlined text-secondary text-title-lg"
              aria-hidden="true"
            >
              diamond
            </span>
          </header>
          <p className="font-headline text-headline-sm md:text-headline-md text-on-surface tabular-nums">
            {bijouxCount}
          </p>
        </article>
      </section>

      {/* Search + Product List (Cards on mobile, Table on desktop) */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <label className="flex flex-col gap-1 w-full md:max-w-sm">
            <span className="sr-only">البحث عن منتج</span>
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined text-on-surface-variant absolute right-3.5 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم المنتج..."
                className="w-full rounded-full border border-outline-variant bg-surface-container-lowest pr-10 pl-4 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </label>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-lg text-on-surface-variant"
              aria-hidden="true"
            >
              inventory_2
            </span>
            <p className="font-title text-title-md text-on-surface">
              لا توجد نتائج مطابقة
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards (matches DashboardMobile) */}
            <div className="flex flex-col gap-gutter-sm md:hidden">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-md flex flex-col gap-3 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-14 h-14 rounded-md object-cover border border-outline-variant shrink-0"
                    />
                    <div className="flex-1 flex flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-title text-title-md text-on-surface">
                          {product.name}
                        </h3>
                        <span className="inline-flex items-center rounded-full bg-secondary-container text-on-secondary-container px-2.5 py-0.5 font-label text-label-md shrink-0">
                          {CATEGORY_LABELS[product.category] || product.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-body text-body-md text-primary-text tabular-nums">
                          {product.price} د.ت
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          المخزون: {product.stock}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-outline-variant">
                    <Link
                      to={`/yassine-123/dashboard/edit/${product.id}`}
                      className="flex-1 inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest py-1.5 text-on-surface font-label text-label-md hover:bg-surface-container-low transition-colors duration-state-change"
                    >
                      تعديل
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteProduct(product.id)}
                      className="flex-1 inline-flex items-center justify-center rounded-full bg-error-container text-on-error-container py-1.5 font-label text-label-md hover:bg-error hover:text-on-error transition-colors duration-state-change cursor-pointer"
                    >
                      حذف
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop Table (matches DashboardDesktop) */}
            <div className="hidden md:block bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead className="bg-surface-container-low border-b border-outline-variant">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                        المنتج
                      </th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                        الفئة
                      </th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                        السعر
                      </th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                        المخزون
                      </th>
                      <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                        إجراءات
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {filteredProducts.map((product) => (
                      <tr
                        key={product.id}
                        className="hover:bg-surface-container-low transition-colors duration-state-change"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-11 h-11 rounded-md object-cover border border-outline-variant shrink-0"
                            />
                            <span className="font-title text-title-md text-on-surface">
                              {product.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-full bg-secondary-container text-on-secondary-container px-3 py-1 font-label text-label-md">
                            {CATEGORY_LABELS[product.category] || product.category}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-body text-body-md text-on-surface tabular-nums">
                            {product.price} د.ت
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                            {formatStockLabel(product.stock)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Link
                              to={`/yassine-123/dashboard/edit/${product.id}`}
                              className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-on-surface hover:bg-surface-container-low font-label text-label-md transition-colors duration-state-change"
                            >
                              تعديل
                            </Link>
                            <button
                              type="button"
                              onClick={() => deleteProduct(product.id)}
                              className="inline-flex items-center gap-1 rounded-full bg-error-container text-on-error-container px-3 py-1.5 hover:bg-error hover:text-on-error font-label text-label-md transition-colors duration-state-change cursor-pointer"
                            >
                              حذف
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
