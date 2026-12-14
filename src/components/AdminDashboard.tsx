import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Mail,
  Phone,
  Plus,
  Search,
  Tag,
  Trash2,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Translations } from '../i18n/translations';
import {
  BrickOrder,
  ClientReview,
  OrderStatus,
  ProductionLog,
} from '../types/momafi';

interface AdminDashboardProps {
  user: User;
  orders: BrickOrder[];
  productionLogs: ProductionLog[];
  reviews: ClientReview[];
  unitPriceDa: number;
  t: Translations;
  onSwitchToStorefront: () => void;
  onSignOut: () => void;
}

function formatTodayDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toDateStr(ms: number): string {
  const dt = new Date(ms || Date.now());
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  orders,
  productionLogs,
  reviews,
  unitPriceDa,
  t,
  onSwitchToStorefront,
  onSignOut,
}) => {
  const todayStr = useMemo(() => formatTodayDate(), []);

  // Flexible Price Editor state
  const [priceInput, setPriceInput] = useState<number>(unitPriceDa);
  const [savingPrice, setSavingPrice] = useState(false);
  const [priceSaved, setPriceSaved] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);

  useEffect(() => {
    setPriceInput(unitPriceDa);
  }, [unitPriceDa]);

  // Production insertion form state
  const [logDate, setLogDate] = useState<string>(todayStr);
  const [bricksMade, setBricksMade] = useState<number>(2000);
  const [totalCostDa, setTotalCostDa] = useState<number>(24000);
  const [logNotes, setLogNotes] = useState<string>('');
  const [savingLog, setSavingLog] = useState(false);
  const [logError, setLogError] = useState<string | null>(null);
  const [logSuccess, setLogSuccess] = useState(false);

  // Order filters
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  // Statistics
  const stats = useMemo(() => {
    let todayBricksSold = 0;
    let todayIncomeDa = 0;
    let todayOrdersCount = 0;
    let totalBricksSold = 0;
    let totalIncomeDa = 0;

    for (const o of orders) {
      totalBricksSold += o.quantity;
      totalIncomeDa += o.totalPriceDa;
      if (toDateStr(o.createdAtMs) === todayStr) {
        todayBricksSold += o.quantity;
        todayIncomeDa += o.totalPriceDa;
        todayOrdersCount += 1;
      }
    }

    let totalBricksProduced = 0;
    let totalProductionCostDa = 0;
    for (const p of productionLogs) {
      totalBricksProduced += p.bricksMade;
      totalProductionCostDa += p.totalCostDa;
    }

    const avgProductRating =
      reviews.length > 0
        ? (reviews.reduce((a, r) => a + r.productRating, 0) / reviews.length).toFixed(1)
        : '—';
    const avgServiceRating =
      reviews.length > 0
        ? (reviews.reduce((a, r) => a + r.serviceRating, 0) / reviews.length).toFixed(1)
        : '—';

    return {
      todayBricksSold,
      todayIncomeDa,
      todayOrdersCount,
      totalBricksSold,
      totalIncomeDa,
      totalBricksProduced,
      totalProductionCostDa,
      netBalanceDa: totalIncomeDa - totalProductionCostDa,
      yardStock: totalBricksProduced - totalBricksSold,
      avgProductRating,
      avgServiceRating,
    };
  }, [orders, productionLogs, reviews, todayStr]);

  const chartDays = useMemo(() => {
    const map = new Map<
      string,
      { dateStr: string; produced: number; sold: number; revenueDa: number; costDa: number }
    >();

    const ensureDay = (d: string) => {
      if (!map.has(d)) {
        map.set(d, { dateStr: d, produced: 0, sold: 0, revenueDa: 0, costDa: 0 });
      }
      return map.get(d)!;
    };

    ensureDay(todayStr);

    for (const log of productionLogs) {
      const entry = ensureDay(log.dateStr);
      entry.produced += log.bricksMade;
      entry.costDa += log.totalCostDa;
    }

    for (const ord of orders) {
      const d = toDateStr(ord.createdAtMs);
      const entry = ensureDay(d);
      entry.sold += ord.quantity;
      entry.revenueDa += ord.totalPriceDa;
    }

    return Array.from(map.values())
      .sort((a, b) => a.dateStr.localeCompare(b.dateStr))
      .slice(-10);
  }, [productionLogs, orders, todayStr]);

  const maxChartUnits = useMemo(() => {
    return Math.max(100, ...chartDays.map((d) => Math.max(d.produced, d.sold)));
  }, [chartDays]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((ord) => {
      if (statusFilter !== 'all' && ord.status !== statusFilter) return false;
      if (!q) return true;
      return (
        ord.customerName.toLowerCase().includes(q) ||
        ord.phone.toLowerCase().includes(q) ||
        ord.address.toLowerCase().includes(q) ||
        ord.email.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, statusFilter]);

  const handleSaveUnitPrice = async (e: React.FormEvent) => {
    e.preventDefault();
    setPriceError(null);
    setPriceSaved(false);

    const safePrice = Math.floor(priceInput);
    if (!Number.isFinite(safePrice) || safePrice < 1 || safePrice > 100000) {
      setPriceError('Unit price must be between 1 and 100,000 DA.');
      return;
    }

    setSavingPrice(true);
    try {
      await setDoc(doc(db, 'settings', 'pricing'), {
        unitPriceDa: safePrice,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      setPriceSaved(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'settings/pricing');
      } catch (wrapped) {
        setPriceError(
          wrapped instanceof Error ? wrapped.message : 'Unable to save unit price.'
        );
      }
    } finally {
      setSavingPrice(false);
    }
  };

  const handleInsertProduction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLogError(null);
    setLogSuccess(false);

    const safeBricks = Math.floor(bricksMade);
    const safeCost = Math.floor(totalCostDa);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(logDate)) {
      setLogError('Please choose a valid date (YYYY-MM-DD).');
      return;
    }
    if (safeBricks < 1 || safeBricks > 5000000) {
      setLogError('Bricks produced must be between 1 and 5,000,000.');
      return;
    }
    if (safeCost < 0) {
      setLogError('Production cost cannot be negative.');
      return;
    }

    setSavingLog(true);
    try {
      await addDoc(collection(db, 'productionLogs'), {
        createdBy: user.uid,
        dateStr: logDate,
        bricksMade: safeBricks,
        totalCostDa: safeCost,
        notes: logNotes.trim().slice(0, 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setLogNotes('');
      setLogSuccess(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'productionLogs');
      } catch (wrapped) {
        setLogError(
          wrapped instanceof Error ? wrapped.message : 'Unable to save production log.'
        );
      }
    } finally {
      setSavingLog(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    setActionError(null);
    setUpdatingOrderId(orderId);
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      } catch (wrapped) {
        setActionError(
          wrapped instanceof Error ? wrapped.message : 'Unable to update order status.'
        );
      }
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleDeleteLog = async (logId: string) => {
    setActionError(null);
    try {
      await deleteDoc(doc(db, 'productionLogs', logId));
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `productionLogs/${logId}`);
      } catch (wrapped) {
        setActionError(
          wrapped instanceof Error ? wrapped.message : 'Unable to delete production entry.'
        );
      }
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    setActionError(null);
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `reviews/${reviewId}`);
      } catch (wrapped) {
        setActionError(
          wrapped instanceof Error ? wrapped.message : 'Unable to delete review.'
        );
      }
    }
  };

  const activeHoverDay = useMemo(
    () => chartDays.find((d) => d.dateStr === hoveredDay) || chartDays[chartDays.length - 1],
    [chartDays, hoveredDay]
  );

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#111317]">
      {/* Accountant Sub-Bar */}
      <div className="bg-[#181B20] dark:bg-[#0D0F12] text-white border-b border-slate-800">
        <div className="max-w-[1280px] mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs">
            <span className="font-semibold text-[#E07A57]">{t.adminDeskTitle}</span>
            <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
            <span className="text-slate-300">{user.email}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onSwitchToStorefront}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-white/10 hover:bg-white/15 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{t.previewStorefront}</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="text-xs text-slate-400 hover:text-white cursor-pointer whitespace-nowrap"
            >
              {t.signOut}
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-[1280px] mx-auto px-6 py-10 space-y-12">
        {actionError && (
          <div
            role="alert"
            className="px-4 py-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-200 text-xs flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Section 1: Daily & Cumulative Statistics */}
        <section id="admin-kpis" className="scroll-mt-20 space-y-5">
          <div>
            <p className="text-xs font-medium text-[#B84A27] dark:text-[#E07A57] mb-1">
              {t.adminOverviewKicker} · {todayStr}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#181B20] dark:text-white">
              {t.adminOverviewTitle}
            </h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-5"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.soldTodayLabel}</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#181B20] dark:text-white mt-1">
                {stats.todayBricksSold.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {t.bricksWord} · {stats.todayOrdersCount} {t.ordersWord}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 }}
              className="bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-5"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.todaysIncomeLabel}</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#B84A27] dark:text-[#E07A57] mt-1">
                {stats.todayIncomeDa.toLocaleString()} {t.daUnit}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {unitPriceDa} {t.daUnit} / {t.bricksWord}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-5"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.totalIncomeLabel}</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#181B20] dark:text-white mt-1">
                {stats.totalIncomeDa.toLocaleString()} {t.daUnit}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {stats.totalBricksSold.toLocaleString()} {t.bricksWord} {t.totalWord}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.15 }}
              className="bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-5"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.yardStockLabel}</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#181B20] dark:text-white mt-1">
                {stats.yardStock.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {stats.totalBricksProduced.toLocaleString()} {t.producedWord}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-5"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.clientRatingsKpiLabel}</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-[#181B20] dark:text-white mt-1">
                {stats.avgProductRating} / 5
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {t.serviceScoreLabel} {stats.avgServiceRating} / 5
              </div>
            </motion.div>
          </div>
        </section>

        {/* Flexible Brick Unit Price Card */}
        <section className="bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#181B20] dark:text-white">
                <Tag className="w-4 h-4 text-[#B84A27] dark:text-[#E07A57]" />
                <span>{t.priceManagerTitle}</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.priceManagerSub}</p>
            </div>

            <form
              onSubmit={handleSaveUnitPrice}
              className="flex flex-wrap items-end gap-3"
            >
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  {t.currentPriceLabel}
                </div>
                <div className="px-3.5 py-2 rounded-lg bg-[#F5F4F0] dark:bg-[#111317] border border-[#E2DFD9] dark:border-slate-700 font-mono text-sm font-semibold tabular-nums text-[#181B20] dark:text-white">
                  {unitPriceDa} {t.daUnit}
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-unit-price"
                  className="block text-[11px] text-slate-600 dark:text-slate-300 mb-1"
                >
                  {t.newPriceLabel}
                </label>
                <input
                  id="admin-unit-price"
                  type="number"
                  min={1}
                  max={100000}
                  required
                  value={priceInput}
                  onChange={(e) => setPriceInput(Number(e.target.value))}
                  className="w-36 rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2 font-mono text-sm tabular-nums text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                />
              </div>

              <button
                type="submit"
                disabled={savingPrice}
                className="px-4 py-2 text-sm font-medium text-white bg-[#B84A27] hover:bg-[#9C3B1C] disabled:bg-slate-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {savingPrice ? t.savingPriceBtn : t.savePriceBtn}
              </button>
            </form>
          </div>

          {priceError && (
            <p className="mt-3 text-xs text-red-600 dark:text-red-400">{priceError}</p>
          )}
          {priceSaved && (
            <p className="mt-3 text-xs text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t.priceSavedMsg}</span>
            </p>
          )}
        </section>

        {/* Section 2: Production & Sales Diagram + Accountant Data Insertion */}
        <section id="admin-diagram" className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Diagram Panel */}
          <div className="lg:col-span-7 bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#181B20] dark:text-white">
                  {t.diagramTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.diagramSub}
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#181B20] dark:text-slate-200 font-medium">
                  <span className="w-3 h-3 rounded-sm bg-[#181B20] dark:bg-slate-300" />
                  <span>{t.bricksMadeLegend}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#B84A27] dark:text-[#E07A57] font-medium">
                  <span className="w-3 h-3 rounded-sm bg-[#B84A27]" />
                  <span>{t.bricksSoldLegend}</span>
                </span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#F5F4F0] dark:bg-[#111317] border border-[#E2DFD9] dark:border-slate-800">
              <div className="h-56 flex items-end gap-3 pt-4">
                {chartDays.map((day) => {
                  const prodPct = Math.round((day.produced / maxChartUnits) * 100);
                  const soldPct = Math.round((day.sold / maxChartUnits) * 100);
                  const isFocused = activeHoverDay?.dateStr === day.dateStr;
                  return (
                    <button
                      key={day.dateStr}
                      type="button"
                      onMouseEnter={() => setHoveredDay(day.dateStr)}
                      onClick={() => setHoveredDay(day.dateStr)}
                      className={`flex-1 h-full flex flex-col justify-end items-center gap-2 rounded-lg p-1.5 transition-colors cursor-pointer ${
                        isFocused
                          ? 'bg-white dark:bg-[#1A1D24] shadow-sm'
                          : 'hover:bg-white/60 dark:hover:bg-[#1A1D24]/60'
                      }`}
                    >
                      <div className="w-full flex-1 flex items-end justify-center gap-1.5">
                        <motion.div
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          style={{
                            height: `${Math.max(prodPct, day.produced > 0 ? 4 : 1)}%`,
                            transformOrigin: 'bottom',
                          }}
                          className="w-3 sm:w-4 rounded-t bg-[#181B20] dark:bg-slate-300"
                        />
                        <motion.div
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          transition={{ duration: 0.35, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                          style={{
                            height: `${Math.max(soldPct, day.sold > 0 ? 4 : 1)}%`,
                            transformOrigin: 'bottom',
                          }}
                          className="w-3 sm:w-4 rounded-t bg-[#B84A27]"
                        />
                      </div>
                      <span className="font-mono text-[10px] text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {day.dateStr.slice(5)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeHoverDay && (
                <div className="mt-4 pt-3 border-t border-[#E2DFD9] dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t.selectedDateLabel}</div>
                    <div className="font-mono font-semibold text-[#181B20] dark:text-white tabular-nums">
                      {activeHoverDay.dateStr}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t.producedLabel}</div>
                    <div className="font-mono font-semibold text-[#181B20] dark:text-white tabular-nums">
                      {activeHoverDay.produced.toLocaleString()} {t.bricksWord}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t.soldLabel}</div>
                    <div className="font-mono font-semibold text-[#B84A27] dark:text-[#E07A57] tabular-nums">
                      {activeHoverDay.sold.toLocaleString()} {t.bricksWord}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t.salesCostLabel}</div>
                    <div className="font-mono font-semibold text-[#181B20] dark:text-white tabular-nums">
                      {activeHoverDay.revenueDa.toLocaleString()} / {activeHoverDay.costDa.toLocaleString()} {t.daUnit}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#181B20] dark:text-white mb-3">
                {t.recordedBatchesTitle} ({productionLogs.length})
              </h3>
              {productionLogs.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
                  {t.noBatchesYet}
                </p>
              ) : (
                <div className="divide-y divide-[#E2DFD9] dark:divide-slate-800 max-h-56 overflow-y-auto">
                  {productionLogs.map((log) => (
                    <div
                      key={log.id}
                      className="py-2.5 flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-mono font-semibold text-[#181B20] dark:text-white tabular-nums">
                          {log.dateStr} · +{log.bricksMade.toLocaleString()} {t.bricksWord}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 truncate">
                          {t.costLabel}: {log.totalCostDa.toLocaleString()} {t.daUnit}
                          {log.notes ? ` · ${log.notes}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteLog(log.id)}
                        aria-label="Delete production batch"
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Accountant Insert Form */}
          <div className="lg:col-span-5 bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#181B20] dark:text-white">
                {t.insertProdTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.insertProdSub}
              </p>
            </div>

            {logError && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-200 text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{logError}</span>
              </div>
            )}

            {logSuccess && (
              <div className="px-3.5 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t.batchSavedMsg}</span>
              </div>
            )}

            <form onSubmit={handleInsertProduction} className="space-y-4">
              <div>
                <label htmlFor="log-date" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.prodDateLabel}
                </label>
                <input
                  id="log-date"
                  type="date"
                  required
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="w-full rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2 font-mono text-sm text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="log-bricks" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.bricksMadeLabel}
                  </label>
                  <input
                    id="log-bricks"
                    type="number"
                    min={1}
                    max={5000000}
                    required
                    value={bricksMade}
                    onChange={(e) => setBricksMade(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2 font-mono text-sm tabular-nums text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                  />
                </div>
                <div>
                  <label htmlFor="log-cost" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.batchCostLabel}
                  </label>
                  <input
                    id="log-cost"
                    type="number"
                    min={0}
                    max={200000000}
                    required
                    value={totalCostDa}
                    onChange={(e) => setTotalCostDa(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2 font-mono text-sm tabular-nums text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="log-notes" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.kilnNoteLabel}
                </label>
                <textarea
                  id="log-notes"
                  rows={2}
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  placeholder={t.kilnNotePlaceholder}
                  className="w-full rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-3.5 py-2 text-sm text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                />
              </div>

              <div className="p-3.5 rounded-lg bg-[#F5F4F0] dark:bg-[#111317] border border-[#E2DFD9] dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">{t.netMarginLabel}</span>
                <span className="font-mono font-semibold tabular-nums text-[#181B20] dark:text-white">
                  {stats.netBalanceDa.toLocaleString()} {t.daUnit}
                </span>
              </div>

              <button
                type="submit"
                disabled={savingLog}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#181B20] dark:bg-[#B84A27] hover:bg-[#2A2F38] dark:hover:bg-[#9C3B1C] disabled:bg-slate-400 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{savingLog ? t.savingBatchBtn : t.insertBatchBtn}</span>
              </button>
            </form>
          </div>
        </section>

        {/* Section 3: Customer Orders & Contact Ledger */}
        <section id="admin-orders" className="scroll-mt-20 bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#181B20] dark:text-white">
                {t.ordersLedgerTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {orders.length} {t.totalRecordedOrdersSuffix}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27]"
                />
              </div>

              <div className="inline-flex items-center p-1 bg-[#F5F4F0] dark:bg-[#111317] rounded-lg border border-[#E2DFD9] dark:border-slate-800">
                {(['all', 'pending', 'confirmed', 'dispatched', 'delivered'] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        statusFilter === st
                          ? 'bg-white dark:bg-[#1A1D24] text-[#181B20] dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-[#181B20] dark:hover:text-white'
                      }`}
                    >
                      {st === 'all' ? t.allFilter : t.statusShort[st]}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 border-t border-[#E2DFD9] dark:border-slate-800">
              {t.noMatchingOrders}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2DFD9] dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-2 font-medium">{t.colDate}</th>
                    <th className="py-3 px-2 font-medium">{t.colCustomer}</th>
                    <th className="py-3 px-2 font-medium">{t.colContact}</th>
                    <th className="py-3 px-2 font-medium">{t.colAddress}</th>
                    <th className="py-3 px-2 font-medium text-end">{t.colBricks}</th>
                    <th className="py-3 px-2 font-medium text-end">{t.colTotal}</th>
                    <th className="py-3 px-2 font-medium text-end">{t.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DFD9] dark:divide-slate-800">
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#F5F4F0]/60 dark:hover:bg-[#111317]/60">
                      <td className="py-3 px-2 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {toDateStr(ord.createdAtMs)}
                      </td>
                      <td className="py-3 px-2 font-semibold text-[#181B20] dark:text-white whitespace-nowrap">
                        {ord.customerName}
                      </td>
                      <td className="py-3 px-2 space-y-0.5">
                        <a
                          dir="ltr"
                          href={`tel:${ord.phone}`}
                          className="inline-flex items-center gap-1 font-mono text-[#B84A27] dark:text-[#E07A57] hover:underline whitespace-nowrap"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{ord.phone}</span>
                        </a>
                        {ord.email && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Mail className="w-3 h-3 shrink-0" />
                            <span className="truncate max-w-[160px]">{ord.email}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-2 max-w-[240px]">
                        <div className="text-[#181B20] dark:text-slate-200 truncate">{ord.address}</div>
                        {ord.note && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {ord.note}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-2 text-end font-mono tabular-nums font-medium text-[#181B20] dark:text-white whitespace-nowrap">
                        {ord.quantity.toLocaleString()}
                      </td>
                      <td className="py-3 px-2 text-end font-mono tabular-nums font-semibold text-[#181B20] dark:text-white whitespace-nowrap">
                        {ord.totalPriceDa.toLocaleString()} {t.daUnit}
                      </td>
                      <td className="py-3 px-2 text-end whitespace-nowrap">
                        <select
                          aria-label={`Order status for ${ord.customerName}`}
                          value={ord.status}
                          disabled={updatingOrderId === ord.id}
                          onChange={(e) =>
                            void handleUpdateOrderStatus(
                              ord.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="rounded-md border border-[#E2DFD9] dark:border-slate-700 bg-[#F5F4F0] dark:bg-[#111317] px-2.5 py-1 text-xs font-medium text-[#181B20] dark:text-white focus:outline-none focus:border-[#B84A27] cursor-pointer"
                        >
                          <option value="pending">{t.statusShort.pending}</option>
                          <option value="confirmed">{t.statusShort.confirmed}</option>
                          <option value="dispatched">{t.statusShort.dispatched}</option>
                          <option value="delivered">{t.statusShort.delivered}</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Section 4: Client Ratings on Services & Goods */}
        <section id="admin-ratings" className="scroll-mt-20 bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#181B20] dark:text-white">
              {t.adminRatingsTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.goodsScoreLabel} {stats.avgProductRating}/5 · {t.serviceScoreLabel}{' '}
              {stats.avgServiceRating}/5
            </p>
          </div>

          {reviews.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center border-t border-[#E2DFD9] dark:border-slate-800">
              {t.noClientRatingsAdmin}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-lg bg-[#F5F4F0] dark:bg-[#111317] border border-[#E2DFD9] dark:border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#181B20] dark:text-white truncate">
                        {rev.authorName}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDeleteReview(rev.id)}
                        aria-label="Delete rating"
                        className="text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="font-mono text-[11px] tabular-nums text-[#B84A27] dark:text-[#E07A57]">
                      {t.goodsScoreLabel} {rev.productRating}/5 · {t.serviceScoreLabel}{' '}
                      {rev.serviceRating}/5
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
