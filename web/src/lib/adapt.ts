/**
 * Shapes returned by the API are flatter than the UI models: members carry a
 * nested `position`, reports expose `group_name` instead of a group id lookup.
 * Adapters keep the pages untouched — they only translate, never invent data.
 */
import type { ActivityItem, AuditEntry, Group, Member, Report, ReportStatus, TimelineEvent } from '../types'

export interface ApiGroup {
  id: number
  name: string
  short: string
  description: string
  color: string
  leader: number | null
  leader_name: string
  zone_lat: string | null
  zone_lng: string | null
  zone_radius: number
  member_count: number
}

export interface ApiMember {
  user_id: number
  name: string
  phone: string
  group_id: number
  group_name: string
  group_color: string
  role: string
  role_key: 'owner' | 'group_admin' | 'supervisor' | 'member'
  position: {
    lat: string
    lng: string
    accuracy: number
    speed: number
    battery: number
    status: string
    device?: string
    recorded_at: string
  } | null
}

export interface ApiReport {
  id: number
  code: string
  title: string
  type: Report['type']
  status: ReportStatus
  priority: Report['priority']
  group: number
  group_name: string
  group_color: string
  reporter: number
  reporter_name: string
  assignee: number | null
  assignee_name: string
  lat: string | null
  lng: string | null
  description: string
  created_at: string
  updated_at: string
  timeline?: {
    id: number
    at: string
    actor: number | null
    actor_name: string
    action: string
    note: string
  }[]
}

export interface ApiAudit {
  id: number
  at: string
  actor: number | null
  actor_name: string
  action: string
  target_type: string
  target_id: string
  target_label: string
  ip: string | null
  result: 'success' | 'denied'
  meta: Record<string, unknown>
}

export interface ApiActivity {
  at: string
  action: string
  target: string
  actor: string
}

export function adaptGroup(row: ApiGroup): Group {
  const lat = Number(row.zone_lat ?? 0)
  const lng = Number(row.zone_lng ?? 0)
  return {
    id: String(row.id),
    name: row.name,
    short: row.short || row.name,
    description: row.description,
    color: row.color || '#2563eb',
    leaderId: row.leader === null ? '' : String(row.leader),
    area: row.zone_radius ? `شعاع ${row.zone_radius} متر` : '',
    zone: { lat, lng, radius: row.zone_radius },
  }
}

export function adaptMember(row: ApiMember): Member {
  const position = row.position
  return {
    id: String(row.user_id),
    name: row.name,
    phone: row.phone,
    role: row.role_key,
    groupId: String(row.group_id),
    status: (position?.status as Member['status']) ?? 'offline',
    battery: position?.battery ?? 0,
    accuracy: position?.accuracy ?? 0,
    speed: position?.speed ?? 0,
    lat: Number(position?.lat ?? 0),
    lng: Number(position?.lng ?? 0),
    lastSeen: position?.recorded_at ?? '',
    device: position?.device ?? '',
    color: row.group_color || '#2563eb',
  }
}

export function adaptReport(row: ApiReport): Report {
  return {
    id: String(row.id),
    code: row.code,
    title: row.title,
    type: row.type,
    status: row.status,
    priority: row.priority,
    groupId: String(row.group),
    reporterId: row.reporter === null ? '' : String(row.reporter),
    assigneeId: row.assignee === null ? '' : String(row.assignee),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lat: Number(row.lat ?? 0),
    lng: Number(row.lng ?? 0),
    description: row.description,
    timeline: (row.timeline ?? []).map(
      (event): TimelineEvent => ({
        at: event.at,
        actor: event.actor_name || 'سیستم',
        action: event.action,
        note: event.note,
      }),
    ),
  }
}

export function adaptAudit(row: ApiAudit): AuditEntry {
  return {
    id: String(row.id),
    at: row.at,
    actor: row.actor_name || 'سیستم',
    action: row.action,
    target: row.target_label || row.target_id,
    ip: row.ip ?? '',
    result: row.result,
  }
}

export function adaptActivity(row: ApiActivity, index: number): ActivityItem {
  return {
    id: `live-${index}-${row.at}`,
    at: row.at,
    actor: row.actor,
    text: row.target ? `${row.action} — ${row.target}` : row.action,
    kind: 'report',
  }
}
