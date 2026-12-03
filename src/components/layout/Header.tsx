import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ShoppingCart,
  Search,
  User,
  Globe,
  Menu,
  X,
  Package,
  ShieldCheck,
  Home,
  LayoutGrid,
  Tag,
  Heart,
  Headphones,
  LogOut,
  ChevronRight,
  ChevronLeft,
  MapPin,
} from 'lucide-react';
import { useCartStore } from '@/features/cart/store';
import { useAuthStore } from '@/features/auth/store';
import { useDeliveryLocationStore } from '@/features/delivery/deliveryLocationStore';
import { cn } from '@/lib/utils';
import type { SupportedLanguage } from '@/lib/i18n';
import i18n from '@/lib/i18n';
import Logo from '@/components/ui/Logo';
import DeliveryLocationBar from '@/features/delivery/DeliveryLocationBar';

type ActiveHeaderPanel = 'menu' | 'search' | 'account' | 'auth' | 'cart' | 'location' | 'none';

export default function Header() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const menuContainerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const accountContainerRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);

  const itemCount = useCartStore((s) => s.itemCount());
  const isCartOpen = useCartStore((s) => s.isOpen);
  const openCart = useCartStore((s) => s.openCart);
  const closeCart = useCartStore((s) => s.closeCart);

  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const isAuthModalOpen = useAuthStore((s) => s.isAuthModalOpen);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const closeAuthModal = useAuthStore((s) => s.closeAuthModal);
  const signOut = useAuthStore((s) => s.signOut);

  const selectedArea = useDeliveryLocationStore((s) => s.selectedArea);
  const isLocationSelectorOpen = useDeliveryLocationStore((s) => s.isSelectorOpen);
  const setLocationSelectorOpen = useDeliveryLocationStore((s) => s.setSelectorOpen);

  const currentLang = (i18n.language as SupportedLanguage) ?? 'ar';
  const isRtl = currentLang === 'ar';
  const ArrowBadge = isRtl ? ChevronLeft : ChevronRight;

  function toggleLanguage() {
    const next: SupportedLanguage = currentLang === 'ar' ? 'en' : 'ar';
    i18n.changeLanguage(next);
  }

  /**
   * Ensures only one header-triggered panel/modal/drawer is open at a time.
   */
  const closeOtherPanels = useCallback(
    (keep: ActiveHeaderPanel) => {
      if (keep !== 'menu') setMenuOpen(false);
      if (keep !== 'search') setSearchOpen(false);
      if (keep !== 'account') setAccountMenuOpen(false);
      if (keep !== 'auth') closeAuthModal();
      if (keep !== 'cart') closeCart();
      if (keep !== 'location') setLocationSelectorOpen(false);
    },
    [closeAuthModal, closeCart, setLocationSelectorOpen]
  );

  // Close all header panels on route transition
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setAccountMenuOpen(false);
  }, [location.pathname, location.search]);

  // Keep local panels closed when CartDrawer opens externally (e.g. FloatingBasketBar)
  useEffect(() => {
    if (isCartOpen) {
      setMenuOpen(false);
      setSearchOpen(false);
      setAccountMenuOpen(false);
      closeAuthModal();
      setLocationSelectorOpen(false);
    }
  }, [isCartOpen, closeAuthModal, setLocationSelectorOpen]);

  // Keep local panels closed when AuthModal opens externally
  useEffect(() => {
    if (isAuthModalOpen) {
      setMenuOpen(false);
      setSearchOpen(false);
      setAccountMenuOpen(false);
      closeCart();
      setLocationSelectorOpen(false);
    }
  }, [isAuthModalOpen, closeCart, setLocationSelectorOpen]);

  // Close other panels when delivery location selector modal is triggered
  useEffect(() => {
    if (isLocationSelectorOpen) {
      setMenuOpen(false);
      setSearchOpen(false);
      setAccountMenuOpen(false);
      closeCart();
      closeAuthModal();
    }
  }, [isLocationSelectorOpen, closeCart, closeAuthModal]);

  // Click-outside & Escape key handler for menu, search, and account dropdowns
  useEffect(() => {
    if (!menuOpen && !searchOpen && !accountMenuOpen) return;

    function handleClickOutside(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;

      if (
        menuOpen &&
        menuContainerRef.current &&
        !menuContainerRef.current.contains(target) &&
        menuButtonRef.current &&
        !menuButtonRef.current.contains(target)
      ) {
        setMenuOpen(false);
      }

      if (
        searchOpen &&
        searchContainerRef.current &&
        !searchContainerRef.current.contains(target) &&
        searchButtonRef.current &&
        !searchButtonRef.current.contains(target)
      ) {
        setSearchOpen(false);
      }

      if (
        accountMenuOpen &&
        accountContainerRef.current &&
        !accountContainerRef.current.contains(target) &&
        accountButtonRef.current &&
        !accountButtonRef.current.contains(target)
      ) {
        setAccountMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setSearchOpen(false);
        setAccountMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen, searchOpen, accountMenuOpen]);

  const handleToggleMenu = () => {
    if (menuOpen) {
      setMenuOpen(false);
    } else {
      closeOtherPanels('menu');
      setMenuOpen(true);
    }
  };

  const handleToggleSearch = () => {
    if (searchOpen) {
      setSearchOpen(false);
    } else {
      closeOtherPanels('search');
      setSearchOpen(true);
    }
  };

  const isGuestAccount = !user || Boolean(user.is_anonymous) || Boolean(user.user_metadata?.is_guest);

  const handleToggleAuthOrAccount = () => {
    if (isGuestAccount) {
      if (isAuthModalOpen) {
        closeAuthModal();
      } else {
        closeOtherPanels('auth');
        openAuthModal('login');
      }
      return;
    }

    if (accountMenuOpen) {
      setAccountMenuOpen(false);
    } else {
      closeOtherPanels('account');
      setAccountMenuOpen(true);
    }
  };

  const handleToggleCart = () => {
    if (isCartOpen) {
      closeCart();
    } else {
      closeOtherPanels('cart');
      openCart();
    }
  };

  const handleToggleLocation = () => {
    if (isLocationSelectorOpen) {
      setLocationSelectorOpen(false);
    } else {
      closeOtherPanels('location');
      setLocationSelectorOpen(true);
    }
  };

  const navLinks = [
    { to: '/', label: t('common.home'), Icon: Home },
    { to: '/categories', label: t('common.categories'), Icon: LayoutGrid },
    { to: '/category/offers', label: t('common.offers'), Icon: Tag },
    ...(profile?.role !== 'admin'
      ? [
          { to: '/favorites', label: t('common.favorites'), Icon: Heart },
          { to: '/orders', label: t('common.orders'), Icon: Package },
        ]
      : []),
    {
      to: '/customer-service',
      label: isRtl ? 'خدمة العملاء' : 'Customer Care',
      Icon: Headphones,
    },
  ];

  return (
    <>
      <header
        data-header-bar
        className="sticky top-0 z-50 h-[76px] sm:h-[84px] w-full border-b border-surface-border bg-white/95 backdrop-blur-sm"
      >
      {/* Top Bar: Physical Right = [Menu + Login], Center = [Logo], Physical Left = [Search + Cart] */}
      <div
        dir="rtl"
        className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8"
      >
        {/* RIGHT ZONE: Three Lines Details Menu + Login/Account Icon + Location Icon */}
        <div className="flex flex-1 items-center justify-start gap-1 sm:gap-2">
          {/* Three Lines Menu (All Details) */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={handleToggleMenu}
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-xl transition-all active:scale-95',
              menuOpen
                ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200'
                : 'text-foreground hover:bg-brand-50 hover:text-brand-700'
            )}
            aria-label={isRtl ? 'القائمة والتفاصيل' : 'Menu & Details'}
            aria-expanded={menuOpen}
            title={isRtl ? 'القائمة والتفاصيل' : 'Menu & Details'}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          {/* Location Selector Icon */}
          <button
            type="button"
            onClick={handleToggleLocation}
            className={cn(
              'relative flex h-10 w-10 items-center justify-center rounded-xl transition-all active:scale-95',
              isLocationSelectorOpen
                ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200'
                : 'text-foreground hover:bg-brand-50 hover:text-brand-700'
            )}
            aria-label={isRtl ? 'منطقة التوصيل' : 'Delivery Location'}
            aria-expanded={isLocationSelectorOpen}
            title={
              selectedArea
                ? isRtl
                  ? selectedArea.name_ar
                  : selectedArea.name_en
                : isRtl
                ? 'اختر منطقة التوصيل'
                : 'Select Delivery Area'
            }
          >
            <MapPin size={20} className={selectedArea ? 'text-brand-700' : undefined} />
            {selectedArea && (
              <span
                className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-accent-500 ring-2 ring-white"
                aria-hidden="true"
              />
            )}
          </button>

          {/* Login / Account Icon */}
          <div className="relative" ref={accountContainerRef}>
            <button
              ref={accountButtonRef}
              type="button"
              onClick={handleToggleAuthOrAccount}
              className={cn(
                'relative flex h-10 items-center justify-center rounded-xl px-2 transition-all active:scale-95',
                (isAuthModalOpen && isGuestAccount) || accountMenuOpen
                  ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200'
                  : 'text-foreground hover:bg-brand-50 hover:text-brand-700'
              )}
              aria-label={!isGuestAccount ? t('common.account') : t('common.login')}
              aria-expanded={!isGuestAccount ? accountMenuOpen : isAuthModalOpen}
              title={!isGuestAccount ? t('common.account') : t('common.login')}
            >
              {!isGuestAccount ? (
                <div className="flex items-center gap-1.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white shadow-2xs">
                    {profile?.full_name?.charAt(0) || user?.email?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  {profile?.role === 'admin' && (
                    <ShieldCheck size={14} className="text-accent-600 hidden sm:inline" />
                  )}
                </div>
              ) : (
                <User size={20} />
              )}
            </button>

            {/* Logged-in Account Quick Dropdown */}
            {user && !isGuestAccount && accountMenuOpen && (
              <div
                dir={isRtl ? 'rtl' : 'ltr'}
                className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-surface-border bg-white p-2 shadow-2xl animate-fade-in z-50"
              >
                <div className="border-b border-surface-border px-3 py-2.5 mb-1">
                  <p className="text-xs font-bold text-foreground truncate">
                    {profile?.full_name || (isRtl ? 'مرحباً بك' : 'Welcome')}
                  </p>
                  <p className="text-[11px] text-foreground-muted truncate mt-0.5">
                    {user.email || ''}
                  </p>
                </div>

                {profile?.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      navigate('/admin');
                    }}
                    className="flex w-full items-center justify-between rounded-xl bg-brand-50 px-3 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100 transition-colors mb-1"
                  >
                    <span className="flex items-center gap-2">
                      <ShieldCheck size={15} className="text-brand-700" />
                      <span>{isRtl ? 'لوحة تحكم الإدارة' : 'Admin Dashboard'}</span>
                    </span>
                    <ArrowBadge size={14} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    navigate('/account');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
                >
                  <User size={15} className="text-brand-700" />
                  <span>{t('common.account')}</span>
                </button>

                {profile?.role !== 'admin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      navigate('/orders');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
                  >
                    <Package size={15} className="text-brand-700" />
                    <span>{t('common.orders')}</span>
                  </button>
                )}

                {isGuestAccount ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      closeOtherPanels('auth');
                      openAuthModal('login');
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-surface-border px-3 py-2 text-xs font-bold text-brand-700 hover:bg-brand-50 transition-colors"
                  >
                    <User size={15} />
                    <span>{t('common.login')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      setAccountMenuOpen(false);
                      await signOut();
                      navigate('/');
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-surface-border px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={15} />
                    <span>{t('common.logout')}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* CENTER ZONE: Official Al-Quds Market Logo */}
        <Link
          to="/"
          onClick={() => closeOtherPanels('none')}
          className="flex shrink-0 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 rounded-lg"
          aria-label={t('common.appName')}
        >
          <Logo size="md" showText={false} />
          <span className="sr-only">{t('common.appName')}</span>
        </Link>

        {/* LEFT ZONE: Search Icon + Cart Icon */}
        <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2">
          {/* Search Toggle Icon */}
          <button
            ref={searchButtonRef}
            type="button"
            onClick={handleToggleSearch}
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-xl transition-all active:scale-95',
              searchOpen
                ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200'
                : 'text-foreground hover:bg-brand-50 hover:text-brand-700'
            )}
            aria-label={t('common.searchShort')}
            aria-expanded={searchOpen}
            title={t('common.searchShort')}
          >
            {searchOpen ? <X size={20} /> : <Search size={20} />}
          </button>

          {/* Cart Toggle Icon — hidden for Admin accounts */}
          {profile?.role !== 'admin' && (
            <button
              type="button"
              onClick={handleToggleCart}
              className={cn(
                'relative flex h-10 w-10 items-center justify-center rounded-xl transition-all active:scale-95',
                isCartOpen
                  ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200'
                  : 'text-foreground hover:bg-brand-50 hover:text-brand-700'
              )}
              aria-label={`${t('common.cart')} (${itemCount})`}
              aria-expanded={isCartOpen}
              title={t('common.cart')}
            >
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent-400 text-[10px] font-black text-brand-950 shadow-xs ring-2 ring-white">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Expandable Search Drawer below Header */}
      {searchOpen && (
        <div
          ref={searchContainerRef}
          dir={isRtl ? 'rtl' : 'ltr'}
          className="absolute inset-x-0 top-full border-b border-surface-border bg-white shadow-xl animate-fade-in z-50"
        >
          <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
            <SearchBar autoFocus onSearch={() => setSearchOpen(false)} />

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-foreground-muted font-medium">
                {isRtl ? 'بحث سريع:' : 'Quick links:'}
              </span>
              {[
                { labelAr: 'الألبان والبيض', labelEn: 'Dairy & Eggs', slug: '/category/dairy-eggs' },
                { labelAr: 'خضروات وفواكه', labelEn: 'Fruits & Veg', slug: '/category/fruits-vegetables' },
                { labelAr: 'مخبوزات', labelEn: 'Bakery', slug: '/category/bakery' },
                { labelAr: 'العروض', labelEn: 'Offers', slug: '/category/offers' },
              ].map((chip) => (
                <Link
                  key={chip.slug}
                  to={chip.slug}
                  onClick={() => setSearchOpen(false)}
                  className="rounded-full border border-surface-border bg-surface-muted px-3 py-1 font-semibold text-foreground hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                >
                  {isRtl ? chip.labelAr : chip.labelEn}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      </header>

      {/* Right Side Navigation Bar Drawer (Opened by Three-Lines Menu Icon) */}
      {menuOpen && (
        <>
          {/* Dimmed backdrop beneath sticky header */}
          <div
            className="fixed inset-x-0 bottom-0 top-[76px] sm:top-[84px] z-40 bg-black/45 backdrop-blur-[1px] animate-fade-in"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Right Slide-Over Side Navigation Bar */}
          <aside
            ref={menuContainerRef}
            dir={isRtl ? 'rtl' : 'ltr'}
            aria-label={isRtl ? 'القائمة والتفاصيل' : 'Side Navigation & Details'}
            className="fixed bottom-0 right-0 top-[76px] sm:top-[84px] z-[45] flex w-[85vw] max-w-xs sm:max-w-sm flex-col border-l border-surface-border bg-white shadow-2xl animate-slide-in-right"
          >
            {/* Sidebar Top Bar */}
            <div className="flex items-center justify-between border-b border-surface-border px-5 py-3.5 bg-surface-muted/40">
              <div className="flex items-center gap-2">
                <Menu size={18} className="text-brand-700" />
                <span className="text-sm font-black text-foreground">
                  {isRtl ? 'أقسام وتفاصيل المتجر' : 'Menu & Store Details'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl p-1.5 text-foreground-muted hover:bg-surface-subtle hover:text-foreground transition-colors"
                aria-label={t('common.cancel')}
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Navigation Body */}
            <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-5" aria-label="Side navigation links">
              {/* Delivery Area Card */}
              <div>
                <DeliveryLocationBar variant="banner" />
              </div>

              {/* Navigation Links */}
              <div className="space-y-1.5">
                {navLinks.map(({ to, label, Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-bold transition-all',
                        isActive
                          ? 'border-brand-200 bg-brand-50 text-brand-800 shadow-2xs'
                          : 'border-transparent bg-surface-muted/40 text-foreground hover:border-brand-200 hover:bg-brand-50/50 hover:text-brand-700'
                      )
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={18} className="text-brand-700 shrink-0" />
                      <span>{label}</span>
                    </span>
                    <ArrowBadge size={15} className="text-foreground-subtle" />
                  </NavLink>
                ))}
              </div>

              {/* Admin Shortcut (if Admin) */}
              {profile?.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/admin');
                  }}
                  className="flex w-full items-center justify-between rounded-2xl bg-brand-700 px-4 py-3 text-sm font-bold text-white hover:bg-brand-800 transition-colors shadow-sm"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck size={18} className="text-accent-300" />
                    <span>{isRtl ? 'لوحة تحكم الإدارة والتشغيل' : 'Admin & Operator Dashboard'}</span>
                  </span>
                  <ArrowBadge size={16} />
                </button>
              )}

              {/* Language Switcher Row */}
              <div className="border-t border-surface-border pt-4">
                <button
                  type="button"
                  onClick={() => {
                    toggleLanguage();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-surface-border bg-white px-4 py-3 text-sm font-bold text-foreground hover:border-brand-300 hover:bg-brand-50/40 transition-all"
                >
                  <span className="flex items-center gap-2.5">
                    <Globe size={18} className="text-brand-700" />
                    <span>{isRtl ? 'تغيير اللغة (English)' : 'Switch Language (العربية)'}</span>
                  </span>
                  <span className="rounded-lg bg-surface-muted px-2 py-0.5 text-xs font-bold text-brand-700">
                    {t('common.language')}
                  </span>
                </button>
              </div>
            </nav>

            {/* Bottom Account / Auth Action Pinned Footer */}
            <div className="border-t border-surface-border bg-surface-muted/40 p-4">
              {user && !isGuestAccount ? (
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to="/account"
                    onClick={() => setMenuOpen(false)}
                    className="flex flex-1 items-center gap-2.5 rounded-2xl border border-surface-border bg-white px-3.5 py-2.5 text-xs font-bold text-foreground hover:border-brand-300 min-w-0"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
                      {profile?.full_name?.charAt(0) || user.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-foreground">
                        {profile?.full_name || t('common.account')}
                      </p>
                      <p className="truncate text-[11px] font-normal text-foreground-muted">
                        {user.email}
                      </p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={async () => {
                      setMenuOpen(false);
                      await signOut();
                      navigate('/');
                    }}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-red-200 bg-white text-red-600 hover:bg-red-50 transition-colors"
                    title={t('common.logout')}
                    aria-label={t('common.logout')}
                  >
                    <LogOut size={17} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    closeOtherPanels('auth');
                    openAuthModal('login');
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 px-4 py-3 text-sm font-bold text-white hover:bg-brand-800 transition-colors shadow-sm"
                >
                  <User size={17} />
                  <span>
                    {t('auth.loginTitle')} / {t('auth.signupTitle')}
                  </span>
                </button>
              )}
            </div>
          </aside>
        </>
      )}
    </>
  );
}

/* ─── Search Bar ────────────────────────────── */
function SearchBar({
  autoFocus = false,
  onSearch,
}: {
  autoFocus?: boolean;
  onSearch?: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <form
      role="search"
      className="relative flex w-full items-center"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const q = data.get('q');
        if (q && String(q).trim()) {
          navigate(`/search?q=${encodeURIComponent(String(q).trim())}`);
          onSearch?.();
        }
      }}
    >
      <Search
        size={18}
        className="pointer-events-none absolute start-3.5 text-foreground-subtle"
        aria-hidden="true"
      />
      <input
        type="search"
        name="q"
        autoFocus={autoFocus}
        placeholder={t('common.search')}
        className="w-full rounded-2xl border border-surface-border bg-surface-muted py-3 pe-4 ps-10 text-sm text-foreground placeholder:text-foreground-subtle transition-all focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-700/20"
        aria-label={t('common.search')}
      />
    </form>
  );
}
