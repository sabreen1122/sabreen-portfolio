import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { navItems, profile } from '../data/site';
import { useActiveSection } from '../hooks/useActiveSection';
import { useScrolled } from '../hooks/useScrolled';
import { useTheme } from '../hooks/useTheme';

const sectionIds = navItems.map((n) => n.id);

export function Navbar() {
  const scrolled = useScrolled();
  const active = useActiveSection(sectionIds);
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const glass = scrolled || open;

  // Stay out of the way while the intro screen fills the view.
  const [onIntro, setOnIntro] = useState(() => Boolean(document.getElementById('intro')) && window.scrollY < window.innerHeight * 0.6);
  useEffect(() => {
    const check = () => {
      const intro = document.getElementById('intro');
      setOnIntro(intro ? intro.getBoundingClientRect().bottom > window.innerHeight * 0.4 : false);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);
  const hidden = onIntro && !open;

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={hidden ? { y: '-130%', opacity: 0 } : { y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      inert={hidden}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"
    >
      <nav
        aria-label="Main"
        className={`mx-auto flex h-14 max-w-[1200px] items-center justify-between rounded-full pr-2 pl-5 transition-[background-color,box-shadow,border-color] duration-500 ${
          glass
            ? 'border border-line/80 bg-raised/70 shadow-soft backdrop-blur-xl backdrop-saturate-150'
            : 'border border-transparent'
        }`}
      >
        <a href="#top" className="font-display text-lg font-bold tracking-tight" onClick={() => setOpen(false)}>
          {profile.firstName}
          <span className="text-warm">.</span>
          <span className="sr-only"> — back to top</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors ${
                    isActive ? 'text-fg' : 'text-muted hover:text-fg'
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-accent-soft"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggle}
            className="grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-fg"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ rotate: -60, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 60, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="grid place-items-center"
              >
                {theme === 'dark' ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
              </motion.span>
            </AnimatePresence>
          </button>
          <a href="#contact" className="btn btn-glow hidden h-10 min-h-10 bg-fg px-5 text-sm text-bg md:inline-flex">
            Let&apos;s talk
          </a>
          <button
            ref={menuButton}
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="grid size-10 place-items-center rounded-full transition-colors hover:bg-accent-soft md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="mx-auto mt-2 max-w-[1200px] origin-top rounded-3xl border border-line/80 bg-raised/90 p-3 shadow-lift backdrop-blur-xl md:hidden"
          >
            <ul className="flex flex-col">
              {navItems.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i }}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === item.id ? 'true' : undefined}
                    className={`flex min-h-12 items-center rounded-2xl px-4 font-display text-xl font-semibold ${
                      active === item.id ? 'bg-accent-soft text-fg' : 'text-fg/80'
                    }`}
                  >
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}
