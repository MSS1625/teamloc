import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { ActivityItem, AuditEntry, Group, Member, Report, ReportStatus, RoleKey } from '../types'
import {
  activity as seedActivity,
  auditLog as seedAudit,
  bindLiveData,
  groups as seedGroups,
  members as seedMembers,
  reports as seedReports,
} from '../data'
import { ApiError, api, getSession, isLive, setToken } from './api'
import { adaptActivity, adaptAudit, adaptGroup, adaptMember, adaptReport } from './adapt'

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

type Mode = 'live' | 'mock'

interface AppContextValue {
  user: SessionUser | null
  mode: Mode
  loading: boolean
  loadError: string
  login: (phone: string, password: string) => Promise<boolean>
  logout: () => void
  groups: Group[]
  reports: Report[]
  members: Member[]
  audit: AuditEntry[]
  activityFeed: ActivityItem[]
  refresh: () => Promise<void>
  refreshReport: (id: string) => Promise<void>
  setStatus: (id: string, status: ReportStatus, note?: string) => Promise<void>
  addReport: (input: {
    title: string
    type: Report['type']
    priority: Report['priority']
    groupId: string
    description: string
  }) => Promise<void>
  toasts: ToastItem[]
  toast: (message: string, tone?: ToastItem['tone']) => void
  dismissToast: (id: number) => void
}

const AppContext = createContext<AppContextValue | null>(null)

const SESSION_KEY = 'teamloc.session'

let toastSeq = 1

function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join(' ')
}

function readSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as SessionUser) : null
  } catch {
    return null
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => readSession())
  const [groups, setGroups] = useState<Group[]>(seedGroups)
  const [members, setMembers] = useState<Member[]>(seedMembers)
  const [reports, setReports] = useState<Report[]>(seedReports)
  const [audit, setAudit] = useState<AuditEntry[]>(seedAudit)
  const [activityFeed, setActivityFeed] = useState<ActivityItem[]>(seedActivity)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')

  const mode: Mode = isLive ? 'live' : 'mock'

  // Keep the lookup helpers used by the pages pointed at the current arrays.
  useEffect(() => {
    bindLiveData({ members, groups, reports })
  }, [members, groups, reports])

  useEffect(() => {
    document.documentElement.dataset.auth = user ? 'true' : 'false'
    document.documentElement.dataset.mode = mode
  }, [user, mode])

  const dismissToast = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'success') => {
      const id = toastSeq++
      setToasts((list) => [...list.slice(-3), { id, message, tone }])
      window.setTimeout(() => dismissToast(id), 3800)
    },
    [dismissToast],
  )

  const refresh = useCallback(async () => {
    if (!isLive) return
    setLoading(true)
    setLoadError('')
    try {
      const [groupRows, memberRows, reportRows, auditRows, dashboard] = await Promise.all([
        api.groups(),
        api.members(),
        api.reports(),
        api.audit(60),
        api.dashboard(),
      ])
      setGroups(groupRows.map(adaptGroup))
      setMembers(memberRows.map(adaptMember))
      setReports(reportRows.map(adaptReport))
      setAudit(auditRows.map(adaptAudit))
      setActivityFeed((dashboard.recent_activity ?? []).map(adaptActivity))
    } catch (error) {
      const message = error instanceof ApiError ? error.detail : 'بارگذاری داده ناموفق بود'
      setLoadError(message)
      toast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [toast])

  // Load the live dataset once a session exists (also after a reload).
  useEffect(() => {
    if (isLive && user) void refresh()
  }, [user, refresh])

  const login = useCallback(
    async (phone: string, password: string) => {
      if (!phone.trim() || !password.trim()) {
        toast('شماره موبایل و رمز عبور را وارد کنید', 'error')
        return false
      }
      if (isLive) {
        try {
          const response = await api.login(phone.trim(), password)
          setToken(response.token)
          const session: SessionUser = {
            name: response.user.full_name,
            role: response.user.is_superuser ? 'owner' : 'member',
            roleLabel: response.user.role,
            initials: initialsOf(response.user.full_name),
            phone: response.user.phone,
          }
          setUser(session)
          try {
            localStorage.setItem(SESSION_KEY, JSON.stringify(session))
          } catch {
            /* ignore */
          }
          toast('ورود موفق — خوش آمدید')
          return true
        } catch (error) {
          const message = error instanceof ApiError ? error.detail : 'ورود ناموفق بود'
          toast(message, 'error')
          return false
        }
      }

      if (!/^09\d{9}$/.test(phone.trim())) {
        toast('شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد', 'error')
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
    if (isLive) void api.logout()
    setToken(null)
    setUser(null)
    try {
      localStorage.removeItem(SESSION_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  const refreshReport = useCallback(
    async (id: string) => {
      if (!isLive) return
      try {
        const row = await api.report(id)
        setReports((list) => list.map((r) => (r.id === String(row.id) ? adaptReport(row) : r)))
      } catch {
        /* the list row stays usable without the detail payload */
      }
    },
    [],
  )

  const setStatus = useCallback(
    async (id: string, status: ReportStatus, note = '') => {
      if (isLive) {
        try {
          const row = await api.setStatus(id, status, note)
          setReports((list) => list.map((r) => (r.id === String(row.id) ? adaptReport(row) : r)))
          toast('وضعیت گزارش به‌روزرسانی شد')
          void refresh()
          return
        } catch (error) {
          const message = error instanceof ApiError ? error.detail : 'تغییر وضعیت ناموفق بود'
          toast(message, 'error')
          return
        }
      }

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
    [reports, toast, refresh],
  )

  const addReport = useCallback(
    async (input: {
      title: string
      type: Report['type']
      priority: Report['priority']
      groupId: string
      description: string
    }) => {
      if (isLive) {
        try {
          const row = await api.createReport({
            title: input.title,
            type: input.type,
            priority: input.priority,
            group: Number(input.groupId),
            description: input.description,
          })
          setReports((list) => [adaptReport(row), ...list])
          toast('گزارش جدید ثبت شد')
          void refresh()
          return
        } catch (error) {
          const message = error instanceof ApiError ? error.detail : 'ثبت گزارش ناموفق بود'
          toast(message, 'error')
          return
        }
      }

      const now = new Date().toISOString()
      const newReport: Report = {
        id: `r-live-${Date.now()}`,
        code: `RPT-${1419 + reports.length}`,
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
    [reports, toast, refresh],
  )

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      mode,
      loading,
      loadError,
      login,
      logout,
      groups,
      reports,
      members,
      audit,
      activityFeed,
      refresh,
      refreshReport,
      setStatus,
      addReport,
      toasts,
      toast,
      dismissToast,
    }),
    [
      user,
      mode,
      loading,
      loadError,
      login,
      logout,
      groups,
      reports,
      members,
      audit,
      activityFeed,
      refresh,
      refreshReport,
      setStatus,
      addReport,
      toasts,
      toast,
      dismissToast,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

export { getSession }
