import { useMemo, useState } from 'react'
import { useApp } from '../lib/store'
import { groups, memberById } from '../data'
import { MEMBER_STATUS_LABEL } from '../types'
import { Avatar, Badge, Button, Card, EmptyState } from '../components/ui'
import { Icon } from '../components/Icons'
import { MapView } from '../components/Map'
import { navigate, PageHeader } from '../components/Layout'
import { faNum, timeAgo } from '../lib/format'

export default function LiveMap() {
  const { members } = useApp()
  const [groupFilter, setGroupFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [followId, setFollowId] = useState<string | null>(null)
  const [zones, setZones] = useState(true)

  const list = useMemo(
    () =>
      members.filter((m) => {
        if (groupFilter !== 'all' && m.groupId !== groupFilter) return false
        if (statusFilter !== 'all' && m.status !== statusFilter) return false
        return true
      }),
    [members, groupFilter, statusFilter],
  )

  const selectedGroup = groupFilter === 'all' ? undefined : groups.find((g) => g.id === groupFilter)
  const online = members.filter((m) => m.status === 'online').length

  return (
    <div className="page page--map">
      <PageHeader
        title="نقشه زنده"
        subtitle="آخرین موقعیت دریافتی از دستگاه اعضا · به‌روزرسانی خودکار"
        actions={
          <>
            <Button
              variant={followId ? 'primary' : 'outline'}
              size="sm"
              icon={<Icon name="navigation" size={15} />}
              onClick={() => setFollowId(followId ? null : 'm-sara')}
            >
              {followId ? 'توقف دنبال کردن' : 'دنبال کردن نمونه'}
            </Button>
            <Button variant="ghost" size="sm" icon={<Icon name="download" size={15} />} onClick={() => setZones((z) => !z)}>
              {zones ? 'مخفی کردن محدوده' : 'نمایش محدوده'}
            </Button>
          </>
        }
      />

      <div className="map-layout">
        <Card flush className="map-panel">
          <MapView
            members={list}
            selectedId={selectedId}
            onSelect={(id) => setSelectedId(id || null)}
            followId={followId}
            zone={zones ? selectedGroup?.zone ?? groups[0].zone : undefined}
            height="calc(100vh - 250px)"
          />
          <div className="map-legend">
            <span>
              <i className="legend-dot legend-dot--online" />
              آنلاین
            </span>
            <span>
              <i className="legend-dot legend-dot--idle" />
              غیرفعال
            </span>
            <span>
              <i className="legend-dot legend-dot--offline" />
              آفلاین
            </span>
            <span>
              <i className="legend-dot legend-dot--zone" />
              محدوده کاری
            </span>
          </div>
        </Card>

        <aside className="map-side">
          <div className="map-side__filters">
            <select className="select select--sm" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
              <option value="all">همه گروهها</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            <select className="select select--sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">همه وضعیتها</option>
              <option value="online">آنلاین</option>
              <option value="idle">غیرفعال</option>
              <option value="offline">آفلاین</option>
            </select>
          </div>

          <div className="map-side__summary">
            <div>
              <strong>{faNum(online)}</strong>
              <span>آنلاین</span>
            </div>
            <div>
              <strong>{faNum(members.filter((m) => m.status === 'idle').length)}</strong>
              <span>غیرفعال</span>
            </div>
            <div>
              <strong>{faNum(members.filter((m) => m.status === 'offline').length)}</strong>
              <span>آفلاین</span>
            </div>
          </div>

          <div className="map-side__list">
            {list.map((m) => (
              <button
                key={m.id}
                className={`member-row ${selectedId === m.id ? 'member-row--active' : ''}`}
                onClick={() => setSelectedId(m.id === selectedId ? null : m.id)}
              >
                <Avatar name={m.name} color={m.color} size={36} status={m.status} />
                <div className="member-row__text">
                  <strong>{m.name}</strong>
                  <span>
                    {m.device} · دقت {faNum(m.accuracy)} متر
                  </span>
                </div>
                <div className="member-row__meta">
                  <span className={`battery-pill ${m.battery < 20 ? 'battery-pill--low' : ''}`}>{faNum(m.battery)}٪</span>
                  <em>{timeAgo(m.lastSeen)}</em>
                </div>
              </button>
            ))}
            {list.length === 0 && (
              <EmptyState icon={<Icon name="users" size={20} />} title="عضوی با این فیلتر پیدا نشد" />
            )}
          </div>

          <div className="map-side__foot">
            <Icon name="shieldCheck" size={16} />
            <span>موقعیت فقط با رضایت کاربر و در ساعات کاری ثبت میشود.</span>
          </div>
        </aside>
      </div>
    </div>
  )
}
