import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { AuditEntry, Member, Report, ReportStatus, RoleKey } from '../types'
import { activity, auditLog as seedAudit, members as seedMembers, reports as seedReports } from '../data'

export interface SessionUser {
  name: string
  role: RoleKey
  roleLabel: string
  initials: string
  phone: string
}

export interface ToastItem {
  id: number
  message: string
  tone: 'success' | 'error' | 'info'
}

interface AppContextValue {
  user: SessionUser | null
  login: (phone: string, password: string) => boolean
  logout: () => void
  reports: Report[]
  members: Member[]
  audit: AuditEntry[]
  activityFeed: typeof activity
  setStatus: (id: string, status: ReportStatus) => void
  addReport: (input: { title: string; type: Report['type']; priority: Report['priority']; groupId: string; description: string }) => void
  toasts: ToastItem[]
  toast: (message: string, tone?: ToastItem['tone']) => void
  dismissToast: (id: number) => void
}

const AppContext = createContext<AppContextValue | null>(null)

const SESSION_KEY = 'teamloc.session'

let toastSeq = 1

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY)
      return raw ? (JSON.parse(raw) as SessionUser) : null
    } catch {
      return null
    }
  })
  const [reports, setReports] = useState<Report[]>(seedReports)
  const [members] = useState<Member[]>(seedMembers)
  const [audit, setAudit] = useState<AuditEntry[]>(seedAudit)
  const [toasts, setToasts] = useState<ToastItem[]>([])

  useEffect(() => {
    document.documentElement.dataset.auth = user ? 'true' : 'false'
  }, [user])

  const dismissToast = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback((message: string, tone: ToastItem['tone'] = 'success') => {
    const id = toastSeq++
    setToasts((list) => [...list.slice(-3), { id, message, tone }])
    window.setTimeout(() => dismissToast(id), 3800)
  }, [dismissToast])

  const login = useCallback(
    (phone: string, password: string) => {
      if (!phone.trim() || !password.trim()) {
        toast('شماره موبایل و رمز عبور را وارد کنید', 'error')
        return false
      }
      const session: SessionUser = {
        name: 'امیرحسین رضایی',
        role: 'owner',
        roleLabel: 'مدیر کل سامانه',
        initials: 'ا ر',
        phone: phone.trim(),
      }
      setUser(session)
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session))
      } catch {
        /* ignore */
      }
      toast('ورود موفق — خوش آمدید')
      return true
    },
    [toast],
  )

  const logout = useCallback(() => {
    setUser(null)
    try {
      localStorage.removeItem(SESSION_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  const setStatus = useCallback(
    (id: string, status: ReportStatus) => {
      setReports((list) =>
        list.map((r) =>
          r.id === id
            ? {
                ...r,
                status,
                updatedAt: new Date().toISOString(),
                timeline: [
                  ...r.timeline,
                  {
                    at: new Date().toISOString(),
                    actor: 'امیرحسین رضایی',
                    action: `تغییر وضعیت به «${status}»`,
                  },
                ],
              }
            : r,
        ),
      )
      const entry: AuditEntry = {
        id: `a-live-${Date.now()}`,
        at: new Date().toISOString(),
        actor: 'امیرحسین رضایی',
        action: 'تغییر وضعیت گزارش',
        target: reports.find((r) => r.id === id)?.code ?? id,
        ip: '5.112.34.21',
        result: 'success',
      }
      setAudit((list) => [entry, ...list])
      toast('وضعیت گزارش به‌روزرسانی شد')
    },
    [reports, toast],
  )

  const addReport = useCallback(
    (input: { title: string; type: Report['type']; priority: Report['priority']; groupId: string; description: string }) => {
      const now = new Date().toISOString()
      const nextNumber = 1419 + reports.length
      const newReport: Report = {
        id: `r-live-${Date.now()}`,
        code: `RPT-${nextNumber}`,
        title: input.title,
        type: input.type,
        status: 'new',
        priority: input.priority,
        groupId: input.groupId,
        reporterId: 'm-amir',
        assigneeId: 'm-amir',
        createdAt: now,
        updatedAt: now,
        lat: 35.7521,
        lng: 51.3981,
        description: input.description,
        timeline: [{ at: now, actor: 'امیرحسین رضایی', action: 'گزارش ایجاد شد' }],
      }
      setReports((list) => [newReport, ...list])
      toast('گزارش جدید ثبت شد')
    },
    [reports, toast],
  )

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      login,
      logout,
      reports,
      members,
      audit,
      activityFeed: activity,
      setStatus,
      addReport,
      toasts,
      toast,
      dismissToast,
    }),
    [user, login, logout, reports, members, audit, setStatus, addReport, toasts, toast, dismissToast],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
