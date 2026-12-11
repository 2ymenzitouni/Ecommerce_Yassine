import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_LABELS, SHIPPING_FEE } from '../data/initialData';
import { useStore } from '../context/useStore';
import { publicAssetUrl } from '../lib/publicAssetUrl';

function formatCartSubtitle(count) {
  if (count === 0) return 'السلة فارغة';
  if (count === 1) return 'منتج واحد في سلتك الحالية';
  if (count === 2) return 'منتجان في سلتك الحالية';
  return `${count} منتجات في سلتك الحالية`;
}

export default function CartPage() {
  const { cart, cartCount, updateCartQty, removeFromCart, clearCart, submitOrder } =
    useStore();

  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = subtotal + (cart.length > 0 ? SHIPPING_FEE : 0);

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingOrder) return;
    setIsSubmittingOrder(true);
    setOrderError('');
    try {
      await submitOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        items: cart,
        total,
      });
      setShowCheckoutForm(false);
      setOrderSubmitted(true);
      clearCart();
    } catch (error) {
      setOrderError(error.message);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
      {/* Page Header + Back Link */}
      <div className="flex items-center justify-between gap-gutter-sm md:gap-gutter-md">
        <div className="flex flex-col gap-0.5 md:gap-1">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            سلة التسوق
          </h1>
          <p className="font-body text-body-sm md:text-body-md text-on-surface-variant">
            {orderSubmitted ? 'تم استلام طلبك' : formatCartSubtitle(cartCount)}
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1 md:gap-2 text-on-surface-variant hover:text-primary-text font-label transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
          <span className="text-label-md md:hidden">المتجر</span>
          <span className="text-label-lg hidden md:inline">مواصلة التسوق</span>
        </Link>
      </div>

      {/* Order Confirmation State */}
      {orderSubmitted ? (
        <section className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col items-center justify-center gap-gutter-md text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              check_circle
            </span>
          </div>
          <h2 className="font-headline text-headline-sm md:text-headline-md text-on-surface">
            تم تأكيد طلبك بنجاح!
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            شكراً لثقتك بنول قرطاج. سنتصل بك قريباً على رقم هاتفك لتأكيد موعد التوصيل والدفع عند الاستلام.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary-container transition-colors duration-state-change"
          >
            العودة للتسوق
          </Link>
        </section>
      ) : cart.length === 0 ? (
        /* Empty Cart State */
        <section className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col items-center justify-center gap-gutter-sm md:gap-gutter-md text-center shadow-sm">
          <span
            className="material-symbols-outlined text-headline-lg md:text-display-lg text-on-surface-variant"
            aria-hidden="true"
          >
            shopping_bag
          </span>
          <h2 className="font-headline text-headline-sm md:text-headline-md text-on-surface">
            سلة التسوق فارغة
          </h2>
          <p className="font-body text-body-sm md:text-body-md text-on-surface-variant">
            لم تقم بإضافة أي منتجات بعد.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2 md:px-6 md:py-2.5 font-label text-label-lg hover:bg-primary-container transition-colors duration-state-change"
          >
            تصفح المتجر
          </Link>
        </section>
      ) : (
        /* Responsive Cart Layout: Stacked on mobile, 12-col grid on desktop */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
          {/* Items Column */}
          <section
            aria-label="المنتجات المختارة"
            className="lg:col-span-8 flex flex-col gap-gutter-sm md:gap-gutter-md"
          >
            {cart.map((item) => (
              <article
                key={item.key}
                className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-sm sm:p-gutter-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm sm:gap-gutter-md shadow-sm"
              >
                <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
                  <Link to={`/product/${item.productId}`} className="shrink-0">
                    <img
                      src={publicAssetUrl(item.image)}
                      alt={item.name}
                      className="w-16 h-16 sm:w-24 sm:h-24 rounded-md object-cover bg-surface-container-low"
                    />
                  </Link>
                  <div className="flex flex-col gap-0.5 sm:gap-1">
                    <span className="font-label text-label-md text-secondary">
                      {CATEGORY_LABELS[item.category] || item.category}
                    </span>
                    <Link
                      to={`/product/${item.productId}`}
                      className="hover:text-primary-text transition-colors duration-state-change"
                    >
                      <h2 className="font-title text-title-md sm:text-title-lg text-on-surface">
                        {item.name}
                      </h2>
                    </Link>
                    {(item.color || item.size) && (
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {[item.color, item.size].filter(Boolean).join(' • ')}
                      </p>
                    )}
                    <p className="font-title text-title-md text-primary-text tabular-nums">
                      {item.price} د.ت
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-gutter-md pt-2 sm:pt-0 border-t sm:border-t-0 border-outline-variant">
                  <div className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface px-2 py-0.5 sm:py-1">
                    <button
                      type="button"
                      aria-label="إنقاص الكمية"
                      onClick={() => updateCartQty(item.key, -1)}
                      className="w-7 h-7 rounded-full inline-flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        remove
                      </span>
                    </button>
                    <span className="font-label text-label-md sm:text-label-lg text-on-surface px-1 sm:px-2 tabular-nums">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      aria-label="زيادة الكمية"
                      onClick={() => updateCartQty(item.key, 1)}
                      className="w-7 h-7 rounded-full inline-flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        add
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-label="حذف المنتج من السلة"
                    onClick={() => removeFromCart(item.key)}
                    className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-error-container text-on-error-container transition-colors duration-state-change ease-state-change hover:bg-error hover:text-on-error cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      delete
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </section>

          {/* Order Summary Card */}
          <aside
            aria-label="ملخص الطلب"
            className="lg:col-span-4 bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
          >
            <h2 className="font-headline text-headline-sm text-on-surface">
              ملخص الطلب
            </h2>

            <div className="flex flex-col gap-gutter-xs md:gap-gutter-sm border-b border-outline-variant pb-gutter-sm md:pb-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-on-surface-variant">
                  المجموع الفرعي
                </span>
                <span className="font-title text-title-md text-on-surface tabular-nums">
                  {subtotal} د.ت
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-on-surface-variant">
                  مصاريف التوصيل
                </span>
                <span className="font-title text-title-md text-on-surface tabular-nums">
                  {SHIPPING_FEE} د.ت
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-title text-title-lg text-on-surface">
                الإجمالي
              </span>
              <span className="font-headline text-headline-md text-primary-text tabular-nums">
                {total} د.ت
              </span>
            </div>

            {!showCheckoutForm && (
              <button
                type="button"
                onClick={() => setShowCheckoutForm(true)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 md:px-6 md:py-3 font-label transition-colors duration-state-change ease-state-change hover:bg-primary-container cursor-pointer"
              >
                <span className="text-label-lg">إتمام الطلب</span>
              </button>
            )}

            {showCheckoutForm && (
              <form
                onSubmit={handleCheckoutSubmit}
                className="flex flex-col gap-gutter-sm md:gap-gutter-md pt-gutter-sm md:pt-gutter-md border-t border-outline-variant"
              >
                <label className="flex flex-col gap-1 md:gap-1.5">
                  <span className="font-label text-label-md text-on-surface">
                    الاسم الكامل
                  </span>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثال: أميرة بن علي"
                    className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 md:px-4 md:py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 md:gap-1.5">
                  <span className="font-label text-label-md text-on-surface">
                    رقم الهاتف
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="مثال: 20123456"
                    className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 md:px-4 md:py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1 md:gap-1.5">
                  <span className="font-label text-label-md text-on-surface">
                    العنوان
                  </span>
                  <input
                    type="text"
                    required
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="المدينة، النهج، رقم المنزل"
                    className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 md:px-4 md:py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </label>

                {orderError && (
                  <p role="alert" className="rounded-md bg-error-container text-on-error-container p-3 font-body text-body-sm">
                    تعذر حفظ الطلب: {orderError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingOrder}
                  className="w-full inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2.5 md:px-6 md:py-3 font-label transition-colors duration-state-change ease-state-change hover:bg-primary-container cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  <span className="text-label-lg">
                    {isSubmittingOrder ? 'جارٍ تأكيد الطلب...' : 'تأكيد الطلب'}
                  </span>
                </button>
              </form>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
