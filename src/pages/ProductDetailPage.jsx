import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATEGORY_LABELS } from '../data/initialData';
import { useStore } from '../context/useStore';
import { publicAssetUrl } from '../lib/publicAssetUrl';

const TOPIC = 'aymen-my-private-topic-93827';

function RatingStars({ rating }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.4;
  const stars = [];

  for (let i = 0; i < 5; i += 1) {
    if (i < fullStars) {
      stars.push(
        <span
          key={i}
          className="material-symbols-outlined material-symbols-filled text-title-md"
          aria-hidden="true"
        >
          star
        </span>
      );
    } else if (i === fullStars && hasHalf) {
      stars.push(
        <span
          key={i}
          className="material-symbols-outlined material-symbols-filled text-title-md"
          aria-hidden="true"
        >
          star_half
        </span>
      );
    } else {
      stars.push(
        <span
          key={i}
          className="material-symbols-outlined text-title-md text-outline"
          aria-hidden="true"
        >
          star
        </span>
      );
    }
  }
  return <div className="flex items-center gap-0.5 text-primary-text">{stars}</div>;
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const { products, addToCart, submitOrder } = useStore();
  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <main className="flex-1 max-w-5xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col items-center justify-center gap-gutter-md text-center">
        <span
          className="material-symbols-outlined text-display-lg text-on-surface-variant"
          aria-hidden="true"
        >
          search_off
        </span>
        <h1 className="font-headline text-headline-md text-on-surface">
          المنتج غير موجود
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          قد يكون هذا المنتج قد حُذف أو تغيّر رابطه.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary-container transition-colors duration-state-change"
        >
          العودة إلى المتجر
        </Link>
      </main>
    );
  }

  return (
    <ProductDetailContent
      key={product.id}
      product={product}
      addToCart={addToCart}
      submitOrder={submitOrder}
    />
  );
}

function ProductDetailContent({ product, addToCart, submitOrder }) {
  const [selectedImage, setSelectedImage] = useState(product.image);
  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0]?.name || ''
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.[1] || product.sizes?.[0] || 'M'
  );
  const [addedToCart, setAddedToCart] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [notificationError, setNotificationError] = useState('');
  const [orderError, setOrderError] = useState('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [highlightOrder, setHighlightOrder] = useState(false);

  const orderSectionRef = useRef(null);
  const nameInputRef = useRef(null);

  const galleryImages =
    product.subImages && product.subImages.length > 0
      ? product.subImages
      : [product.image];

  const handleBuyNow = () => {
    setHighlightOrder(true);
    orderSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
    window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 250);
  };

  const handleAddToCart = () => {
    addToCart(product, { color: selectedColor, size: selectedSize });
    setAddedToCart(true);
    window.setTimeout(() => setAddedToCart(false), 1100);
  };

  const handleQuickOrder = async (e) => {
    e.preventDefault();
    if (isSubmittingOrder) return;
    setIsSubmittingOrder(true);
    setOrderError('');
    const name = customerName.trim();
    const phone = customerPhone.trim();
    const address = customerAddress.trim();

    try {
      await submitOrder({
        customerName: name,
        customerPhone: phone,
        customerAddress: address,
        items: [
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            color: selectedColor,
            size: selectedSize,
            qty: 1,
          },
        ],
        total: product.price + 7,
      });
    } catch (error) {
      setOrderError(error.message);
      setIsSubmittingOrder(false);
      return;
    }

    const message =
      `طلب جديد\n\n` +
      `اسم العميل: ${name}\n` +
      `رقم الهاتف: ${phone}\n` +
      `العنوان: ${address}\n\n` +
      `تفاصيل المنتج:\n` +
      `اسم المنتج: ${product.name}\n` +
      `اللون: ${selectedColor || 'غير محدد'}\n` +
      `المقاس: ${selectedSize || 'غير محدد'}\n` +
      `الكمية: 1\n` +
      `السعر: ${product.price} د.ت`;

    setNotificationError('');

    try {
      const response = await fetch(`https://ntfy.sh/${TOPIC}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          Priority: 'high',
        },
        body: message,
      });

      if (!response.ok) {
        throw new Error(`فشل إرسال الإشعار: ${response.status}`);
      }
    } catch (error) {
      console.error('تعذر إرسال إشعار ntfy:', error);
      setNotificationError('تم تسجيل الطلب، لكن تعذر إرسال إشعار ntfy.');
    }

    setOrderSuccess(true);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setIsSubmittingOrder(false);
  };

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
      {/* Back Link */}
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 md:gap-2 text-on-surface-variant hover:text-primary font-label transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
          <span className="text-label-md md:text-label-lg">العودة إلى المتجر</span>
        </Link>
      </div>

      {/* Product Details Card */}
      <section className="bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-12 items-stretch">
        {/* Gallery */}
        <div className="md:col-span-6 p-gutter-sm md:p-gutter-md bg-surface-container-low flex flex-col gap-gutter-sm">
          <div className="aspect-[4/3] w-full rounded-md overflow-hidden border border-outline-variant bg-surface-container-lowest">
            <img
              src={publicAssetUrl(selectedImage || product.image)}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div
            className="grid grid-cols-3 gap-gutter-sm"
            role="group"
            aria-label="صور إضافية للمنتج"
          >
            {galleryImages.slice(0, 3).map((imgSrc, idx) => {
              const active = selectedImage === imgSrc;
              return (
                <button
                  key={`${imgSrc}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(imgSrc)}
                  className={`aspect-square rounded-md overflow-hidden border transition-colors duration-state-change cursor-pointer ${
                    active
                      ? 'border-2 border-primary'
                      : 'border-outline-variant hover:border-primary'
                  }`}
                >
                  <img
                    src={publicAssetUrl(imgSrc)}
                    alt={`${product.name} — صورة ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Info & Configuration */}
        <div className="md:col-span-6 p-gutter-md md:p-gutter-xl flex flex-col justify-between gap-gutter-md md:gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center rounded-full bg-secondary-container text-on-secondary-container px-3 py-0.5 md:py-1 font-label text-label-md">
                {CATEGORY_LABELS[product.category] || product.category}
              </span>
              <span
                className={`font-label text-label-md ${
                  product.stock > 0 ? 'text-secondary' : 'text-error'
                }`}
              >
                {product.stock > 0 ? 'متوفر في المخزون' : 'نفذت الكمية'}
              </span>
            </div>

            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
              {product.name}
            </h1>

            {/* Product Rating */}
            <div
              className="flex items-center gap-1.5 md:gap-2"
              aria-label={`تقييم المنتج ${product.rating} من 5`}
            >
              <RatingStars rating={product.rating} />
              <span className="font-label text-label-md text-on-surface tabular-nums">
                {product.rating}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                ({product.reviewCount} تقييم)
              </span>
            </div>

            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty">
              {product.description}
            </p>

            {/* Price & Discount */}
            <div className="pt-gutter-sm border-t border-outline-variant flex flex-wrap items-baseline gap-2 md:gap-3">
              <span className="font-body text-body-md text-on-surface-variant">
                السعر:
              </span>
              <p className="font-headline text-display-lg-mobile md:text-display-lg text-primary-text tabular-nums">
                {product.price} د.ت
              </p>
              {product.originalPrice && product.originalPrice > product.price && (
                <p className="font-title text-title-md md:text-title-lg text-on-surface-variant line-through tabular-nums">
                  {product.originalPrice} د.ت
                </p>
              )}
              {product.discount > 0 && (
                <span className="inline-flex items-center rounded-full bg-primary text-on-primary px-2.5 py-0.5 md:px-3 md:py-1 font-label text-label-md tabular-nums">
                  خصم {product.discount}%
                </span>
              )}
            </div>

            {/* Color & Size Options */}
            <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-sm md:gap-gutter-md">
              {product.colors && product.colors.length > 0 && (
                <div className="flex flex-col gap-1.5 md:gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-label text-label-md text-on-surface">
                      اللون:
                    </span>
                    <span className="font-body text-body-sm md:text-body-md text-on-surface-variant">
                      {selectedColor}
                    </span>
                  </div>
                  <div className="flex items-center gap-3" role="group" aria-label="اختر اللون">
                    {product.colors.map((color) => {
                      const active = selectedColor === color.name;
                      return (
                        <button
                          key={color.name}
                          type="button"
                          aria-label={color.name}
                          aria-pressed={active}
                          onClick={() => {
                            setSelectedColor(color.name);
                            if (color.image) setSelectedImage(color.image);
                          }}
                          className={`w-8 h-8 rounded-full border border-outline-variant transition-all duration-state-change cursor-pointer ${
                            active ? 'ring-2 ring-primary ring-offset-2' : ''
                          }`}
                          style={{ backgroundColor: color.hex }}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {product.sizes && product.sizes.length > 0 && (
                <div className="flex flex-col gap-1.5 md:gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-label text-label-md text-on-surface">
                      المقاس:
                    </span>
                    <span className="font-body text-body-sm md:text-body-md text-on-surface-variant">
                      {selectedSize}
                    </span>
                  </div>
                  <div
                    className="flex flex-wrap items-center gap-2"
                    role="group"
                    aria-label="اختر المقاس"
                  >
                    {product.sizes.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[44px] h-8 md:h-9 px-3 rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                            active
                              ? 'bg-primary text-on-primary'
                              : 'bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-gutter-sm">
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 md:py-3.5 font-label transition-colors duration-state-change ease-state-change hover:bg-primary-container cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-title-md md:text-title-lg" aria-hidden="true">
                shopping_bag
              </span>
              <span className="text-label-lg md:text-title-md">اشترِ الآن</span>
            </button>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 md:py-3.5 font-label border transition-colors duration-state-change cursor-pointer disabled:opacity-50 ${
                addedToCart
                  ? 'bg-secondary text-on-secondary border-secondary'
                  : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {addedToCart ? 'check' : 'add_shopping_cart'}
              </span>
              <span className="text-label-lg">
                {addedToCart ? 'تمت الإضافة' : 'أضف للسلة'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick Order Form Below */}
      <section
        ref={orderSectionRef}
        id="order-section"
        className={`bg-surface-container-lowest rounded-lg border p-gutter-md md:p-gutter-xl shadow-sm flex flex-col gap-gutter-md md:gap-gutter-lg transition-colors duration-state-change ${
          highlightOrder ? 'border-primary' : 'border-outline-variant'
        }`}
      >
        <div className="flex flex-col gap-0.5 md:gap-1">
          <h2 className="font-headline text-headline-sm md:text-headline-md text-on-surface">
            إتمام الطلب
          </h2>
          <p className="font-body text-body-sm md:text-body-md text-on-surface-variant">
            أدخل معلوماتك وسنتصل بك لتأكيد التوصيل والدفع عند الاستلام.
          </p>
        </div>

        <form
          onSubmit={handleQuickOrder}
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md"
        >
          <label className="flex flex-col gap-1.5 w-full">
            <span className="font-label text-label-md text-on-surface">
              الاسم الكامل
            </span>
            <input
              ref={nameInputRef}
              id="customer-name"
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="مثال: أميرة بن علي"
              className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5 w-full">
            <span className="font-label text-label-md text-on-surface">
              رقم الهاتف
            </span>
            <input
              type="tel"
              inputMode="numeric"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="مثال: 22 345 678"
              className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant tabular-nums focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="md:col-span-2 flex flex-col gap-1.5 w-full">
            <span className="font-label text-label-md text-on-surface">
              العنوان الكامل
            </span>
            <input
              type="text"
              required
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              placeholder="الولاية، المعتمدية، اسم الشارع..."
              className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </label>

          <div className="md:col-span-2 flex items-center justify-end pt-gutter-xs md:pt-gutter-sm">
            <button
              type="submit"
              disabled={isSubmittingOrder}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-8 py-3 font-label transition-colors duration-state-change ease-state-change hover:bg-primary-container cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              <span className="text-label-lg">
                {isSubmittingOrder ? 'جارٍ تأكيد الطلب...' : 'تأكيد الطلب'}
              </span>
            </button>
          </div>
        </form>

        {orderError && (
          <div role="alert" className="rounded-md bg-error-container text-on-error-container p-gutter-sm md:p-gutter-md font-body text-body-sm md:text-body-md">
            تعذر حفظ الطلب: {orderError}
          </div>
        )}

        {orderSuccess && (
          <div className="rounded-md bg-secondary-container text-on-secondary-container p-gutter-sm md:p-gutter-md flex items-center gap-2">
            <span className="material-symbols-outlined text-title-md md:text-title-lg" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-sm md:text-body-md">
              تم استلام طلبك بنجاح! سنتصل بك قريباً لتأكيد التوصيل.
            </span>
          </div>
        )}

        {notificationError && (
          <div className="rounded-md bg-error-container text-on-error-container p-gutter-sm md:p-gutter-md flex items-center gap-2">
            <span className="material-symbols-outlined text-title-md md:text-title-lg" aria-hidden="true">
              error
            </span>
            <span className="font-body text-body-sm md:text-body-md">
              {notificationError}
            </span>
          </div>
        )}
      </section>
    </main>
  );
}
