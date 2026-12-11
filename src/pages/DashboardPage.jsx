import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_LABELS } from '../data/initialData';
import { useStore } from '../context/useStore';
import { publicAssetUrl } from '../lib/publicAssetUrl';
import {
  compressImage,
  createImagePath,
  deleteStoredImages,
  uploadImage,
} from '../lib/imageStorage';

function formatStockLabel(stock) {
  if (stock === 1) return 'قطعة واحدة';
  if (stock === 2) return 'قطعتان';
  if (stock >= 3 && stock <= 10) return `${stock} قطع`;
  return `${stock} قطعة`;
}

export default function DashboardPage() {
  const {
    products,
    heroSettings,
    updateHeroSettings,
    deleteProduct,
    isLoading,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [heroDraft, setHeroDraft] = useState(null);
  const heroTitle = heroDraft?.title ?? heroSettings.title;
  const heroSubtitle = heroDraft?.subtitle ?? heroSettings.subtitle;
  const heroImage = heroDraft?.image ?? heroSettings.image;
  const [heroImageFile, setHeroImageFile] = useState(null);
  const [heroSaved, setHeroSaved] = useState(false);
  const [heroError, setHeroError] = useState('');
  const [isSavingHero, setIsSavingHero] = useState(false);
  const [productActionError, setProductActionError] = useState('');
  const [deletingProductId, setDeletingProductId] = useState('');

  const clothesCount = products.filter((p) => p.category === 'clothes').length;
  const bijouxCount = products.filter((p) => p.category === 'bijoux').length;

  const trimmedQuery = searchQuery.trim();
  const filteredProducts = trimmedQuery
    ? products.filter((p) => p.name.includes(trimmedQuery))
    : products;

  const handleHeroImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (typeof ev.target?.result === 'string') {
          setHeroDraft((prev) => ({
            ...(prev || heroSettings),
            image: ev.target.result,
          }));
          setHeroImageFile(compressed);
          setHeroSaved(false);
          setHeroError('');
        }
      };
      reader.onerror = () => setHeroError('تعذرت قراءة ملف صورة البانر.');
      reader.readAsDataURL(compressed);
    } catch (error) {
      setHeroError(error.message);
    }
  };

  const handleHeroSubmit = async (e) => {
    e.preventDefault();
    if (isSavingHero) return;
    setIsSavingHero(true);
    setHeroError('');
    let uploadedImage = '';

    try {
      const image = heroImageFile
        ? await uploadImage(
            heroImageFile,
            createImagePath('hero', 'banner', heroImageFile)
          )
        : heroImage;
      uploadedImage = heroImageFile ? image : '';

      await updateHeroSettings({
        title: heroTitle.trim() || heroSettings.title,
        subtitle: heroSubtitle.trim() || heroSettings.subtitle,
        image,
      });
      setHeroDraft(null);
      setHeroImageFile(null);
      setHeroSaved(true);
      window.setTimeout(() => setHeroSaved(false), 3000);
    } catch (error) {
      setHeroError(error.message);
      if (uploadedImage) {
        try {
          await deleteStoredImages([uploadedImage]);
        } catch (cleanupError) {
          setHeroError(
            `${error.message} تعذر تنظيف الصورة المرفوعة: ${cleanupError.message}`
          );
        }
      }
    } finally {
      setIsSavingHero(false);
    }
  };

  const handleHeroVisibilityChange = async (visible) => {
    setHeroError('');
    try {
      await updateHeroSettings({ visible });
    } catch (error) {
      setHeroError(error.message);
    }
  };

  const handleDeleteProduct = async (productId) => {
    setDeletingProductId(productId);
    setProductActionError('');
    try {
      await deleteProduct(productId);
    } catch (error) {
      setProductActionError(error.message);
    } finally {
      setDeletingProductId('');
    }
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
              disabled={isLoading}
              onChange={(e) => handleHeroVisibilityChange(e.target.checked)}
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
                src={publicAssetUrl(heroImage)}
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
                disabled={isLoading}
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
                disabled={isLoading}
                onChange={(e) => {
                  setHeroDraft((prev) => ({
                    ...(prev || heroSettings),
                    title: e.target.value,
                  }));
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
                disabled={isLoading}
                onChange={(e) => {
                  setHeroDraft((prev) => ({
                    ...(prev || heroSettings),
                    subtitle: e.target.value,
                  }));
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
                disabled={isLoading || isSavingHero}
                className="w-full md:w-auto inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2 font-label transition-colors duration-state-change ease-state-change hover:bg-primary-container cursor-pointer disabled:opacity-60 disabled:cursor-wait"
              >
                <span className="text-label-md">
                  {isSavingHero ? 'جارٍ الحفظ...' : 'حفظ إعدادات البانر'}
                </span>
              </button>
            </div>
          </div>
        </form>
        {heroError && (
          <p role="alert" className="rounded-md bg-error-container text-on-error-container p-3 font-body text-body-sm">
            {heroError}
          </p>
        )}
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
        {productActionError && (
          <p role="alert" className="rounded-md bg-error-container text-on-error-container p-3 font-body text-body-sm">
            {productActionError}
          </p>
        )}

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
                      src={publicAssetUrl(product.image)}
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
                      onClick={() => handleDeleteProduct(product.id)}
                      disabled={deletingProductId === product.id}
                      className="flex-1 inline-flex items-center justify-center rounded-full bg-error-container text-on-error-container py-1.5 font-label text-label-md hover:bg-error hover:text-on-error transition-colors duration-state-change cursor-pointer"
                    >
                      {deletingProductId === product.id ? 'جارٍ الحذف...' : 'حذف'}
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
                              src={publicAssetUrl(product.image)}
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
                              onClick={() => handleDeleteProduct(product.id)}
                              disabled={deletingProductId === product.id}
                              className="inline-flex items-center gap-1 rounded-full bg-error-container text-on-error-container px-3 py-1.5 hover:bg-error hover:text-on-error font-label text-label-md transition-colors duration-state-change cursor-pointer"
                            >
                              {deletingProductId === product.id ? 'جارٍ الحذف...' : 'حذف'}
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
