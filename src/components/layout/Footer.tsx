import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Facebook, Instagram, Twitter, Phone, Mail } from 'lucide-react';

import Logo from '@/components/ui/Logo';

export default function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  const serviceLinks = [
    { to: '/faq', label: t('footer.faq') },
    { to: '/contact', label: t('footer.contactUs') },
    { to: '/return-policy', label: t('footer.returnPolicy') },
    { to: '/privacy', label: t('footer.privacyPolicy') },
    { to: '/terms', label: t('footer.terms') },
  ];

  return (
    <footer className="border-t border-surface-border bg-surface-muted">
      {/* Compact Horizontal Main Row */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          {/* Brand & Socials */}
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex shrink-0 items-center rounded-lg"
              aria-label={t('common.appName')}
            >
              <Logo size="md" showText={false} />
              <span className="sr-only">{t('common.appName')}</span>
            </Link>

            <div className="flex items-center gap-2">
              {[
                { Icon: Facebook, href: '#', label: 'Facebook' },
                { Icon: Instagram, href: '#', label: 'Instagram' },
                { Icon: Twitter, href: '#', label: 'Twitter / X' },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-surface-border bg-white text-foreground-muted transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Customer Service Links — Horizontal */}
          <nav
            aria-label={t('footer.customerService')}
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5"
          >
            {serviceLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-xs sm:text-sm font-medium text-foreground-muted transition-colors hover:text-brand-700"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Contact & COD Pill — Horizontal */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <a
              href="tel:+201110891114"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-foreground-muted transition-colors hover:text-brand-700"
            >
              <Phone size={14} className="shrink-0 text-brand-700" />
              <span dir="ltr">+20 111 089 1114</span>
            </a>

            <a
              href="mailto:info@alqudsmarket.ps"
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-foreground-muted transition-colors hover:text-brand-700"
            >
              <Mail size={14} className="shrink-0 text-brand-700" />
              <span>info@alqudsmarket.ps</span>
            </a>

            <div className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 border border-brand-200/70 px-2.5 py-1">
              <span className="text-sm">💵</span>
              <span className="text-xs font-semibold text-brand-800">
                {t('common.cashOnDelivery')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Slim Bottom Copyright Bar */}
      <div className="border-t border-surface-border/80">
        <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-3 sm:px-6 lg:px-8">
          <p className="text-xs text-foreground-subtle text-center">
            &copy; {currentYear} {t('common.appName')} — {t('footer.allRightsReserved')}
          </p>
        </div>
      </div>
    </footer>
  );
}
