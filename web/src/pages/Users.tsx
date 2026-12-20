import { useMemo, useState } from 'react'
import { useApp } from '../lib/store'
import { groups } from '../data'
import { MEMBER_STATUS_LABEL, ROLE_LABEL, ROLE_SCOPE } from '../types'
import type { RoleKey } from '../types'
import { Avatar, Badge, Button, Card } from '../components/ui'
import { Icon } from '../components/Icons'
import { PageHeader } from '../components/Layout'
import { faNum, timeAgo } from '../lib/format'

const PERMISSIONS: { key: string; label: string }[] = [
  { key: 'view_all', label: 'مشاهده گزارشهای همه گروهها' },
  { key: 'change_status', label: 'تغییر وضعیت گزارش' },
  { key: 'manage_group', label: 'تعریف و ویرایش گروه و محدوده' },
  { key: 'manage_user', label: 'دعوت و غیرفعالسازی کاربر' },
  { key: 'view_track', label: 'مشاهده مسیر حرکت اعضا' },
  { key: 'export', label: 'خروجی اکسل و PDF' },
  { key: 'settings', label: 'تنظیمات سامانه' },
]

const MATRIX: Record<RoleKey, boolean[]> = {
  owner: [true, true, true, true, true, true, true],
  group_admin: [true, true, true, false, true, true, false],
  supervisor: [true, false, false, false, true, true, false],
  member: [false, false, false, false, false, false, false],
}

const ROLE_COLORS: Record<RoleKey, string> = {
  owner: '#2563eb',
  group_admin: '#0891b2',
  supervisor: '#7c3aed',
  member: '#64748b',
}

export default function Users() {
  const { members, toast } = useApp()
  const [roleFilter, setRoleFilter] = useState<RoleKey | 'all'>('all')
  const [query, setQuery] = useState('')

  const list = useMemo(
    () =>
      members.filter((m) => {
        if (roleFilter !== 'all' && m.role !== roleFilter) return false
        if (query.trim() && !m.name.includes(query) && !m.device.includes(query)) return false
        return true
      }),
    [members, roleFilter, query],
  )

  const roleCounts = (role: RoleKey) => members.filter((m) => m.role === role).length

  return (
    <div className="page">
      <PageHeader
        title="کاربران و دسترسیها"
        subtitle="مدل دسترسی نقشمحور با سه سطح دسترسی: کل سامانه، گروه و خود کاربر"
        actions={
          <Button icon={<Icon name="plus" size={16} />} onClick={() => toast('فرم دعوت کاربر در نسخه بعدی فعال میشود', 'info')}>
            دعوت کاربر
          </Button>
        }
      />

      <div className="role-grid">
        {(Object.keys(ROLE_LABEL) as RoleKey[]).map((role) => (
          <Card key={role} className={`role-card ${roleFilter === role ? 'role-card--active' : ''}`}>
            <button className="role-card__btn" onClick={() => setRoleFilter(roleFilter === role ? 'all' : role)}>
              <span className="role-card__icon" style={{ background: `${ROLE_COLORS[role]}1a`, color: ROLE_COLORS[role] }}>
                <Icon name={role === 'owner' ? 'shieldCheck' : role === 'group_admin' ? 'users' : role === 'supervisor' ? 'eye' : 'userCheck'} size={20} />
              </span>
              <strong>{ROLE_LABEL[role]}</strong>
              <span className="role-card__scope">{ROLE_SCOPE[role]}</span>
              <span className="role-card__count">{faNum(roleCounts(role))} کاربر</span>
            </button>
          </Card>
        ))}
      </div>

      <Card title="ماتریس دسترسی" subtitle="تعیین سطح دسترسی هر نقش به قابلیتهای سامانه" flush>
        <div className="table-wrap">
          <table className="table table--matrix">
            <thead>
              <tr>
                <th>قابلیت</th>
                <th>مدیر کل</th>
                <th>مدیر گروه</th>
                <th>ناظر</th>
                <th>عضو تیم</th>
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((p, i) => (
                <tr key={p.key}>
                  <td>
                    <strong>{p.label}</strong>
                  </td>
                  {(Object.keys(ROLE_LABEL) as RoleKey[]).map((role) => (
                    <td key={role}>
                      {MATRIX[role][i] ? (
                        <span className="perm perm--yes">
                          <Icon name="check" size={14} />
                        </span>
                      ) : (
                        <span className="perm perm--no">
                          <Icon name="x" size={13} />
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        title="فهرست کاربران"
        subtitle={`${faNum(list.length)} کاربر نمایش داده میشود`}
        flush
        action={
          <div className="input-icon">
            <Icon name="search" size={15} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جستجوی نام یا دستگاه…" />
          </div>
        }
      >
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>کاربر</th>
                <th>نقش</th>
                <th>گروه</th>
                <th>وضعیت</th>
                <th>دستگاه</th>
                <th>آخرین حضور</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((m) => (
                <tr key={m.id}>
                  <td>
                    <span className="cell-person">
                      <Avatar name={m.name} color={ROLE_COLORS[m.role]} size={32} status={m.status} />
                      <div>
                        <strong>{m.name}</strong>
                        <span className="mono" dir="ltr">
                          {m.phone}
                        </span>
                      </div>
                    </span>
                  </td>
                  <td>
                    <Badge tone={m.role === 'owner' ? 'brand' : m.role === 'group_admin' ? 'cyan' : m.role === 'supervisor' ? 'violet' : 'neutral'}>
                      {ROLE_LABEL[m.role]}
                    </Badge>
                  </td>
                  <td className="text-muted">{groups.find((g) => g.id === m.groupId)?.short}</td>
                  <td>
                    <Badge tone={m.status === 'online' ? 'success' : m.status === 'idle' ? 'warning' : 'neutral'} dot>
                      {MEMBER_STATUS_LABEL[m.status]}
                    </Badge>
                  </td>
                  <td className="text-muted">{m.device}</td>
                  <td className="text-muted">{timeAgo(m.lastSeen)}</td>
                  <td>
                    <button className="iconbtn" aria-label="عملیات" onClick={() => toast('عملیات کاربر در نسخه بعدی فعال میشود', 'info')}>
                      <Icon name="more" size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <div className="table-empty">کاربری با این فیلترها یافت نشد.</div>}
        </div>
      </Card>
    </div>
  )
}
