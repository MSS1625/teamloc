import { useMemo, useState } from 'react'
import { useApp } from '../lib/store'
import { groupById, memberById } from '../data'
import { PRIORITY_LABEL, STATUS_LABEL, STATUS_ORDER, TYPE_LABEL } from '../types'
import type { Priority, Report, ReportStatus, ReportType } from '../types'
import { Avatar, Badge, Button, Card, Drawer, EmptyState, Field, Modal, PriorityBadge, StatusBadge } from '../components/ui'
import { Icon } from '../components/Icons'
import { PageHeader, navigate } from '../components/Layout'
import { faDate, faNum, timeAgo } from '../lib/format'

const STATUS_COLORS: Record<ReportStatus, string> = {
  new: '#2563eb',
  pending: '#f59e0b',
  in_progress: '#8b5cf6',
  resolved: '#10b981',
  rejected: '#ef4444',
  archived: '#94a3b8',
}

const NEXT_ACTIONS: Record<ReportStatus, ReportStatus[]> = {
  new: ['pending', 'rejected'],
  pending: ['in_progress', 'rejected'],
  in_progress: ['resolved', 'rejected'],
  resolved: ['archived'],
  rejected: ['archived'],
  archived: [],
}

function ReportCard({ report, onOpen }: { report: Report; onOpen: () => void }) {
  const group = groupById(report.groupId)
  const reporter = memberById(report.reporterId)
  return (
    <button className="kanban-card" onClick={onOpen}>
      <div className="kanban-card__top">
        <span className="kanban-card__code">{report.code}</span>
        <PriorityBadge priority={report.priority} />
      </div>
      <strong className="kanban-card__title">{report.title}</strong>
      <span className="kanban-card__type">{TYPE_LABEL[report.type]}</span>
      <div className="kanban-card__foot">
        <span className="cell-group">
          <i style={{ background: group?.color }} />
          {group?.short}
        </span>
        {reporter && (
          <span className="kanban-card__who">
            <Avatar name={reporter.name} color={reporter.color} size={22} />
            {reporter.name.split(' ')[0]}
          </span>
        )}
        <span className="kanban-card__time">{timeAgo(report.createdAt)}</span>
      </div>
    </button>
  )
}

export default function Reports() {
  const { reports, setStatus, addReport, toast, members } = useApp()
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'all'>('all')
  const [groupFilter, setGroupFilter] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const { refreshReport } = useApp()

  const openReport = (id: string) => {
    setOpenId(id)
    void refreshReport(id)
  }
  const [createOpen, setCreateOpen] = useState(false)
  const [view, setView] = useState<'kanban' | 'list'>('kanban')

  const [form, setForm] = useState({
    title: '',
    type: 'other' as ReportType,
    priority: 'normal' as Priority,
    groupId: 'g-sales',
    description: '',
  })

  const filtered = useMemo(
    () =>
      reports.filter((r) => {
        if (statusFilter !== 'all' && r.status !== statusFilter) return false
        if (groupFilter !== 'all' && r.groupId !== groupFilter) return false
        if (query.trim() && !r.title.includes(query) && !r.code.includes(query)) return false
        return true
      }),
    [reports, statusFilter, groupFilter, query],
  )

  const selected = reports.find((r) => r.id === openId) ?? null
  const selectedGroup = selected ? groupById(selected.groupId) : null

  const submit = () => {
    if (!form.title.trim() || !form.description.trim()) {
      toast('عنوان و شرح گزارش را کامل کنید', 'error')
      return
    }
    addReport({
      title: form.title.trim(),
      type: form.type,
      priority: form.priority,
      groupId: form.groupId,
      description: form.description.trim(),
    })
    setCreateOpen(false)
    setForm({ title: '', type: 'other', priority: 'normal', groupId: 'g-sales', description: '' })
  }

  return (
    <div className="page">
      <PageHeader
        title="گزارشها"
        subtitle="چرخه وضعیت: جدید ← در انتظار بررسی ← در حال پیگیری ← حلشده / ردشده ← بایگانی"
        actions={
          <Button icon={<Icon name="plus" size={17} />} onClick={() => setCreateOpen(true)}>
            گزارش جدید
          </Button>
        }
      />

      <div className="toolbar">
        <div className="seg">
          <button className={view === 'kanban' ? 'seg__btn seg__btn--active' : 'seg__btn'} onClick={() => setView('kanban')}>
            <Icon name="layers" size={15} />
            بورد
          </button>
          <button className={view === 'list' ? 'seg__btn seg__btn--active' : 'seg__btn'} onClick={() => setView('list')}>
            <Icon name="list" size={15} />
            فهرست
          </button>
        </div>

        <div className="chips-row">
          <button className={`chip-btn ${statusFilter === 'all' ? 'chip-btn--active' : ''}`} onClick={() => setStatusFilter('all')}>
            همه
            <span>{faNum(reports.length)}</span>
          </button>
          {STATUS_ORDER.map((s) => (
            <button
              key={s}
              className={`chip-btn ${statusFilter === s ? 'chip-btn--active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              <i style={{ background: STATUS_COLORS[s] }} />
              {STATUS_LABEL[s]}
              <span>{faNum(reports.filter((r) => r.status === s).length)}</span>
            </button>
          ))}
        </div>

        <div className="toolbar__right">
          <select className="select select--sm" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
            <option value="all">همه گروهها</option>
            <option value="g-sales">فروش منطقه ۱</option>
            <option value="g-support">پشتیبانی فنی</option>
            <option value="g-marketing">بازاریابی</option>
            <option value="g-logistics">لجستیک و ارسال</option>
            <option value="g-maint">نگهداری و بازرسی</option>
            <option value="g-office">اداری و نظارت</option>
          </select>
          <div className="input-icon">
            <Icon name="search" size={15} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جستجوی عنوان یا کد…" />
          </div>
        </div>
      </div>

      {view === 'kanban' ? (
        <div className="kanban">
          {STATUS_ORDER.map((status) => {
            const items = filtered.filter((r) => r.status === status)
            return (
              <section className="kanban__col" key={status}>
                <header className="kanban__head">
                  <span className="kanban__title">
                    <i style={{ background: STATUS_COLORS[status] }} />
                    {STATUS_LABEL[status]}
                  </span>
                  <span className="kanban__count">{faNum(items.length)}</span>
                </header>
                <div className="kanban__body">
                  {items.map((r) => (
                    <ReportCard key={r.id} report={r} onOpen={() => openReport(r.id)} />
                  ))}
                  {items.length === 0 && <div className="kanban__empty">موردی نیست</div>}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <Card flush>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>کد</th>
                  <th>عنوان</th>
                  <th>نوع</th>
                  <th>گروه</th>
                  <th>اولویت</th>
                  <th>وضعیت</th>
                  <th>بهروزرسانی</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="row-click" onClick={() => openReport(r.id)}>
                    <td className="mono">{r.code}</td>
                    <td>
                      <strong>{r.title}</strong>
                    </td>
                    <td className="text-muted">{TYPE_LABEL[r.type]}</td>
                    <td>{groupById(r.groupId)?.short}</td>
                    <td>
                      <PriorityBadge priority={r.priority} />
                    </td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="text-muted">{timeAgo(r.updatedAt)}</td>
                    <td>
                      <Icon name="chevronLeft" size={16} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <EmptyState icon={<Icon name="file" size={22} />} title="گزارشی با این فیلترها یافت نشد" text="فیلتر وضعیت یا گروه را تغییر دهید." />
            )}
          </div>
        </Card>
      )}

      <Drawer
        open={Boolean(selected)}
        onClose={() => setOpenId(null)}
        title={selected?.code ?? ''}
        subtitle={
          selected ? (
            <div className="drawer__sub-row">
              <StatusBadge status={selected.status} />
              <PriorityBadge priority={selected.priority} />
              <Badge tone="neutral">{TYPE_LABEL[selected.type]}</Badge>
            </div>
          ) : null
        }
        width={480}
      >
        {selected && (
          <div className="detail">
            <h3 className="detail__title">{selected.title}</h3>

            <div className="detail__meta">
              <div>
                <span>گروه</span>
                <strong>{selectedGroup?.name}</strong>
              </div>
              <div>
                <span>ثبتکننده</span>
                <strong>{memberById(selected.reporterId)?.name}</strong>
              </div>
              <div>
                <span>مسئول پیگیری</span>
                <strong>{memberById(selected.assigneeId)?.name}</strong>
              </div>
              <div>
                <span>زمان ثبت</span>
                <strong>{faDate(selected.createdAt)}</strong>
              </div>
            </div>

            <div className="detail__map">
              <span className="detail__map-pin">
                <Icon name="map" size={18} />
              </span>
              <div>
                <strong>موقعیت رخداد</strong>
                <span className="mono" dir="ltr">
                  {selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}
                </span>
              </div>
              <button className="btn btn--soft btn--sm" onClick={() => navigate('/map')}>
                روی نقشه
              </button>
            </div>

            <div className="detail__section">
              <h4>شرح گزارش</h4>
              <p>{selected.description}</p>
            </div>

            <div className="detail__section">
              <h4>تاریخچه اقدامات</h4>
              <ol className="timeline">
                {selected.timeline.map((t, i) => (
                  <li key={i}>
                    <span className="timeline__dot" />
                    <div>
                      <p>
                        <strong>{t.actor}</strong> — {t.action}
                      </p>
                      {t.note && <em>{t.note}</em>}
                      <span className="timeline__at">{faDate(t.at)}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="detail__section">
              <h4>تغییر وضعیت</h4>
              <div className="transition-row">
                {NEXT_ACTIONS[selected.status].map((next) => (
                  <button
                    key={next}
                    className="btn btn--outline btn--sm"
                    onClick={() => {
                      setStatus(selected.id, next)
                      setOpenId(null)
                    }}
                  >
                    <i className="badge__dot" style={{ background: STATUS_COLORS[next] }} />
                    {STATUS_LABEL[next]}
                  </button>
                ))}
                {NEXT_ACTIONS[selected.status].length === 0 && (
                  <span className="text-muted">این گزارش بایگانیشده و دیگر قابل تغییر نیست.</span>
                )}
              </div>
            </div>

            <div className="detail__actions">
              <Button variant="ghost" size="sm" icon={<Icon name="download" size={15} />}>
                خروجی PDF
              </Button>
              <Button variant="ghost" size="sm" icon={<Icon name="chat" size={15} />}>
                ارسال به چت تیم
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="ثبت گزارش جدید"
        subtitle="گزارش پس از ثبت در ستون «جدید» قرار میگیرد"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              انصراف
            </Button>
            <Button onClick={submit}>ثبت گزارش</Button>
          </>
        }
      >
        <div className="form-grid">
          <Field label="عنوان گزارش">
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="مثال: خروج از محدوده مجاز" />
          </Field>
          <div className="form-row">
            <Field label="نوع گزارش">
              <select className="select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ReportType })}>
                {Object.entries(TYPE_LABEL).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="اولویت">
              <select className="select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
                {Object.entries(PRIORITY_LABEL).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="گروه مربوطه">
            <select className="select" value={form.groupId} onChange={(e) => setForm({ ...form, groupId: e.target.value })}>
              {['g-sales', 'g-support', 'g-marketing', 'g-logistics', 'g-maint', 'g-office'].map((id) => (
                <option key={id} value={id}>
                  {groupById(id)?.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="شرح گزارش" hint="حداقل ۲۰ کاراکتر">
            <textarea
              className="input textarea"
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="شرح کامل رخداد را بنویسید…"
            />
          </Field>
          <div className="form-hint">
            <Icon name="lock" size={14} />
            این گزارش در لاگ ممیزی ثبت میشود و برای اعضای گروه مربوطه قابل مشاهده است.
          </div>
          <div className="form-members">
            <span className="field__label">اعضای گروه انتخابشده</span>
            <div className="avatar-row">
              {members
                .filter((m) => m.groupId === form.groupId)
                .map((m) => (
                  <Avatar key={m.id} name={m.name} color={m.color} size={30} status={m.status} />
                ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
