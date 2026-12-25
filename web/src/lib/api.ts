/**
 * Thin HTTP client for the Django API.
 *
 * When `VITE_API_URL` is set the app runs in live mode and every read/write goes
 * to `/api/v1/`. When it is absent the app keeps using the bundled mock data, so
 * the single-file demo build stays fully offline.
 *
 * The client unwraps paginated list responses (`{count, next, previous, results}`)
 * so callers always receive a plain array.
 */
import type { ApiAudit, ApiGroup, ApiMember, ApiReport } from './adapt'

const RAW_BASE = import.meta.env.VITE_API_URL ?? ''
export const isLive = RAW_BASE.trim().length > 0
export const API_BASE = RAW_BASE.replace(/\/+$/, '')

const TOKEN_KEY = 'teamloc.token'
const SESSION_KEY = 'teamloc.session'

export class ApiError extends Error {
  status: number
  detail: string

  constructor(status: number, detail: string) {
    super(detail)
    this.status = status
    this.detail = detail
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* storage unavailable (private mode) */
  }
}

export function getSession(): unknown {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

type Paginated<T> = { count: number; next: string | null; previous: string | null; results: T[] }

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) ?? {}),
  }
  const token = getToken()
  if (token) headers.Authorization = `Token ${token}`

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(0, 'ارتباط با سرور برقرار نشد')
  }

  if (response.status === 401 && path !== '/auth/login/') {
    setToken(null)
  }
  if (!response.ok) {
    let detail = 'درخواست ناموفق بود'
    try {
      const body = await response.json()
      if (typeof body.detail === 'string') detail = body.detail
      else if (typeof body.status === 'string') detail = body.status
      else if (Array.isArray(body.non_field_errors)) detail = body.non_field_errors[0]
      else {
        const first = Object.values(body)[0]
        detail = Array.isArray(first) ? String(first[0]) : String(first ?? detail)
      }
    } catch {
      /* keep the default message */
    }
    throw new ApiError(response.status, detail)
  }
  if (response.status === 204) return null as T
  return (await response.json()) as T
}

function unwrap<T>(payload: T | Paginated<T>): T[] {
  if (Array.isArray(payload)) return payload
  const maybe = payload as Paginated<T>
  if (maybe && Array.isArray(maybe.results)) return maybe.results
  return []
}

export interface ApiUser {
  id: number
  phone: string
  full_name: string
  role: string
  is_superuser: boolean
}

export const api = {
  login(phone: string, password: string) {
    return request<{ token: string; user: ApiUser }>('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    })
  },

  async logout() {
    await request<null>('/auth/logout/', { method: 'POST' })
  },

  me() {
    return request<{ user: ApiUser }>('/me/')
  },

  async groups(): Promise<ApiGroup[]> {
    return unwrap(await request('/groups/?page_size=200'))
  },

  async members(): Promise<ApiMember[]> {
    return unwrap(await request('/members/'))
  },

  async reports(query = ''): Promise<ApiReport[]> {
    return unwrap(await request(`/reports/${query ? `?${query}` : ''}`))
  },

  report(id: string | number): Promise<ApiReport> {
    return request(`/reports/${id}/`)
  },

  async setStatus(id: string | number, status: string, note = ''): Promise<ApiReport> {
    return request(`/reports/${id}/status/`, {
      method: 'POST',
      body: JSON.stringify({ status, note }),
    })
  },

  createReport(payload: Record<string, unknown>): Promise<ApiReport> {
    return request('/reports/', { method: 'POST', body: JSON.stringify(payload) })
  },

  async audit(limit = 60): Promise<ApiAudit[]> {
    return unwrap(await request(`/audit/?limit=${limit}`))
  },

  async dashboard(): Promise<{
    online_members: number
    open_reports: number
    coverage: number
    avg_battery: number
    status_counts: { status: string; label: string; count: number }[]
    recent_activity: { at: string; action: string; target: string; actor: string }[]
  }> {
    return request('/dashboard/')
  },
}
