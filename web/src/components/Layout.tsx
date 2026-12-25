import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Icon } from './Icons'
import type { IconName } from './Icons'
import { Avatar, Badge } from './ui'
import { useApp } from '../lib/store'
import { faNum } from '../lib/format'

const NAV: { path: string; label: string; icon: IconName; group: string }[] = [
  { path: '/', label: 'داشبورد', icon: 'grid', group: 'عملیات' },
  { path: '/map', label: 'نقشه زنده', icon: 'map', group: 'عملیات' },
  { path: '/reports', label: 'گزارش‌ها', icon: 'file', group: 'عملیات' },
  { path: '/groups', label: 'گروه‌ها و تیم‌ها', icon: 'users', group: 'سازمان' },
  { path: '/users', label: 'کاربران و دسترسی‌ها', icon: 'shield', group: 'سازمان' },
  { path: '/audit', label: 'لاگ ممیزی', icon: 'list', group: 'سازمان' },
  { path: '/mobile', label: 'اپلیکیشن موبایل', icon: 'smartphone', group: 'محصول' },
]

export const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'داشبورد عملیات', subtitle: 'نمای کلی موقعیت تیم‌ها و وضعیت گزارش‌ها' },
  '/map': { title: 'نقشه زنده', subtitle: 'موقعیت لحظه‌ای اعضا و محدوده‌های کاری' },
  '/reports': { title: 'گزارش‌ها', subtitle: 'چرخه وضعیت گزارش‌های عملیاتی' },
  '/groups': { title: 'گروه‌ها و تیم‌ها', subtitle: 'مدیریت تیم‌ها، اعضا و محدوده کاری' },
  '/users': { title: 'کاربران و دسترسی‌ها', subtitle: 'نقش‌ها، سطح دسترسی و وضعیت حساب' },
  '/audit': { title: 'لاگ ممیزی', subtitle: 'ردپای تمام رویدادهای حساس سامانه' },
  '/mobile': { title: 'اپلیکیشن موبایل', subtitle: 'طراحی رابط کاربری اندروید' },
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  )
}

function useRoute() {
  const [path, setPath] = useState(() => window.location.hash.replace(/^#/, '') || '/')
  useEffect(() => {
    const onChange = () => setPath(window.location.hash.replace(/^#/, '') || '/')
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return path
}

export function navigate(path: string) {
  window.location.hash = path
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="logo">
      <span className="logo__mark">
        <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
          <rect width="32" height="32" rx="9" fill="currentColor" opacity=".18" />
          <path
            d="M16 6.2c-4.3 0-7.8 3.5-7.8 7.8 0 5.9 7.8 11.8 7.8 11.8s7.8-5.9 7.8-11.8c0-4.3-3.5-7.8-7.8-7.8z"
            fill="currentColor"
            opacity=".95"
          />
          <circle cx="16" cy="13.8" r="3.1" fill="#fff" />
        </svg>
      </span>
      {!compact && (
        <span className="logo__text">
          <strong>تیم‌لوک</strong>
          <em>مدیریت مکان و تیم</em>
        </span>
      )}
    </div>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const path = useRoute()
  const { user, reports, logout, members, toast, mode, loading, loadError } = useApp()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const openReports = reports.filter((r) => r.status !== 'resolved' && r.status !== 'archived' && r.status !== 'rejected').length
  const onlineCount = members.filter((m) => m.status === 'online').length

  const meta = PAGE_META[path] ?? PAGE_META['/']

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(true)
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false)
        setNotifOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (paletteOpen) window.setTimeout(() => inputRef.current?.focus(), 30)
  }, [paletteOpen])

  const results = useMemo(() => {
    const q = query.trim()
    const pages = NAV.filter((n) => !q || n.label.includes(q))
    const people = members
      .filter((m) => !q || m.name.includes(q))
      .slice(0, 4)
      .map((m) => ({ kind: 'member' as const, label: m.name, hint: m.device, path: '/groups' }))
    const reps = reports
      .filter((r) => !q || r.title.includes(q) || r.code.includes(q))
      .slice(0, 5)
      .map((r) => ({ kind: 'report' as const, label: r.title, hint: r.code, path: '/reports' }))
    return { pages, people, reps }
  }, [query, members, reports])

  return (
    <div className="shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar--open' : ''}`}>
        <div className="sidebar__top">
          <Logo />
        </div>

        <nav className="nav">
          {['عملیات', 'سازمان', 'محصول'].map((group) => (
            <div className="nav__group" key={group}>
              <span className="nav__label">{group}</span>
              {NAV.filter((n) => n.group === group).map((item) => {
                const active = path === item.path
                return (
                  <a
                    key={item.path}
                    href={`#${item.path}`}
                    className={`nav__item ${active ? 'nav__item--active' : ''}`}
                    onClick={() => setMobileNav(false)}
                  >
                    <Icon name={item.icon} size={19} />
                    <span>{item.label}</span>
                    {item.path === '/reports' && openReports > 0 && (
                      <span className="nav__badge">{faNum(openReports)}</span>
                    )}
                    {item.path === '/map' && onlineCount > 0 && (
                      <span className="nav__live">
                        <i />
                        {faNum(onlineCount)}
                      </span>
                    )}
                  </a>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar__foot">
          <div className="sidebar__status">
            <span className={`pulse ${mode === 'live' && !loadError ? '' : 'pulse--muted'}`} />
            <div>
              <strong>{mode === 'live' ? 'متصل به API' : 'حالت نمایشی'}</strong>
              <em>
                {mode === 'live'
                  ? loadError
                    ? 'ارتباط برقرار نشد'
                    : loading
                      ? 'در حال به‌روزرسانی…'
                      : 'داده‌های زنده'
                  : 'داده‌های نمونه'}
              </em>
            </div>
          </div>
          {user && (
            <div className="sidebar__user">
              <Avatar name={user.name} color="#2563eb" size={38} status="online" />
              <div className="sidebar__user-text">
                <strong>{user.name}</strong>
                <span>{user.roleLabel}</span>
              </div>
              <button
                className="iconbtn iconbtn--dark"
                title="خروج"
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
              >
                <Icon name="logout" size={17} />
              </button>
            </div>
          )}
        </div>
      </aside>

      {mobileNav && <div className="sidebar-scrim" onClick={() => setMobileNav(false)} />}

      <div className="main">
        {loading && <div className="loading-bar" aria-hidden="true" />}
        <header className="topbar">
          <button className="iconbtn topbar__burger" onClick={() => setMobileNav(true)} aria-label="منو">
            <Icon name="menu" size={20} />
          </button>

          <button className="searchbox" onClick={() => setPaletteOpen(true)}>
            <Icon name="search" size={17} />
            <span>جستجو در گزارش‌ها، اعضا و بخش‌ها…</span>
            <kbd>Ctrl K</kbd>
          </button>

          <div className="topbar__left">
            <button
              className="iconbtn"
              title="اعلان‌ها"
              onClick={() => {
                setNotifOpen((v) => !v)
                if (!notifOpen) toast('۳ اعلان خوانده‌نشده دارید', 'info')
              }}
            >
              <Icon name="bell" size={19} />
              <span className="iconbtn__dot" />
            </button>
            <div className="topbar__divider" />
            <div className="topbar__user">
              <Avatar name={user?.name ?? 'مهمان'} color="#2563eb" size={34} />
              <div className="topbar__user-text">
                <strong>{user?.name}</strong>
                <span>{user?.roleLabel}</span>
              </div>
              <Icon name="chevronDown" size={16} />
            </div>
          </div>

          {notifOpen && (
            <div className="popover">
              <header className="popover__head">
                <strong>اعلان‌ها</strong>
                <Badge tone="danger">۳</Badge>
              </header>
              <ul className="notif-list">
                <li>
                  <span className="notif-list__icon notif-list__icon--danger">
                    <Icon name="alert" size={16} />
                  </span>
                  <div>
                    <strong>گزارش بحرانی جدید</strong>
                    <p>شناسایی موقعیت جعلی در تیم بازاریابی</p>
                    <em>۲۰ دقیقه پیش</em>
                  </div>
                </li>
                <li>
                  <span className="notif-list__icon notif-list__icon--warning">
                    <Icon name="wifiOff" size={16} />
                  </span>
                  <div>
                    <strong>قطع ارتباط دستگاه</strong>
                    <p>حسین عباسی بیش از ۳ ساعت است که موقعیت نفرستاده</p>
                    <em>۱ ساعت پیش</em>
                  </div>
                </li>
                <li>
                  <span className="notif-list__icon notif-list__icon--info">
                    <Icon name="battery" size={16} />
                  </span>
                  <div>
                    <strong>شارژ کم باتری</strong>
                    <p>دستگاه محمدرضا کریمی زیر ۳۵ درصد است</p>
                    <em>۲ ساعت پیش</em>
                  </div>
                </li>
              </ul>
            </div>
          )}
        </header>

        <main className="content">
          <div className="content__head">
            <div>
              <h1 className="page-title">{meta.title}</h1>
              <p className="page-sub">{meta.subtitle}</p>
            </div>
            <div className="content__chips">
              <span className="chip">
                <Icon name="clock" size={14} />
                به‌روزرسانی زنده
              </span>
              <span className="chip chip--live">
                <i />
                {faNum(onlineCount)} عضو آنلاین
              </span>
            </div>
          </div>
          {children}
        </main>
      </div>

      {paletteOpen && (
        <div className="overlay" onMouseDown={() => setPaletteOpen(false)}>
          <div className="palette" onMouseDown={(e) => e.stopPropagation()}>
            <div className="palette__search">
              <Icon name="search" size={18} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="نام عضو، کد گزارش یا نام بخش را بنویسید…"
              />
              <kbd>Esc</kbd>
            </div>
            <div className="palette__body">
              {results.pages.length > 0 && (
                <>
                  <span className="palette__label">بخش‌ها</span>
                  {results.pages.map((p) => (
                    <button
                      key={p.path}
                      className="palette__item"
                      onClick={() => {
                        navigate(p.path)
                        setPaletteOpen(false)
                        setQuery('')
                      }}
                    >
                      <Icon name={p.icon} size={17} />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </>
              )}
              {results.people.length > 0 && (
                <>
                  <span className="palette__label">اعضا</span>
                  {results.people.map((p) => (
                    <button
                      key={p.label}
                      className="palette__item"
                      onClick={() => {
                        navigate(p.path)
                        setPaletteOpen(false)
                        setQuery('')
                      }}
                    >
                      <Icon name="userCheck" size={17} />
                      <span>{p.label}</span>
                      <em>{p.hint}</em>
                    </button>
                  ))}
                </>
              )}
              {results.reps.length > 0 && (
                <>
                  <span className="palette__label">گزارش‌ها</span>
                  {results.reps.map((p) => (
                    <button
                      key={p.hint}
                      className="palette__item"
                      onClick={() => {
                        navigate(p.path)
                        setPaletteOpen(false)
                        setQuery('')
                      }}
                    >
                      <Icon name="file" size={17} />
                      <span>{p.label}</span>
                      <em>{p.hint}</em>
                    </button>
                  ))}
                </>
              )}
              {results.pages.length === 0 && results.people.length === 0 && results.reps.length === 0 && (
                <div className="palette__empty">موردی یافت نشد</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
