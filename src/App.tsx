import React, { useEffect, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  where,
} from 'firebase/firestore';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AlertCircle, Globe, Moon, Sun } from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAdminUser,
  OperationType,
} from './firebase';
import { TRANSLATIONS } from './i18n/translations';
import {
  BrickOrder,
  ClientReview,
  DEFAULT_BRICK_PRICE_DA,
  Language,
  MOMAFI_CONTACT,
  ProductionLog,
  ThemeMode,
} from './types/momafi';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { CustomerStorefront } from './components/CustomerStorefront';
import { AdminDashboard } from './components/AdminDashboard';

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

function getInitialLang(): Language {
  try {
    const saved = localStorage.getItem('momafi_lang');
    return saved === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('momafi_theme');
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLang);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [unitPriceDa, setUnitPriceDa] = useState<number>(DEFAULT_BRICK_PRICE_DA);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);

  const isAdmin = isAdminUser(user);
  const [viewMode, setViewMode] = useState<'storefront' | 'admin'>('storefront');

  const [reviews, setReviews] = useState<ClientReview[]>([]);
  const [myOrders, setMyOrders] = useState<BrickOrder[]>([]);
  const [allOrders, setAllOrders] = useState<BrickOrder[]>([]);
  const [productionLogs, setProductionLogs] = useState<ProductionLog[]>([]);

  const t = TRANSLATIONS[lang];

  // Sync HTML dir/lang and .dark class
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('momafi_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('momafi_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Auth readiness gate + redirect completion
  useEffect(() => {
    void getRedirectResult(auth).catch((err) => {
      const msg = err instanceof Error ? err.message : 'Unable to complete sign-in redirect.';
      setAuthError(msg);
    });

    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setPopupBlocked(false);
      if (isAdminUser(nextUser)) {
        setViewMode('admin');
      } else {
        setViewMode('storefront');
      }
    });
    return unsub;
  }, []);

  // Live brick unit price listener (settings/pricing, defaults to 30 DA)
  useEffect(() => {
    const pricingRef = doc(db, 'settings', 'pricing');
    const unsub = onSnapshot(
      pricingRef,
      (snap) => {
        if (snap.exists()) {
          const val = Number(snap.data().unitPriceDa);
          if (Number.isFinite(val) && val >= 1) {
            setUnitPriceDa(Math.floor(val));
            return;
          }
        }
        setUnitPriceDa(DEFAULT_BRICK_PRICE_DA);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/pricing');
      }
    );
    return unsub;
  }, []);

  // Public reviews listener
  useEffect(() => {
    const q = query(
      collection(db, 'reviews'),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const items: ClientReview[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: String(data.userId || ''),
            authorName: String(data.authorName || 'Client'),
            productRating: Number(data.productRating || 5),
            serviceRating: Number(data.serviceRating || 5),
            comment: String(data.comment || ''),
            createdAtMs: timestampToMs(data.createdAt),
          };
        });
        setReviews(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'reviews');
      }
    );
    return unsub;
  }, []);

  // Signed-in customer's own orders
  useEffect(() => {
    if (!authReady || !user) {
      setMyOrders([]);
      return;
    }
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      limit(50)
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const items: BrickOrder[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId || ''),
              customerName: String(data.customerName || ''),
              phone: String(data.phone || ''),
              address: String(data.address || ''),
              email: String(data.email || ''),
              quantity: Number(data.quantity || 0),
              unitPriceDa: Number(data.unitPriceDa || DEFAULT_BRICK_PRICE_DA),
              totalPriceDa: Number(data.totalPriceDa || 0),
              note: String(data.note || ''),
              status: (data.status || 'pending') as BrickOrder['status'],
              createdAtMs: timestampToMs(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMyOrders(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );
    return unsub;
  }, [authReady, user]);

  // Admin listeners (all orders + production logs)
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setAllOrders([]);
      setProductionLogs([]);
      return;
    }

    const ordersQ = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(150)
    );
    const unsubOrders = onSnapshot(
      ordersQ,
      (snapshot) => {
        const items: BrickOrder[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: String(data.userId || ''),
            customerName: String(data.customerName || ''),
            phone: String(data.phone || ''),
            address: String(data.address || ''),
            email: String(data.email || ''),
            quantity: Number(data.quantity || 0),
            unitPriceDa: Number(data.unitPriceDa || DEFAULT_BRICK_PRICE_DA),
            totalPriceDa: Number(data.totalPriceDa || 0),
            note: String(data.note || ''),
            status: (data.status || 'pending') as BrickOrder['status'],
            createdAtMs: timestampToMs(data.createdAt),
          };
        });
        setAllOrders(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    const logsQ = query(
      collection(db, 'productionLogs'),
      orderBy('dateStr', 'desc'),
      limit(100)
    );
    const unsubLogs = onSnapshot(
      logsQ,
      (snapshot) => {
        const items: ProductionLog[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            createdBy: String(data.createdBy || ''),
            dateStr: String(data.dateStr || ''),
            bricksMade: Number(data.bricksMade || 0),
            totalCostDa: Number(data.totalCostDa || 0),
            notes: String(data.notes || ''),
            createdAtMs: timestampToMs(data.createdAt),
          };
        });
        setProductionLogs(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'productionLogs');
      }
    );

    return () => {
      unsubOrders();
      unsubLogs();
    };
  }, [authReady, user, isAdmin]);

  const handleSignIn = async () => {
    setAuthError(null);
    setPopupBlocked(false);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code: string }).code)
          : '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        setPopupBlocked(true);
        setAuthError(
          'Your browser blocked or closed the Google Sign-In pop-up. Allow pop-ups for this site and click Sign In again, or use Redirect Sign-In.'
        );
      } else {
        const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
        setAuthError(msg);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRedirectSignIn = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Redirect sign-in could not start.';
      setAuthError(msg);
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setPopupBlocked(false);
    await signOut(auth);
  };

  const handleJumpToOrder = () => {
    const el = document.getElementById('order-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isTopWindow = typeof window !== 'undefined' && window.self === window.top;
  const addressDisplay =
    lang === 'ar' ? MOMAFI_CONTACT.yardAddressAr : MOMAFI_CONTACT.yardAddressEn;

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div
          id="top"
          className="min-h-screen bg-[#F5F4F0] dark:bg-[#111317] text-[#181B20] dark:text-slate-100 flex flex-col"
        >
          {/* Slim Top Utility Bar for Language (EN / AR) and Theme (Light / Dark) */}
          <div className="bg-[#EAE7E0] dark:bg-[#0B0D10] border-b border-[#E2DFD9] dark:border-slate-800 text-xs">
            <div className="max-w-[1280px] mx-auto px-6 h-9 flex items-center justify-between gap-4">
              <div className="text-slate-600 dark:text-slate-400 truncate">
                <span>{addressDisplay}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <a
                  dir="ltr"
                  href={MOMAFI_CONTACT.phoneHref}
                  className="font-mono hover:text-[#181B20] dark:hover:text-white"
                >
                  {MOMAFI_CONTACT.phoneDisplay}
                </a>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                  aria-label="Toggle Arabic or English language"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-700 text-[#181B20] dark:text-slate-200 hover:border-[#B84A27] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Globe className="w-3.5 h-3.5 text-[#B84A27] dark:text-[#E07A57]" />
                  <span>{lang === 'en' ? 'العربية' : 'English'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                  aria-label="Toggle dark or light mode"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-700 text-[#181B20] dark:text-slate-200 hover:border-[#B84A27] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {theme === 'light' ? (
                    <>
                      <Moon className="w-3.5 h-3.5 text-slate-700" />
                      <span>{t.darkLabel}</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                      <span>{t.lightLabel}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <Header
            user={user}
            isAdmin={isAdmin}
            viewMode={viewMode}
            t={t}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onJumpToOrder={handleJumpToOrder}
          />

          {authError && (
            <div className="max-w-[1280px] w-full mx-auto px-6 pt-4">
              <div
                role="alert"
                className="px-4 py-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-200 text-xs flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                  <span>{authError}</span>
                </div>
                {popupBlocked && isTopWindow && (
                  <button
                    type="button"
                    onClick={() => void handleRedirectSignIn()}
                    className="px-3 py-1.5 rounded-md bg-[#181B20] text-white font-medium hover:bg-[#2A2F38] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Use Redirect Sign-In
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="flex-1">
            <AnimatePresence mode="wait">
              {isAdmin && viewMode === 'admin' && user ? (
                <motion.div
                  key="admin-face"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <AdminDashboard
                    user={user}
                    orders={allOrders}
                    productionLogs={productionLogs}
                    reviews={reviews}
                    unitPriceDa={unitPriceDa}
                    t={t}
                    onSwitchToStorefront={() => setViewMode('storefront')}
                    onSignOut={() => void handleSignOut()}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="customer-face"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <CustomerStorefront
                    user={user}
                    authBusy={authBusy}
                    onSignIn={() => void handleSignIn()}
                    onSignOut={() => void handleSignOut()}
                    myOrders={myOrders}
                    reviews={reviews}
                    unitPriceDa={unitPriceDa}
                    lang={lang}
                    t={t}
                    isAdmin={isAdmin}
                    onOpenAdminDesk={() => setViewMode('admin')}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <footer className="border-t border-[#E2DFD9] dark:border-slate-800 bg-white dark:bg-[#1A1D24]">
            <div className="max-w-[1280px] mx-auto px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
              <div>
                <span className="font-semibold text-[#181B20] dark:text-white">{t.brandName}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span>{t.slogan}</span>
              </div>
              <div>
                {t.footerSub} · <span className="font-mono">{unitPriceDa} {t.daUnit}</span>
              </div>
            </div>
          </footer>
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
