import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AVAILABLE_COLORS } from '../data/initialData';
import { useStore } from '../context/useStore';
import { publicAssetUrl } from '../lib/publicAssetUrl';
import {
  compressImage,
  createImagePath,
  deleteStoredImages,
  uploadImage,
} from '../lib/imageStorage';

const SUB_IMAGE_LABELS = [
  { title: 'صورة فرعية 1', mobileTitle: 'صورة 1', hint: 'تفاصيل أمامية' },
  { title: 'صورة فرعية 2', mobileTitle: 'صورة 2', hint: 'تفاصيل الخامة' },
  { title: 'صورة فرعية 3', mobileTitle: 'صورة 3', hint: 'زاوية جانبية' },
];

export default function ProductFormPage() {
  const { id } = useParams();
  const { products, isLoading } = useStore();
  const existingProduct = id ? products.find((p) => p.id === id) : null;

  if (isLoading) {
    return (
      <main className="flex-1 flex items-center justify-center p-gutter-xl">
        <p role="status" className="font-body text-body-md text-on-surface-variant">
          جاري تحميل بيانات المنتج...
        </p>
      </main>
    );
  }

  if (id && !existingProduct) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center gap-gutter-md p-gutter-xl">
        <p className="font-body text-body-md text-on-surface-variant">
          المنتج المطلوب غير موجود.
        </p>
        <Link
          to="/yassine-123/dashboard"
          className="text-primary-text underline"
        >
          العودة إلى لوحة التحكم
        </Link>
      </main>
    );
  }

  return (
    <ProductEditor
      key={id || 'new-product'}
      existingProduct={existingProduct}
    />
  );
}

function ProductEditor({ existingProduct }) {
  const navigate = useNavigate();
  const { addProduct, updateProduct } = useStore();
  const [newProductId] = useState(() => crypto.randomUUID());

  const isEditing = Boolean(existingProduct);

  const [name, setName] = useState(existingProduct?.name || '');
  const [category, setCategory] = useState(existingProduct?.category || 'clothes');
  const [price, setPrice] = useState(
    existingProduct ? String(existingProduct.price) : ''
  );
  const [discount, setDiscount] = useState(
    existingProduct && existingProduct.discount > 0
      ? String(existingProduct.discount)
      : ''
  );
  const [stock, setStock] = useState(
    existingProduct ? String(existingProduct.stock) : ''
  );
  const [selectedColorNames, setSelectedColorNames] = useState(() =>
    existingProduct?.colors?.length
      ? existingProduct.colors.map((c) => c.name)
      : ['أبيض عاجي', 'رملي']
  );
  const [description, setDescription] = useState(
    existingProduct?.description || ''
  );
  const [mainImage, setMainImage] = useState(existingProduct?.image || '');
  const [mainImageFile, setMainImageFile] = useState(null);
  const [subImages, setSubImages] = useState(() => {
    const existing = existingProduct?.subImages || [];
    return [existing[0] || '', existing[1] || '', existing[2] || ''];
  });
  const [subImageFiles, setSubImageFiles] = useState([null, null, null]);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const toggleColor = (colorName) => {
    setSelectedColorNames((prev) =>
      prev.includes(colorName)
        ? prev.filter((c) => c !== colorName)
        : [...prev, colorName]
    );
  };

  const handleFileRead = async (file, onLoad, onFileReady) => {
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (typeof ev.target?.result === 'string') {
          onLoad(ev.target.result);
          onFileReady(compressed);
          setFormError('');
        }
      };
      reader.onerror = () => setFormError('تعذرت قراءة ملف الصورة.');
      reader.readAsDataURL(compressed);
    } catch (error) {
      setFormError(error.message);
    }
  };

  const handleSubImageChange = (idx, file) => {
    handleFileRead(
      file,
      (dataUrl) => {
        setSubImages((prev) => prev.map((img, i) => (i === idx ? dataUrl : img)));
      },
      (compressed) => {
        setSubImageFiles((prev) =>
          prev.map((item, i) => (i === idx ? compressed : item))
        );
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    setFormError('');

    const numericPrice = Math.max(1, Number(price) || 1);
    const numericDiscount = Math.min(90, Math.max(0, Number(discount) || 0));
    const numericStock = Math.max(0, Number(stock) || 0);
    const defaultImg =
      category === 'bijoux'
        ? '/images/prod_cuff_gold.jpg'
        : '/images/prod_linen_tunic.jpg';
    const productId = existingProduct?.id || newProductId;
    const uploadedImages = [];

    try {
      const resolvedMainImg = mainImageFile
        ? await uploadImage(
            mainImageFile,
            createImagePath(`products/${productId}`, 'main', mainImageFile)
          )
        : mainImage || defaultImg;
      if (mainImageFile) uploadedImages.push(resolvedMainImg);

      const resolvedColors = AVAILABLE_COLORS.filter((c) =>
        selectedColorNames.includes(c.name)
      ).map((c) => ({
        ...c,
        image: resolvedMainImg,
      }));

      const finalColors =
        resolvedColors.length > 0
          ? resolvedColors
          : [{ name: 'أبيض عاجي', hex: '#F8F6F2', image: resolvedMainImg }];

      const resolvedSubImages = [];
      for (let index = 0; index < subImages.length; index += 1) {
        const file = subImageFiles[index];
        if (file) {
          const imageUrl = await uploadImage(
            file,
            createImagePath(`products/${productId}`, `detail-${index + 1}`, file)
          );
          uploadedImages.push(imageUrl);
          resolvedSubImages.push(imageUrl);
        } else if (subImages[index]) {
          resolvedSubImages.push(subImages[index]);
        }
      }
      const finalSubImages =
        resolvedSubImages.length > 0
          ? resolvedSubImages
          : [
              resolvedMainImg,
              '/images/prod_tunic_detail_1.jpg',
              '/images/prod_tunic_detail_2.jpg',
            ];

      const originalPrice =
        numericDiscount > 0
          ? Math.round(numericPrice / (1 - numericDiscount / 100))
          : null;

      const payload = {
        id: productId,
        name: name.trim(),
        category,
        price: numericPrice,
        originalPrice,
        discount: numericDiscount,
        stock: numericStock,
        description:
          description.trim() ||
          'منتج تونسي أصيل مصنوع بعناية من خامات طبيعية عالية الجودة.',
        image: resolvedMainImg,
        subImages: finalSubImages,
        colors: finalColors,
        sizes: category === 'bijoux' ? ['مقاس موحد'] : ['S', 'M', 'L', 'XL'],
      };

      if (isEditing && existingProduct) {
        await updateProduct(existingProduct.id, payload);
      } else {
        await addProduct(payload);
      }

      navigate('/yassine-123/dashboard');
    } catch (error) {
      setFormError(error.message);
      try {
        await deleteStoredImages(uploadedImages);
      } catch (cleanupError) {
        setFormError(
          `${error.message} تعذر تنظيف الصور المرفوعة: ${cleanupError.message}`
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-md md:gap-gutter-lg">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
          {isEditing ? 'تعديل المنتج' : 'إضافة منتج جديد'}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          <span className="md:hidden">أدخل البيانات الأساسية للمنتج.</span>
          <span className="hidden md:inline">
            أدخل البيانات الأساسية للمنتج ليظهر مباشرة في المتجر.
          </span>
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-md md:p-gutter-xl shadow-sm flex flex-col gap-gutter-md md:gap-gutter-lg"
      >
        {/* Product Name */}
        <label className="flex flex-col gap-1.5 w-full">
          <span className="font-label text-label-md text-on-surface">
            اسم المنتج
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: تونيك كتان مطرز"
            className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </label>

        {/* Category */}
        <label className="flex flex-col gap-1.5 w-full">
          <span className="font-label text-label-md text-on-surface">الفئة</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="clothes">ملابس</option>
            <option value="bijoux">مجوهرات</option>
          </select>
        </label>

        {/* Price, Discount & Stock */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <label className="flex flex-col gap-1.5 w-full">
            <span className="font-label text-label-md text-on-surface">
              السعر (د.ت)
            </span>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="180"
              className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant tabular-nums focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5 w-full">
            <span className="font-label text-label-md text-on-surface">
              الخصم (%)
            </span>
            <input
              type="number"
              min="0"
              max="90"
              step="1"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              placeholder="20"
              className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant tabular-nums focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5 w-full">
            <span className="font-label text-label-md text-on-surface">
              الكمية في المخزون
            </span>
            <input
              type="number"
              min="0"
              step="1"
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="10"
              className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant tabular-nums focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
        </div>

        {/* Product Colors */}
        <div className="flex flex-col gap-1.5 md:gap-2">
          <span className="font-label text-label-md text-on-surface">
            ألوان المنتج المتوفرة
          </span>
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="اختر ألوان المنتج"
          >
            {AVAILABLE_COLORS.map((color) => {
              const active = selectedColorNames.includes(color.name);
              return (
                <button
                  key={color.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleColor(color.name)}
                  className={`inline-flex items-center gap-1.5 md:gap-2 rounded-full px-3 md:px-4 py-1.5 font-label text-label-md text-on-surface transition-colors duration-state-change cursor-pointer ${
                    active
                      ? 'border-2 border-primary bg-surface-container-low'
                      : 'border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 md:w-4 md:h-4 rounded-full border border-outline-variant"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Short Description */}
        <label className="flex flex-col gap-1.5 w-full">
          <span className="font-label text-label-md text-on-surface">
            وصف قصير
          </span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="وصف موجز للخامة، المقاسات أو التفاصيل الحرفية..."
            className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </label>

        {/* Main Image Upload */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            صورة المنتج الرئيسية
          </span>
          <label className="border-2 border-dashed border-outline-variant rounded-lg bg-surface-container-low p-gutter-lg md:p-gutter-xl flex flex-col items-center justify-center gap-1.5 md:gap-2 cursor-pointer hover:bg-surface-container transition-colors duration-state-change">
            {mainImage ? (
              <img
                src={publicAssetUrl(mainImage)}
                alt="معاينة الصورة الرئيسية"
                className="w-28 h-24 rounded-md object-cover border border-outline-variant mb-1"
              />
            ) : (
              <span
                className="material-symbols-outlined text-headline-sm md:text-headline-md text-primary-text"
                aria-hidden="true"
              >
                add_photo_alternate
              </span>
            )}
            <span className="font-label text-label-md md:text-label-lg text-on-surface">
              {mainImage ? 'اضغط لتغيير الصورة' : 'اضغط لرفع صورة المنتج'}
            </span>
            <span className="hidden md:inline font-body text-body-sm text-on-surface-variant">
              PNG أو JPG حتى 5 ميغابايت
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                handleFileRead(e.target.files?.[0], setMainImage, setMainImageFile)
              }
              className="sr-only"
            />
          </label>
        </div>

        {/* Sub Product Images (3) */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            الصور الفرعية للمنتج (3 صور)
          </span>
          <div className="grid grid-cols-3 gap-gutter-sm md:gap-gutter-md">
            {SUB_IMAGE_LABELS.map((slot, idx) => (
              <label
                key={slot.title}
                className="border-2 border-dashed border-outline-variant rounded-lg bg-surface-container-low p-gutter-sm md:p-gutter-md flex flex-col items-center justify-center gap-1 md:gap-1.5 cursor-pointer hover:bg-surface-container transition-colors duration-state-change text-center"
              >
                {subImages[idx] ? (
                  <img
                    src={publicAssetUrl(subImages[idx])}
                    alt={slot.title}
                    className="w-12 h-12 rounded-md object-cover border border-outline-variant"
                  />
                ) : (
                  <span
                    className="material-symbols-outlined text-title-lg md:text-headline-sm text-primary-text"
                    aria-hidden="true"
                  >
                    add_photo_alternate
                  </span>
                )}
                <span className="font-label text-label-md text-on-surface md:hidden">
                  {slot.mobileTitle}
                </span>
                <span className="font-label text-label-md text-on-surface hidden md:inline">
                  {slot.title}
                </span>
                <span className="hidden md:inline font-body text-body-sm text-on-surface-variant">
                  {slot.hint}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleSubImageChange(idx, e.target.files?.[0])}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        {formError && (
          <p role="alert" className="rounded-md bg-error-container text-on-error-container p-3 font-body text-body-sm">
            {formError}
          </p>
        )}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-gutter-sm pt-gutter-sm md:pt-gutter-md border-t border-outline-variant">
          <Link
            to="/yassine-123/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant px-6 py-2.5 font-label text-label-lg hover:bg-surface-container-low transition-colors duration-state-change"
          >
            إلغاء
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary-container transition-colors duration-state-change cursor-pointer disabled:opacity-60 disabled:cursor-wait"
          >
            {isSaving ? 'جارٍ الحفظ...' : 'حفظ المنتج'}
          </button>
        </div>
      </form>
    </main>
  );
}
