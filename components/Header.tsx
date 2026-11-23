'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { NAV_LINKS, SITE } from '@/lib/site';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

/**
 * Menu data is passed in by the (server) layout so the full tool registry and its page copy stay
 * out of the client bundle.
 */
export type MenuTool = { href: string; label: string; desc: string };
export type MenuGroup = { group: string; tools: MenuTool[] };
export type NavMenu = { label: string; tools: MenuTool[] };

function subscribeScroll(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => window.removeEventListener('scroll', onChange);
}

export function Header({ menus, groups }: { menus: NavMenu[]; groups: MenuGroup[] }) {
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const navRef = useRef<HTMLUListElement>(null);
  // Solid header once the page scrolls (translucent only while at the very top).
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 4, () => false);

  // Close everything on navigation (adjusting state during render, as React recommends, instead of in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setNavOpen(false);
    setOpen(null);
  }

  // Close the open dropdown on outside click / Escape (returning focus to its button).
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      const li = navRef.current?.querySelector(`[data-menu="${open}"]`);
      if (!li?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      navRef.current?.querySelector<HTMLButtonElement>(`[data-menu="${open}"] > button`)?.focus();
      setOpen(null);
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = (id: string) => setOpen((o) => (o === id ? null : id));
  const close = () => setOpen(null);
  const current = (href: string) => (pathname === href ? 'page' : undefined);
  const total = groups.reduce((n, g) => n + g.tools.length, 0);
  const links = NAV_LINKS.filter((l) => l.href !== '/');

  const toggleButton = (id: string, label: string, active: boolean) => (
    <button
      type="button"
      className={`nav-link menu-toggle${active ? ' is-active' : ''}`}
      aria-expanded={open === id}
      aria-controls={`menu-${id}`}
      onClick={() => toggle(id)}
    >
      {label} <Icon name="chevron" size={14} />
    </button>
  );

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label={`${SITE.name} home`}>
          <Logo />
        </Link>

        <nav className={`nav${navOpen ? ' is-open' : ''}`} id="site-nav" aria-label="Main">
          <ul className="nav-list" ref={navRef}>
            {menus.map((m) => {
              const id = m.label.toLowerCase();
              const wide = m.tools.length > 8;
              return (
                <li className="has-menu" data-menu={id} key={id}>
                  {toggleButton(id, m.label, m.tools.some((t) => t.href === pathname))}
                  <div className={`menu menu-small${wide ? ' menu-two-col' : ''}`} id={`menu-${id}`} hidden={open !== id}>
                    <ul>
                      {m.tools.map((t) => (
                        <li key={t.href}>
                          <Link className="menu-item menu-item-rich" href={t.href} aria-current={current(t.href)} onClick={close}>
                            <span className="menu-label">{t.label}</span>
                            <span className="menu-desc">{t.desc}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}

            <li className="has-menu has-mega" data-menu="tools">
              {toggleButton('tools', 'Tools', pathname === '/tools')}
              <div className="menu menu-mega" id="menu-tools" hidden={open !== 'tools'}>
                <div className="menu-groups">
                  {groups.map(({ group, tools }) => (
                    <div className="menu-group" key={group}>
                      <p className="menu-heading">{group}</p>
                      <ul>
                        {tools.map((t) => (
                          <li key={t.href}>
                            <Link className="menu-item" href={t.href} title={t.desc} aria-current={current(t.href)} onClick={close}>
                              {t.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <Link className="menu-all" href="/tools" onClick={close}>
                  Browse all {total} tools <Icon name="arrow-right" size={14} />
                </Link>
              </div>
            </li>

            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="nav-link" aria-current={current(l.href)}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <ThemeToggle />
          <button
            type="button"
            className="btn-icon nav-toggle"
            aria-label={navOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={navOpen}
            aria-controls="site-nav"
            onClick={() => setNavOpen((o) => !o)}
          >
            <Icon name="menu" size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
