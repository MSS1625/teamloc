import { useMemo, useState } from 'react'
import { useApp } from '../lib/store'
import { navigate } from '../components/Layout'
import { Avatar, Badge, Button, Card, EmptyState } from '../components/ui'
import { Icon } from '../components/Icons'
import { MapView } from '../components/Map'
import { AreaChart, BarChart, DonutChart, Ring, Sparkline } from '../components/charts'
import { groupById, memberById, statusCounts } from '../data'
import { STATUS_LABEL, STATUS_ORDER } from '../types'
import type { ReportStatus } from '../types'
import { faNum, faNumFixed, faTime, timeAgo } from '../lib/format'

const STATUS_COLORS: Record<ReportStatus, string> = {
  new: '#2563eb',
  pending: '#f59e0b',
  in_progress: '#8b5cf6',
  resolved: '#10b981',
  rejected: '#ef4444',
  archived: '#94a3b8',
}

export default function Dashboard() {
  const { reports, members, activityFeed, groups } = useApp()
  const [followId, setFollowId] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)

  const counts = useMemo(() => statusCounts(), [reports])
  const online = members.filter((m) => m.status === 'online')
  const idle = members.filter((m) => m.status === 'idle')
  const offline = members.filter((m) => m.status === 'offline')
  const openReports = reports.filter((r) => ['new', 'pending', 'in_progress'].includes(r.status))
  const critical = reports.filter((r) => r.priority === 'critical').length
  const avgBattery = Math.round(members.reduce((s, m) => s + m.battery, 0) / Math.max(1, members.length))
  const located = members.filter((m) => m.lat || m.lastSeen)
  const coverage = located.length ? Math.round((online.length / located.length) * 1000) / 10 : 0
  const accurate = located.filter((m) => m.accuracy > 0 && m.accuracy <= 50).length
  const dailySeries = useMemo(() => {
    const dayMs = 24 * 60 * 60 * 1000
    const buckets = Array.from({ length: 14 }, (_, i) => {
      const date = new Date(Date.now() - (13 - i) * dayMs)
      return { label: String(date.getDate()), count: 0 }
    })
    for (const report of reports) {
      const age = Math.floor((Date.now() - new Date(report.createdAt).getTime()) / dayMs)
      const index = 13 - age
      if (index >= 0 && index < 14) buckets[index].count += 1
    }
    return buckets
  }, [reports])

  const donutData = STATUS_ORDER.map((key) => ({ key, value: counts[key], color: STATUS_COLORS[key] })).filter(
    (d) => d.value > 0,
  )

  const batterySeries = [72, 68, 66, 61, 63, 58, 54, 51, 49, 47, 44, 42, 41, 39, 37, 34, 33, 31, 29, 27]
  const latencySeries = [4.2, 3.8, 4.6, 3.4, 3.9, 3.2, 3.6, 3.1, 3.8, 4.1, 3.5, 3.3]

  return (
    <div className="page">
      <div className="stat-grid">
        <Card className="stat">
          <div className="stat__top">
            <span className="stat__icon stat__icon--brand">
              <Icon name="users" size={20} />
            </span>
            <span className="stat__delta stat__delta--up">
              <Icon name="trendingUp" size={14} />
              {faNum(6)}٪
            </span>
          </div>
          <strong className="stat__value">{faNum(online.length)}</strong>
          <span className="stat__label">عضو آنلاین</span>
          <div className="stat__spark">
            <Sparkline data={[12, 14, 11, 15, 16, 14, 17, 16, 18, 17, 19, 18, 20, 19]} color="#10b981" />
          </div>
          <span className="stat__foot">
            از {faNum(members.length)} عضو · {faNum(idle.length)} غیرفعال · {faNum(offline.length)} آفلاین
          </span>
        </Card>

        <Card className="stat">
          <div className="stat__top">
            <span className="stat__icon stat__icon--warn">
              <Icon name="alert" size={20} />
            </span>
            <span className="stat__delta stat__delta--down">
              <Icon name="trendingDown" size={14} />
              {faNum(2)} مورد
            </span>
          </div>
          <strong className="stat__value">{faNum(openReports.length)}</strong>
          <span className="stat__label">گزارش باز</span>
          <div className="stat__bars">
            {STATUS_ORDER.slice(0, 4).map((s) => (
              <span key={s} className="stat__bar" style={{ background: STATUS_COLORS[s], width: `${(counts[s] / Math.max(1, reports.length)) * 100}%` }} />
            ))}
          </div>
          <span className="stat__foot">{faNum(critical)} گزارش بحرانی در انتظار اقدام</span>
        </Card>

        <Card className="stat">
          <div className="stat__top">
            <span className="stat__icon stat__icon--cyan">
              <Icon name="target" size={20} />
            </span>
            <span className="stat__delta stat__delta--up">{faNum(0.6)}٪ بهبود</span>
          </div>
          <strong className="stat__value">{faNum(coverage)}٪</strong>
          <span className="stat__label">پوشش موقعیت</span>
          <div className="stat__spark">
            <Sparkline data={[88, 90, 91, 89, 92, 93, 92, 94, 95, 94, 96, 96.4]} color="#0891b2" />
          </div>
          <span className="stat__foot">میانگین ۷ روز گذشته · هدف ۹۵٪</span>
        </Card>

        <Card className="stat">
          <div className="stat__top">
            <span className="stat__icon stat__icon--success">
              <Icon name="battery" size={20} />
            </span>
            <span className="stat__delta stat__delta--up">{faNum(3)}٪ بهبود</span>
          </div>
          <strong className="stat__value">{faNum(avgBattery)}٪</strong>
          <span className="stat__label">شارژ میانگین باتری</span>
          <div className="stat__spark">
            <Sparkline data={batterySeries} color="#f59e0b" />
          </div>
          <span className="stat__foot">مصرف میانگین ۴٫۲٪ در ساعت</span>
        </Card>
      </div>

      <div className="grid grid--main">
        <Card
          title="نقشه زنده تیم‌ها"
          subtitle="موقعیت آخرین ارسال اعضا · به‌روزرسانی هر ۳۰ ثانیه"
          action={
            <Button variant="ghost" size="sm" icon={<Icon name="external" size={15} />} onClick={() => navigate('/map')}>
              مشاهده کامل
            </Button>
          }
          flush
          className="card--map"
        >
          <MapView
            members={members}
            selectedId={selected}
            onSelect={(id) => setSelected(id || null)}
            followId={followId}
            height={330}
            zone={groups[0]?.zone}
            showControls={false}
          />
        </Card>

        <Card title="گزارش‌ها بر اساس وضعیت" subtitle={`${faNum(reports.length)} گزارش در جریان`} className="card--donut">
          <DonutChart data={donutData} size={150} thickness={18} centerLabel="گزارش" />
        </Card>
      </div>

      <div className="grid grid--three">
        <Card title="گزارش‌های ۱۴ روز گذشته" subtitle="تعداد گزارش‌های ثبت‌شده در هر روز" className="card--wide">
          <BarChart data={dailySeries} />
        </Card>

        <Card title="وضعیت اتصال" subtitle="تأخیر ارسال موقعیت (ثانیه)">
          <div className="metric-row">
            <div>
              <span className="metric-label">میانگین</span>
              <strong className="metric-value">{faNum(3.8)}</strong>
            </div>
            <div>
              <span className="metric-label">p95</span>
              <strong className="metric-value">{faNum(4.9)}</strong>
            </div>
            <div>
              <span className="metric-label">هدف</span>
              <strong className="metric-value metric-value--muted">{faNum(5)}</strong>
            </div>
          </div>
          <AreaChart data={latencySeries} height={80} />
          <span className="hint-line">
            <Icon name="check" size={14} /> در بودجه عملکردی تعریف‌شده قرار دارد
          </span>
        </Card>

        <Card title="سلامت دستگاهها" subtitle="۵ دستگاه با کمترین شارژ">
          <ul className="mini-list">
            {members
              .filter((m) => m.battery > 0)
              .sort((a, b) => a.battery - b.battery)
              .slice(0, 5)
              .map((m) => (
                <li key={m.id}>
                  <Avatar name={m.name} color={m.color} size={30} />
                  <div className="mini-list__text">
                    <strong>{m.name}</strong>
                    <span>{m.device || 'دستگاه ثبت نشده'}</span>
                  </div>
                  <span className={`battery-pill ${m.battery < 20 ? 'battery-pill--low' : ''}`}>{faNum(m.battery)}٪</span>
                </li>
              ))}
          </ul>
        </Card>
      </div>

      <div className="grid grid--two">
        <Card title="آخرین گزارش‌ها" subtitle="به‌ترتیب زمان ثبت" action={<Button variant="ghost" size="sm" onClick={() => navigate('/reports')}>همه گزارش‌ها</Button>}>
          <ul className="report-list">
            {reports.slice(0, 5).map((r) => (
              <li key={r.id}>
                <span className="report-list__mark" style={{ background: STATUS_COLORS[r.status] }} />
                <div className="report-list__text">
                  <strong>{r.title}</strong>
                  <span>
                    {r.code} · {groupById(r.groupId)?.name} · {faTime(r.createdAt)}
                  </span>
                </div>
                <Badge tone={r.status === 'resolved' ? 'success' : r.status === 'rejected' ? 'danger' : r.priority === 'critical' ? 'danger' : 'neutral'}>
                  {STATUS_LABEL[r.status]}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="فعالیت اخیر" subtitle="رویدادهای زنده سامانه">
          <ul className="feed">
            {activityFeed.map((item) => (
              <li key={item.id}>
                <span className={`feed__dot feed__dot--${item.kind}`} />
                <div>
                  <p>
                    <strong>{item.actor}</strong> {item.text}
                  </p>
                  <em>{timeAgo(item.at)}</em>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card
        title="وضعیت گروه‌ها"
        subtitle="تعداد اعضای آنلاین و گزارش‌های باز هر تیم"
        flush
      >
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>گروه</th>
                <th>مدیر گروه</th>
                <th>اعضا</th>
                <th>آنلاین</th>
                <th>گزارش باز</th>
                <th>آخرین ارسال</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => {
                const gid = group.id
                const groupMembers = members.filter((m) => m.groupId === gid)
                const groupOnline = groupMembers.filter((m) => m.status === 'online').length
                const groupOpen = reports.filter((r) => r.groupId === gid && ['new', 'pending', 'in_progress'].includes(r.status)).length
                const leader = memberById(group.leaderId)
                const latest = groupMembers.reduce((max, m) => (new Date(m.lastSeen) > new Date(max) ? m.lastSeen : max), groupMembers[0]?.lastSeen ?? '')
                return (
                  <tr key={gid}>
                    <td>
                      <span className="cell-group">
                        <i style={{ background: group.color }} />
                        <strong>{group.name}</strong>
                      </span>
                    </td>
                    <td>{leader?.name ?? '—'}</td>
                    <td>{faNum(groupMembers.length)}</td>
                    <td>
                      <Badge tone={groupOnline > 0 ? 'success' : 'neutral'} dot>
                        {faNum(groupOnline)} از {faNum(groupMembers.length)}
                      </Badge>
                    </td>
                    <td>
                      <span className={groupOpen > 0 ? 'text-warn strong' : 'text-muted'}>{faNum(groupOpen)}</span>
                    </td>
                    <td className="text-muted">{timeAgo(latest)}</td>
                    <td>
                      <Button variant="ghost" size="sm" onClick={() => navigate('/groups')}>
                        جزئیات
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid--two">
        <Card title="میانگین شارژ باتری" subtitle="روند ۲۰ ساعت گذشته">
          <div className="metric-row">
            <div>
              <span className="metric-label">اکنون</span>
              <strong className="metric-value">{faNum(avgBattery)}٪</strong>
            </div>
            <div>
              <span className="metric-label">حد هشدار</span>
              <strong className="metric-value metric-value--muted">{faNum(15)}٪</strong>
            </div>
            <div>
              <span className="metric-label">مصرف ساعتی</span>
              <strong className="metric-value">{faNum(4.2)}٪</strong>
            </div>
          </div>
          <AreaChart data={batterySeries} height={90} color="#f59e0b" />
        </Card>

        <Card title="پوشش و دقت موقعیت" subtitle="درصد نمونههای قابل قبول">
          <div className="ring-row">
            <Ring value={coverage} color="#0891b2" label={`${faNum(coverage)}٪`} />
            <div>
              <strong>پوشش کلی</strong>
              <p className="text-muted">
                از {faNum(located.length)} عضو دارای موقعیت، {faNum(online.length)} نفر هم‌اکنون آنلاین هستند.
              </p>
            </div>
          </div>
          <div className="ring-row">
            <Ring
              value={located.length ? Math.round((accurate / located.length) * 100) : 0}
              color="#10b981"
              label={`${faNum(located.length ? Math.round((accurate / located.length) * 100) : 0)}٪`}
            />
            <div>
              <strong>دقت قابل قبول</strong>
              <p className="text-muted">
                {faNum(accurate)} عضو دقت بهتر از ۵۰ متر دارند؛ بقیه نیازمند بررسی دستگاه هستند.
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card title="عملکرد در حال دنبال کردن" subtitle="برای مشاهده حرکت لحظهای، یک عضو را انتخاب کنید">
        <div className="follow-row">
          {online.slice(0, 6).map((m) => (
            <button
              key={m.id}
              className={`follow-card ${followId === m.id ? 'follow-card--active' : ''}`}
              onClick={() => setFollowId(followId === m.id ? null : m.id)}
            >
              <Avatar name={m.name} color={m.color} size={40} status={m.status} />
              <div>
                <strong>{m.name}</strong>
                <span>
                  {m.device || 'دستگاه ثبت نشده'} · باتری {faNum(m.battery)}٪
                </span>
              </div>
              {followId === m.id && (
                <Badge tone="success" dot>
                  در حال دنبال کردن
                </Badge>
              )}
            </button>
          ))}
        </div>
        {followId && (
          <p className="hint-line">
            <Icon name="navigation" size={14} />
            موقعیت «{memberById(followId)?.name}» روی نقشه زنده در حال بهروزرسانی است.
          </p>
        )}
        {!followId && <EmptyState icon={<Icon name="target" size={22} />} title="عضوی انتخاب نشده" text="یکی از کارتهای بالا را برای شبیهسازی حرکت انتخاب کنید." />}
      </Card>
    </div>
  )
}
