import { useMemo, useState } from 'react'
import { useApp } from '../lib/store'
import { Badge, Button, Card } from '../components/ui'
import { Icon } from '../components/Icons'
import { PageHeader } from '../components/Layout'
import { faClock, faDate, faNum, timeAgo } from '../lib/format'

export default function Audit() {
  const { audit, toast } = useApp()
  const [resultFilter, setResultFilter] = useState<'all' | 'success' | 'denied'>('all')
  const [query, setQuery] = useState('')

  const list = useMemo(
    () =>
      audit.filter((a) => {
        if (resultFilter !== 'all' && a.result !== resultFilter) return false
        if (query.trim() && !a.actor.includes(query) && !a.action.includes(query) && !a.target.includes(query)) return false
        return true
      }),
    [audit, resultFilter, query],
  )

  const denied = audit.filter((a) => a.result === 'denied').length

  return (
    <div className="page">
      <PageHeader
        title="لاگ ممیزی"
        subtitle="ثبت فقط‌افزودنی (Append-only) از تمام رویدادهای حساس؛ هیچ رکوردی حذف نمیشود"
        actions={
          <Button variant="outline" icon={<Icon name="download" size={16} />} onClick={() => toast('خروجی لاگ در نسخه بعدی فعال میشود', 'info')}>
            خروجی CSV
          </Button>
        }
      />

      <div className="grid grid--three">
        <Card>
          <span className="metric-label">کل رویدادها</span>
          <strong className="metric-value">{faNum(audit.length)}</strong>
          <p className="text-muted">در ۲۴ ساعت گذشته</p>
        </Card>
        <Card>
          <span className="metric-label">دسترسیهای ردشده</span>
          <strong className="metric-value text-danger">{faNum(denied)}</strong>
          <p className="text-muted">نیازمند بررسی امنیتی</p>
        </Card>
        <Card>
          <span className="metric-label">مدت نگهداشت</span>
          <strong className="metric-value">۹۰ روز</strong>
          <p className="text-muted">طبق سیاست حفظ داده</p>
        </Card>
      </div>

      <Card
        flush
        action={
          <div className="toolbar__right">
            <div className="seg">
              {(['all', 'success', 'denied'] as const).map((k) => (
                <button
                  key={k}
                  className={`seg__btn ${resultFilter === k ? 'seg__btn--active' : ''}`}
                  onClick={() => setResultFilter(k)}
                >
                  {k === 'all' ? 'همه' : k === 'success' ? 'موفق' : 'ردشده'}
                </button>
              ))}
            </div>
            <div className="input-icon">
              <Icon name="search" size={15} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جستجو در لاگ…" />
            </div>
          </div>
        }
      >
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>زمان</th>
                <th>بازیگر</th>
                <th>عملیات</th>
                <th>موضوع</th>
                <th>IP</th>
                <th>نتیجه</th>
              </tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id}>
                  <td className="nowrap">
                    <span className="cell-time">
                      <strong>{faClock(a.at)}</strong>
                      <em>{faDate(a.at, false)}</em>
                    </span>
                  </td>
                  <td>
                    <strong>{a.actor}</strong>
                  </td>
                  <td>{a.action}</td>
                  <td className="text-muted">{a.target}</td>
                  <td className="mono" dir="ltr">
                    {a.ip}
                  </td>
                  <td>
                    <Badge tone={a.result === 'success' ? 'success' : 'danger'} dot>
                      {a.result === 'success' ? 'موفق' : 'رد شده'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <div className="table-empty">رویدادی با این فیلترها ثبت نشده است.</div>}
        </div>
      </Card>

      <div className="note-strip">
        <Icon name="lock" size={16} />
        <span>
          لاگ ممیزی غیرقابل ویرایش است. هر تغییر وضعیت گزارش، ورود ناموفق و دسترسی ردشده به‌صورت خودکار ثبت میشود و
          تنها مدیر کل امکان مشاهده دارد. {faNum(timeAgo(audit[0].at) === '—' ? 0 : 1)} نمونه در این صفحه نمایش داده شده است.
        </span>
      </div>
    </div>
  )
}
