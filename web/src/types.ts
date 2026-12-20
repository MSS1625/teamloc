export type RoleKey = 'owner' | 'group_admin' | 'supervisor' | 'member'
export type MemberStatus = 'online' | 'idle' | 'offline'
export type ReportStatus =
  | 'new'
  | 'pending'
  | 'in_progress'
  | 'resolved'
  | 'rejected'
  | 'archived'
export type Priority = 'low' | 'normal' | 'high' | 'critical'
export type ReportType =
  | 'boundary'
  | 'stop'
  | 'attendance'
  | 'mock'
  | 'disconnect'
  | 'battery'
  | 'other'

export interface Group {
  id: string
  name: string
  short: string
  description: string
  color: string
  leaderId: string
  area: string
  zone: { lat: number; lng: number; radius: number }
}

export interface Member {
  id: string
  name: string
  phone: string
  role: RoleKey
  groupId: string
  status: MemberStatus
  battery: number
  accuracy: number
  speed: number
  lat: number
  lng: number
  lastSeen: string
  device: string
  color: string
}

export interface TimelineEvent {
  at: string
  actor: string
  action: string
  note?: string
}

export interface Report {
  id: string
  code: string
  title: string
  type: ReportType
  status: ReportStatus
  priority: Priority
  groupId: string
  reporterId: string
  assigneeId: string
  createdAt: string
  updatedAt: string
  lat: number
  lng: number
  description: string
  timeline: TimelineEvent[]
}

export interface AuditEntry {
  id: string
  at: string
  actor: string
  action: string
  target: string
  ip: string
  result: 'success' | 'denied'
}

export interface DayPoint {
  label: string
  count: number
}

export interface ActivityItem {
  id: string
  at: string
  actor: string
  text: string
  kind: 'report' | 'member' | 'system'
}

export const ROLE_LABEL: Record<RoleKey, string> = {
  owner: 'مدیر کل سامانه',
  group_admin: 'مدیر گروه',
  supervisor: 'ناظر',
  member: 'عضو تیم',
}

export const ROLE_SCOPE: Record<RoleKey, string> = {
  owner: 'کل سامانه',
  group_admin: 'گروه خود',
  supervisor: 'فقط خواندنی',
  member: 'فقط خودش',
}

export const STATUS_LABEL: Record<ReportStatus, string> = {
  new: 'جدید',
  pending: 'در انتظار بررسی',
  in_progress: 'در حال پیگیری',
  resolved: 'حل‌شده',
  rejected: 'ردشده',
  archived: 'بایگانی',
}

export const STATUS_ORDER: ReportStatus[] = [
  'new',
  'pending',
  'in_progress',
  'resolved',
  'rejected',
  'archived',
]

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: 'کم',
  normal: 'عادی',
  high: 'زیاد',
  critical: 'بحرانی',
}

export const TYPE_LABEL: Record<ReportType, string> = {
  boundary: 'خروج از محدوده مجاز',
  stop: 'توقف طولانی',
  attendance: 'عدم حضور در محل کار',
  mock: 'موقعیت جعلی',
  disconnect: 'قطع ارتباط',
  battery: 'شارژ کم باتری',
  other: 'سایر موارد',
}

export const MEMBER_STATUS_LABEL: Record<MemberStatus, string> = {
  online: 'آنلاین',
  idle: 'غیرفعال',
  offline: 'آفلاین',
}
