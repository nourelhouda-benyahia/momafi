import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  serverTimestamp,
} from 'firebase/firestore';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Translations } from '../i18n/translations';
import {
  BrickOrder,
  ClientReview,
  Language,
  MOMAFI_CONTACT,
} from '../types/momafi';

interface CustomerStorefrontProps {
  user: User | null;
  authBusy: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  myOrders: BrickOrder[];
  reviews: ClientReview[];
  unitPriceDa: number;
  lang: Language;
  t: Translations;
  isAdmin: boolean;
  onOpenAdminDesk?: () => void;
}

const PRESET_QUANTITIES = [100, 500, 1000, 2500, 5000];

const STATUS_COLORS: Record<BrickOrder['status'], string> = {
  pending: 'text-amber-700 dark:text-amber-400',
  confirmed: 'text-sky-700 dark:text-sky-400',
  dispatched: 'text-blue-700 dark:text-blue-400',
  delivered: 'text-emerald-700 dark:text-emerald-400',
};

export const CustomerStorefront: React.FC<CustomerStorefrontProps> = ({
  user,
  authBusy,
  onSignIn,
  onSignOut,
  myOrders,
  reviews,
  unitPriceDa,
  lang,
  t,
  isAdmin,
  onOpenAdminDesk,
}) => {
  const [quantity, setQuantity] = useState<number>(1000);
  const [customerName, setCustomerName] = useState<string>(user?.displayName || '');
  const [phone, setPhone] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [confirmedReceipt, setConfirmedReceipt] = useState<{
    quantity: number;
    totalDa: number;
    customerName: string;
  } | null>(null);

  const [reviewName, setReviewName] = useState<string>(user?.displayName || '');
  const [productRating, setProductRating] = useState<number>(5);
  const [serviceRating, setServiceRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSaved, setReviewSaved] = useState(false);

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [productImgFailed, setProductImgFailed] = useState(false);

  const safeQuantity = Math.max(1, Math.min(1000000, Math.floor(quantity || 1)));
  const totalDa = safeQuantity * unitPriceDa;

  const yardAddress =
    lang === 'ar' ? MOMAFI_CONTACT.yardAddressAr : MOMAFI_CONTACT.yardAddressEn;
  const dispatchHours =
    lang === 'ar' ? MOMAFI_CONTACT.dispatchHoursAr : MOMAFI_CONTACT.dispatchHoursEn;

  const ratingStats = useMemo(() => {
    if (reviews.length === 0) {
      return { avgProduct: '5.0', avgService: '5.0', count: 0 };
    }
    const sumP = reviews.reduce((acc, r) => acc + r.productRating, 0);
    const sumS = reviews.reduce((acc, r) => acc + r.serviceRating, 0);
    return {
      avgProduct: (sumP / reviews.length).toFixed(1),
      avgService: (sumS / reviews.length).toFixed(1),
      count: reviews.length,
    };
  }, [reviews]);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    setConfirmedReceipt(null);

    if (!user) {
      onSignIn();
      return;
    }

    const cleanName = (customerName || user.displayName || '').trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();
    const cleanNote = note.trim();

    if (cleanName.length < 2) {
      setOrderError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (cleanPhone.length < 6) {
      setOrderError('Please enter a valid contact phone number.');
      return;
    }
    if (cleanAddress.length < 4) {
      setOrderError('Please enter your delivery site or city address.');
      return;
    }

    setSubmittingOrder(true);
    try {
      await addDoc(collection(db, 'orders'), {
        userId: user.uid,
        customerName: cleanName.slice(0, 100),
        phone: cleanPhone.slice(0, 30),
        address: cleanAddress.slice(0, 240),
        email: (user.email || '').slice(0, 120),
        quantity: safeQuantity,
        unitPriceDa,
        totalPriceDa: safeQuantity * unitPriceDa,
        note: cleanNote.slice(0, 300),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setConfirmedReceipt({
        quantity: safeQuantity,
        totalDa: safeQuantity * unitPriceDa,
        customerName: cleanName,
      });
      setNote('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'orders');
      } catch (wrapped) {
        setOrderError(
          wrapped instanceof Error ? wrapped.message : 'Unable to submit command.'
        );
      }
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSaved(false);

    if (!user) {
      onSignIn();
      return;
    }

    const cleanAuthor = (reviewName || user.displayName || 'Verified Client').trim();
    const cleanComment = reviewComment.trim();

    if (cleanAuthor.length < 2) {
      setReviewError('Please enter your name.');
      return;
    }
    if (cleanComment.length < 4) {
      setReviewError('Please write a brief comment (at least 4 characters).');
      return;
    }

    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        userId: user.uid,
        authorName: cleanAuthor.slice(0, 80),
        productRating,
        serviceRating,
        comment: cleanComment.slice(0, 400),
        createdAt: serverTimestamp(),
      });
      setReviewComment('');
      setReviewSaved(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'reviews');
      } catch (wrapped) {
        setReviewError(
          wrapped instanceof Error ? wrapped.message : 'Unable to publish rating.'
        );
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-0">
      {/* Logged-in Identity Strip */}
      {user && (
        <div className="bg-[#181B20] dark:bg-[#0D0F12] text-slate-200 border-b border-slate-800">
          <div className="max-w-[1280px] mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div>
              {t.signedInAs} <span className="font-medium text-white">{user.email}</span>
              <span aria-hidden="true" className="mx-2 text-slate-500">·</span>
              <span className="text-slate-400">
                {isAdmin ? t.adminPreviewLabel : t.customerAccountLabel}
              </span>
            </div>
            <div className="flex items-center gap-4">
              {isAdmin && onOpenAdminDesk && (
                <button
                  type="button"
                  onClick={onOpenAdminDesk}
                  className="font-medium text-[#E07A57] hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.returnAdminDesk}
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                {t.signOut}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Showcase */}
      <section className="bg-[#181B20] dark:bg-[#14171D] text-white border-b border-slate-800">
        <div className="max-w-[1280px] mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-between py-2"
            >
              <div className="space-y-5">
                <p className="text-xs font-medium text-[#E07A57] tracking-wide">
                  {t.heroKicker}
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] text-balance">
                  {t.heroTitle}
                </h1>
                <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                  {t.heroBodyPrefix}{' '}
                  <span className="font-mono font-semibold text-white">
                    {unitPriceDa.toLocaleString()} {t.daUnit}
                  </span>{' '}
                  {t.heroBodySuffix}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <motion.a
                    whileTap={{ scale: 0.985 }}
                    href="#order-form"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#B84A27] hover:bg-[#9C3B1C] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{t.placeCommand}</span>
                    <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                  </motion.a>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Phone className="w-4 h-4 text-[#E07A57]" />
                    <span>{t.contactSalesYard}</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-8 mt-8 border-t border-white/10">
                <div>
                  <div className="text-xs text-slate-400">{t.unitPriceLabel}</div>
                  <div className="font-mono text-2xl font-semibold tabular-nums text-white mt-1">
                    {unitPriceDa} {t.daUnit}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">{t.goodsRatingLabel}</div>
                  <div className="font-mono text-2xl font-semibold tabular-nums text-white mt-1">
                    {ratingStats.avgProduct} / 5
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">{t.serviceRatingLabel}</div>
                  <div className="font-mono text-2xl font-semibold tabular-nums text-white mt-1">
                    {ratingStats.avgService} / 5
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-white/10 bg-[#22262E]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/momafi_concrete_hero_1797281394082.jpg"
                    alt="Stacked pallets of Momafi gray stone and cement structural building bricks"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full p-8 flex flex-col justify-end bg-[#22262E]">
                    <p className="font-display text-2xl text-white">{t.productName}</p>
                    <p className="font-mono text-sm text-[#E07A57] mt-1">
                      {unitPriceDa} {t.daUnit}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <main className="max-w-[1280px] mx-auto px-6">
        {/* Product & Pricing Configurator */}
        <section id="product" className="scroll-mt-20 py-14 border-b border-[#E2DFD9] dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E2DFD9] dark:border-slate-800 bg-[#181B20]">
                {!productImgFailed ? (
                  <img
                    src="/src/assets/images/momafi_concrete_product_1797281394632.jpg"
                    alt="Momafi gray stone and cement building brick on dark basalt pedestal"
                    referrerPolicy="no-referrer"
                    onError={() => setProductImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300 font-display text-xl">
                    {t.productName}
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-6 lg:p-8 space-y-6"
            >
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.productKicker}
                </div>
                <h2 className="font-display text-3xl font-bold text-[#181B20] dark:text-white mt-1">
                  {t.productName}
                </h2>
                <div className="flex items-baseline gap-2 mt-3">
                  <span className="font-mono text-3xl font-semibold tabular-nums text-[#B84A27] dark:text-[#E07A57]">
                    {unitPriceDa.toLocaleString()} {t.daUnit}
                  </span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    {t.perSingleBrick}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#E2DFD9] dark:border-slate-800 text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{t.specDimensionsLabel}</div>
                  <div className="font-mono font-medium text-[#181B20] dark:text-slate-100 mt-0.5">
                    {t.specDimensionsValue}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{t.specMaterialLabel}</div>
                  <div className="font-medium text-[#181B20] dark:text-slate-100 mt-0.5">
                    {t.specMaterialValue}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{t.specStructureLabel}</div>
                  <div className="font-medium text-[#181B20] dark:text-slate-100 mt-0.5">
                    {t.specStructureValue}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{t.specPaymentLabel}</div>
                  <div className="font-medium text-[#181B20] dark:text-slate-100 mt-0.5">
                    {t.specPaymentValue}
                  </div>
                </div>
              </div>

              {/* Quantity Estimator */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="calc-qty" className="font-semibold text-[#181B20] dark:text-white">
                    {t.selectQuantity}
                  </label>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {safeQuantity.toLocaleString()} × {unitPriceDa} {t.daUnit}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {PRESET_QUANTITIES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQuantity(preset)}
                      className={`px-3 py-1.5 text-xs font-mono font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        safeQuantity === preset
                          ? 'bg-[#181B20] dark:bg-[#B84A27] text-white border-[#181B20] dark:border-[#B84A27]'
                          : 'bg-[#F5F4F0] dark:bg-[#111317] text-[#181B20] dark:text-slate-200 border-[#E2DFD9] dark:border-slate-700 hover:border-[#181B20] dark:hover:border-slate-500'
                      }`}
                    >
                      {preset.toLocaleString()}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-4 pt-2">
                  <input
                    id="calc-qty"
                    type="number"
                    min={1}
                    max={1000000}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-40 rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                  />
                  <div className={lang === 'ar' ? 'text-left' : 'text-right'}>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{t.estimatedTotal}</div>
                    <div className="font-mono text-2xl font-bold tabular-nums text-[#181B20] dark:text-white">
                      {totalDa.toLocaleString()} {t.daUnit}
                    </div>
                  </div>
                </div>
              </div>

              <motion.a
                whileTap={{ scale: 0.985 }}
                href="#order-form"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#B84A27] hover:bg-[#9C3B1C] rounded-lg transition-colors"
              >
                <span>{t.continueToOrder}</span>
                <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </motion.a>
            </motion.div>
          </div>
        </section>

        {/* Command / Order Form & Customer Order History */}
        <section id="order-form" className="scroll-mt-20 py-14 border-b border-[#E2DFD9] dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-6 lg:p-8 space-y-6">
              <div>
                <p className="text-xs font-medium text-[#B84A27] dark:text-[#E07A57] mb-1">
                  {t.commandFormKicker}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#181B20] dark:text-white">
                  {t.commandFormTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {t.commandFormSub}
                </p>
              </div>

              {orderError && (
                <div
                  role="alert"
                  className="px-4 py-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-200 text-xs flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                  <span>{orderError}</span>
                </div>
              )}

              {confirmedReceipt && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 space-y-1"
                >
                  <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.orderConfirmedTitle}</span>
                  </div>
                  <p className="text-xs text-emerald-900 dark:text-emerald-200">
                    {t.orderConfirmedPrefix} {confirmedReceipt.customerName}. {t.orderConfirmedMiddle}{' '}
                    <span className="font-mono font-semibold">
                      {confirmedReceipt.quantity.toLocaleString()} {t.bricksWord}
                    </span>{' '}
                    ({confirmedReceipt.totalDa.toLocaleString()} {t.daUnit}) {t.orderConfirmedSuffix}
                  </p>
                </motion.div>
              )}

              <form onSubmit={handleSubmitOrder} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="order-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.fullNameLabel}
                    </label>
                    <input
                      id="order-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.fullNamePlaceholder}
                      className="w-full rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2.5 text-sm text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                    />
                  </div>
                  <div>
                    <label htmlFor="order-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.phoneLabel}
                    </label>
                    <input
                      id="order-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className="w-full rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2.5 text-sm text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="order-qty" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.qtyLabel} ({unitPriceDa} {t.daUnit})
                    </label>
                    <input
                      id="order-qty"
                      type="number"
                      min={1}
                      max={1000000}
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                    />
                  </div>
                  <div className="p-3 rounded-lg bg-[#F5F4F0] dark:bg-[#111317] border border-[#E2DFD9] dark:border-slate-700 flex flex-col justify-center">
                    <div className="text-xs text-slate-500 dark:text-slate-400">{t.orderTotalLabel}</div>
                    <div className="font-mono text-xl font-bold tabular-nums text-[#181B20] dark:text-white">
                      {totalDa.toLocaleString()} {t.daUnit}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="order-address" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.addressLabel}
                  </label>
                  <input
                    id="order-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t.addressPlaceholder}
                    className="w-full rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2.5 text-sm text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                  />
                </div>

                <div>
                  <label htmlFor="order-note" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.noteLabel}
                  </label>
                  <textarea
                    id="order-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.notePlaceholder}
                    className="w-full rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2.5 text-sm text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                  />
                </div>

                {user ? (
                  <motion.button
                    whileTap={{ scale: 0.985 }}
                    type="submit"
                    disabled={submittingOrder}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#B84A27] hover:bg-[#9C3B1C] disabled:bg-slate-400 rounded-lg transition-colors cursor-pointer"
                  >
                    <PackageCheck className="w-4 h-4" />
                    <span>
                      {submittingOrder
                        ? t.submittingOrder
                        : `${t.confirmOrderBtn} (${totalDa.toLocaleString()} ${t.daUnit})`}
                    </span>
                  </motion.button>
                ) : (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignIn}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#181B20] dark:bg-[#B84A27] hover:bg-[#2A2F38] dark:hover:bg-[#9C3B1C] disabled:bg-slate-400 rounded-lg transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#E07A57] dark:text-white" />
                    <span>{authBusy ? t.connectingGoogle : t.signInToConfirm}</span>
                  </button>
                )}
              </form>
            </div>

            {/* Right Column: Customer's Own Orders */}
            <div className="lg:col-span-5 bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#181B20] dark:text-white">
                  {t.yourCommandsTitle}
                </h3>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {myOrders.length}{' '}
                  {myOrders.length === 1 ? t.ordersCountSingular : t.ordersCountPlural}
                </span>
              </div>

              {!user ? (
                <div className="py-8 text-center space-y-3 border-t border-[#E2DFD9] dark:border-slate-800">
                  <Truck className="w-6 h-6 text-slate-400 mx-auto" />
                  <p className="text-sm text-slate-600 dark:text-slate-300">{t.signInToTrack}</p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-4 py-2 text-xs font-medium text-white bg-[#181B20] dark:bg-[#B84A27] hover:bg-[#2A2F38] rounded-lg cursor-pointer"
                  >
                    {t.signIn}
                  </button>
                </div>
              ) : myOrders.length === 0 ? (
                <div className="py-8 text-center space-y-2 border-t border-[#E2DFD9] dark:border-slate-800">
                  <p className="text-sm text-slate-600 dark:text-slate-300">{t.noOrdersYet}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.noOrdersSub}</p>
                </div>
              ) : (
                <div className="divide-y divide-[#E2DFD9] dark:divide-slate-800 max-h-[420px] overflow-y-auto">
                  {myOrders.map((ord) => {
                    const colorClass = STATUS_COLORS[ord.status] || STATUS_COLORS.pending;
                    const label = t.statusLabels[ord.status] || t.statusLabels.pending;
                    return (
                      <div key={ord.id} className="py-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-semibold tabular-nums text-[#181B20] dark:text-white">
                            {ord.quantity.toLocaleString()} {t.bricksWord}
                          </span>
                          <span className={`font-medium ${colorClass}`}>{label}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                          <span className="truncate">{ord.address}</span>
                          <span className="font-mono tabular-nums font-medium text-[#181B20] dark:text-white shrink-0">
                            {ord.totalPriceDa.toLocaleString()} {t.daUnit}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Client Ratings on Goods & Services */}
        <section id="ratings" className="scroll-mt-20 py-14 border-b border-[#E2DFD9] dark:border-slate-800">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-medium text-[#B84A27] dark:text-[#E07A57] mb-1">
                {t.ratingsKicker}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#181B20] dark:text-white">
                {t.ratingsTitle}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400">{t.goodsScoreLabel} </span>
                <span className="font-mono font-semibold tabular-nums text-[#181B20] dark:text-white">
                  {ratingStats.avgProduct} / 5.0
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">{t.serviceScoreLabel} </span>
                <span className="font-mono font-semibold tabular-nums text-[#181B20] dark:text-white">
                  {ratingStats.avgService} / 5.0
                </span>
              </div>
              <div className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {ratingStats.count}{' '}
                {ratingStats.count === 1 ? t.reviewsSingular : t.reviewsPlural}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Submit Rating Form */}
            <div className="lg:col-span-5 bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-6 space-y-4">
              <h3 className="text-base font-semibold text-[#181B20] dark:text-white">
                {t.rateTitle}
              </h3>

              {reviewError && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-200 text-xs flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{reviewError}</span>
                </div>
              )}

              {reviewSaved && (
                <div className="px-3.5 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{t.reviewSavedMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label htmlFor="review-author" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.yourNameLabel}
                  </label>
                  <input
                    id="review-author"
                    type="text"
                    required
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    placeholder={t.yourNamePlaceholder}
                    className="w-full rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2 text-sm text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.brickQualityLabel} ({productRating}/5)
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setProductRating(star)}
                          aria-label={`${t.brickQualityLabel} ${star}/5`}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              star <= productRating
                                ? 'fill-[#B84A27] text-[#B84A27]'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      {t.serviceDeliveryLabel} ({serviceRating}/5)
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setServiceRating(star)}
                          aria-label={`${t.serviceDeliveryLabel} ${star}/5`}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              star <= serviceRating
                                ? 'fill-[#181B20] text-[#181B20] dark:fill-slate-100 dark:text-slate-100'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="review-comment" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.reviewCommentLabel}
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder={t.reviewCommentPlaceholder}
                    className="w-full rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2 text-sm text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                  />
                </div>

                {user ? (
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#181B20] dark:bg-[#B84A27] hover:bg-[#2A2F38] dark:hover:bg-[#9C3B1C] disabled:bg-slate-400 rounded-lg transition-colors cursor-pointer"
                  >
                    {submittingReview ? t.publishingReview : t.publishRatingBtn}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#181B20] dark:bg-[#B84A27] hover:bg-[#2A2F38] rounded-lg transition-colors cursor-pointer"
                  >
                    {t.signInToRate}
                  </button>
                )}
              </form>
            </div>

            {/* Public Reviews Feed */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reviews.length === 0 ? (
                <div className="sm:col-span-2 bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                  {t.noReviewsYet}
                </div>
              ) : (
                reviews.map((rev) => (
                  <motion.div
                    key={rev.id}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.16 }}
                    className="bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-[#181B20] dark:text-white truncate">
                          {rev.authorName}
                        </span>
                        <span className="font-mono tabular-nums shrink-0">
                          {rev.productRating}/5 · {rev.serviceRating}/5
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Contact Links & Factory Yard */}
        <section id="contact" className="scroll-mt-20 py-14">
          <div className="mb-8">
            <p className="text-xs font-medium text-[#B84A27] dark:text-[#E07A57] mb-1">
              {t.contactKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#181B20] dark:text-white">
              {t.contactTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <a
              href={MOMAFI_CONTACT.phoneHref}
              className="bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 hover:border-[#B84A27] dark:hover:border-[#E07A57] rounded-xl p-5 space-y-2 transition-colors"
            >
              <Phone className="w-4 h-4 text-[#B84A27] dark:text-[#E07A57]" />
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.directSalesLine}</div>
              <div dir="ltr" className="font-mono text-sm font-semibold text-[#181B20] dark:text-white">
                {MOMAFI_CONTACT.phoneDisplay}
              </div>
            </a>

            <a
              href={MOMAFI_CONTACT.emailHref}
              className="bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 hover:border-[#B84A27] dark:hover:border-[#E07A57] rounded-xl p-5 space-y-2 transition-colors"
            >
              <Mail className="w-4 h-4 text-[#B84A27] dark:text-[#E07A57]" />
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.accountingEmailLabel}
              </div>
              <div dir="ltr" className="text-sm font-semibold text-[#181B20] dark:text-white truncate">
                {MOMAFI_CONTACT.email}
              </div>
            </a>

            <div className="bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-5 space-y-2">
              <MapPin className="w-4 h-4 text-[#B84A27] dark:text-[#E07A57]" />
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.yardLocationLabel}</div>
              <div className="text-sm font-medium text-[#181B20] dark:text-white">{yardAddress}</div>
            </div>

            <div className="bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-5 space-y-2">
              <Clock className="w-4 h-4 text-[#B84A27] dark:text-[#E07A57]" />
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.dispatchHoursLabel}</div>
              <div className="text-sm font-medium text-[#181B20] dark:text-white">{dispatchHours}</div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
