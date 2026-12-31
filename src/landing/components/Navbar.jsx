import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';

export const INVITE_URL =
  'https://discord.com/oauth2/authorize?client_id=1506951744264077424&permissions=8&integration_type=0&scope=bot';
export const SUPPORT_URL = 'https://discord.gg/SmdUGNXjYv';

const NAV_LINKS = [
  { label: 'Commands', href: 'commands' },
  // { label: 'Pricing', href: '#plans' },
  { label: 'FAQ', href: 'faq' },
  { label: 'Docs', href: 'docs' },
  { label: 'Builder', href: 'builder' },
  { label: 'Team', href: 'developers' },
];

export default function Navbar({ tone = 'dark' }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 bottom-5 sm:top-5 sm:bottom-auto z-50 px-3 sm:px-6 pointer-events-none">
      <div className="mx-auto max-w-[44rem] pointer-events-auto">
        <div
          data-tone={tone}
          className="chameleon-pill relative rounded-full border backdrop-blur-xl shadow-[0_14px_40px_rgba(0,0,0,0.22)]"
          style={{
            backgroundColor: 'var(--pill-body)',
            borderColor: 'var(--pill-border)',
            color: 'var(--pill-ink)',
          }}
        >
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 sm:px-4">
            <a
              href="#top"
              aria-label="fade home"
              className="group inline-flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-full"
            >
              <img
                src={tone === 'dark' ? 'logo-dark.png' : 'logo.png'}
                alt=""
                className="h-5 w-5 object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <span className="text-[15.5px] font-semibold tracking-[-0.03em]">fade</span>
            </a>

            <nav aria-label="Main navigation" className="hidden sm:flex items-center gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="px-3 py-1.5 rounded-full text-[13.5px] font-medium opacity-75 transition-opacity hover:opacity-100"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-1.5">
              <a
                href={INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold tracking-[-0.015em] transition-transform hover:scale-[1.03]"
                style={{
                  backgroundColor: 'var(--pill-btn-bg)',
                  color: 'var(--pill-btn-fg)',
                }}
              >
                <span>Invite</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                className="inline-flex sm:hidden h-8 w-8 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--pill-border)' }}
              >
                {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-x-0 bottom-14 sm:top-14 sm:bottom-auto rounded-3xl border p-3 backdrop-blur-2xl shadow-2xl sm:hidden"
                style={{
                  backgroundColor: 'var(--pill-body)',
                  borderColor: 'var(--pill-border)',
                  color: 'var(--pill-ink)',
                }}
              >
                <div className="flex flex-col gap-1">
                  {NAV_LINKS.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-[15px] font-medium hover:bg-black/5"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-4 w-4 opacity-45" />
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
