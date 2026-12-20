import { useEffect } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Icon } from './Icons'
import type { Priority, ReportStatus } from '../types'
import { PRIORITY_LABEL, STATUS_LABEL } from '../types'
import { initials } from '../lib/format'

export function Avatar({
  name,
  color,
  size = 36,
  status,
}: {
  name: string
  color: string
  size?: number
  status?: 'online' | 'idle' | 'offline'
}) {
  return (
    <span
      className="avatar"
      style={
        {
          width: size,
          height: size,
          background: `linear-gradient(140deg, ${color}, ${color}cc)`,
          fontSize: Math.round(size * 0.34),
        } as CSSProperties
      }
      title={name}
    >
      {initials(name)}
      {status && <span className={`avatar__dot avatar__dot--${status}`} />}
    </span>
  )
}

type Tone = 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'violet' | 'cyan'

export function Badge({ tone = 'neutral', children, dot }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={`badge badge--${tone}`}>
      {dot && <span className="badge__dot" />}
      {children}
    </span>
  )
}

const STATUS_TONE: Record<ReportStatus, Tone> = {
  new: 'brand',
  pending: 'warning',
  in_progress: 'violet',
  resolved: 'success',
  rejected: 'danger',
  archived: 'neutral',
}

export function StatusBadge({ status }: { status: ReportStatus }) {
  return (
    <Badge tone={STATUS_TONE[status]} dot>
      {STATUS_LABEL[status]}
    </Badge>
  )
}

const PRIORITY_TONE: Record<Priority, Tone> = {
  low: 'neutral',
  normal: 'info',
  high: 'warning',
  critical: 'danger',
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <Badge tone={PRIORITY_TONE[priority]}>{PRIORITY_LABEL[priority]}</Badge>
}

export function Card({
  title,
  subtitle,
  action,
  children,
  className = '',
  flush = false,
}: {
  title?: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  flush?: boolean
}) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="card__head">
          <div>
            {title && <h2 className="card__title">{title}</h2>}
            {subtitle && <p className="card__sub">{subtitle}</p>}
          </div>
          {action && <div className="card__action">{action}</div>}
        </header>
      )}
      <div className={flush ? 'card__body card__body--flush' : 'card__body'}>{children}</div>
    </section>
  )
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  ...rest
}: {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'soft'
  size?: 'sm' | 'md' | 'icon'
  icon?: ReactNode
  children?: ReactNode
  className?: string
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`btn btn--${variant} btn--${size} ${className}`} {...rest}>
      {icon}
      {children}
    </button>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  )
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = 560,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  width?: number
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="overlay" onMouseDown={onClose} role="presentation">
      <div
        className="modal"
        style={{ maxWidth: width }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="modal__head">
          <div>
            <h2 className="modal__title">{title}</h2>
            {subtitle && <p className="modal__sub">{subtitle}</p>}
          </div>
          <button className="iconbtn" onClick={onClose} aria-label="بستن">
            <Icon name="x" size={18} />
          </button>
        </header>
        <div className="modal__body">{children}</div>
        {footer && <footer className="modal__foot">{footer}</footer>}
      </div>
    </div>
  )
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  width = 460,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  subtitle?: ReactNode
  children: ReactNode
  width?: number
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="drawer-wrap">
      <div className="drawer-backdrop" onClick={onClose} role="presentation" />
      <aside className="drawer" style={{ width }} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : 'جزئیات'}>
        <header className="drawer__head">
          <div className="drawer__titles">
            <h2 className="drawer__title">{title}</h2>
            {subtitle && <div className="drawer__sub">{subtitle}</div>}
          </div>
          <button className="iconbtn" onClick={onClose} aria-label="بستن">
            <Icon name="x" size={18} />
          </button>
        </header>
        <div className="drawer__body">{children}</div>
      </aside>
    </div>
  )
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text?: string }) {
  return (
    <div className="empty">
      <div className="empty__icon">{icon}</div>
      <strong>{title}</strong>
      {text && <p>{text}</p>}
    </div>
  )
}

export function ToastStack({ toasts, onDismiss }: { toasts: { id: number; message: string; tone: string }[]; onDismiss: (id: number) => void }) {
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.tone}`} onClick={() => onDismiss(t.id)}>
          <span className="toast__mark">{t.tone === 'error' ? <Icon name="alert" size={16} /> : <Icon name="check" size={16} />}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  )
}
