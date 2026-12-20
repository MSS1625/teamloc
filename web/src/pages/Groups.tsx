import { useState } from 'react'
import { useApp } from '../lib/store'
import { groups, memberById } from '../data'
import { MEMBER_STATUS_LABEL, ROLE_LABEL } from '../types'
import { Avatar, Badge, Button, Card } from '../components/ui'
import { Icon } from '../components/Icons'
import { MapView } from '../components/Map'
import { PageHeader } from '../components/Layout'
import { faNum, timeAgo } from '../lib/format'

export default function Groups() {
  const { members, reports } = useApp()
  const [openId, setOpenId] = useState<string | null>(null)

  const open = openId ? groups.find((g) => g.id === openId) : null
  const openMembers = open ? members.filter((m) => m.groupId === open.id) : []
  const openReports = open ? reports.filter((r) => r.groupId === open.id) : []

  return (
    <div className="page">
      <PageHeader
        title="گروهها و تیمها"
        subtitle="تیمها، اعضا و محدوده کاری هر گروه"
        actions={
          <Button variant="outline" icon={<Icon name="plus" size={16} />}>
            گروه جدید
          </Button>
        }
      />

      {!open && (
        <div className="group-grid">
          {groups.map((g) => {
            const groupMembers = members.filter((m) => m.groupId === g.id)
            const online = groupMembers.filter((m) => m.status === 'online').length
            const leader = memberById(g.leaderId)
            const openReports = reports.filter(
              (r) => r.groupId === g.id && ['new', 'pending', 'in_progress'].includes(r.status),
            ).length
            return (
              <Card key={g.id} className="group-card" flush>
                <div className="group-card__band" style={{ background: `linear-gradient(100deg, ${g.color}, ${g.color}b8)` }}>
                  <span className="group-card__short">{g.short}</span>
                  <span className="group-card__area">{g.area}</span>
                </div>
                <div className="group-card__body">
                  <h3>{g.name}</h3>
                  <p>{g.description}</p>

                  <div className="group-card__stats">
                    <div>
                      <strong>{faNum(groupMembers.length)}</strong>
                      <span>عضو</span>
                    </div>
                    <div>
                      <strong>{faNum(online)}</strong>
                      <span>آنلاین</span>
                    </div>
                    <div>
                      <strong>{faNum(openReports)}</strong>
                      <span>گزارش باز</span>
                    </div>
                  </div>

                  <div className="group-card__leader">
                    {leader && <Avatar name={leader.name} color={g.color} size={28} />}
                    <div>
                      <span>مدیر گروه</span>
                      <strong>{leader?.name}</strong>
                    </div>
                  </div>

                  <div className="avatar-row avatar-row--sm">
                    {groupMembers.slice(0, 6).map((m) => (
                      <Avatar key={m.id} name={m.name} color={m.color} size={26} status={m.status} />
                    ))}
                    {groupMembers.length > 6 && <span className="avatar-more">+{faNum(groupMembers.length - 6)}</span>}
                  </div>

                  <Button variant="soft" size="sm" onClick={() => setOpenId(g.id)}>
                    مشاهده جزئیات
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {open && (
        <div className="group-detail">
          <button className="back-link" onClick={() => setOpenId(null)}>
            <Icon name="arrowLeft" size={16} />
            بازگشت به فهرست گروهها
          </button>

          <div className="group-detail__head">
            <div className="group-detail__mark" style={{ background: `linear-gradient(140deg, ${open.color}, ${open.color}cc)` }}>
              {open.short}
            </div>
            <div>
              <h2>{open.name}</h2>
              <p>{open.description}</p>
            </div>
            <div className="group-detail__actions">
              <Button variant="outline" size="sm" icon={<Icon name="edit" size={15} />}>
                ویرایش گروه
              </Button>
              <Button variant="outline" size="sm" icon={<Icon name="userCheck" size={15} />}>
                افزودن عضو
              </Button>
            </div>
          </div>

          <div className="grid grid--three">
            <Card>
              <span className="metric-label">اعضای گروه</span>
              <strong className="metric-value">{faNum(openMembers.length)}</strong>
              <p className="text-muted">{faNum(openMembers.filter((m) => m.status === 'online').length)} نفر آنلاین</p>
            </Card>
            <Card>
              <span className="metric-label">گزارشهای باز</span>
              <strong className="metric-value">{faNum(openReports.filter((r) => ['new', 'pending', 'in_progress'].includes(r.status)).length)}</strong>
              <p className="text-muted">از {faNum(openReports.length)} گزارش ثبتشده</p>
            </Card>
            <Card>
              <span className="metric-label">محدوده کاری</span>
              <strong className="metric-value metric-value--sm">{faNum(open.zone.radius)} متر</strong>
              <p className="text-muted">مرکز: {open.area}</p>
            </Card>
          </div>

          <div className="grid grid--two">
            <Card title="محدوده کاری روی نقشه" flush>
              <MapView members={openMembers} zone={open.zone} height={300} followId={openMembers.find((m) => m.status === 'online')?.id ?? null} />
            </Card>
            <Card title="اعضای گروه" flush>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>عضو</th>
                      <th>نقش</th>
                      <th>وضعیت</th>
                      <th>باتری</th>
                    </tr>
                  </thead>
                  <tbody>
                    {openMembers.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <span className="cell-person">
                            <Avatar name={m.name} color={m.color} size={28} />
                            <strong>{m.name}</strong>
                          </span>
                        </td>
                        <td className="text-muted">{ROLE_LABEL[m.role]}</td>
                        <td>
                          <Badge tone={m.status === 'online' ? 'success' : m.status === 'idle' ? 'warning' : 'neutral'} dot>
                            {MEMBER_STATUS_LABEL[m.status]}
                          </Badge>
                        </td>
                        <td>
                          <span className={`battery-pill ${m.battery < 20 ? 'battery-pill--low' : ''}`}>{faNum(m.battery)}٪</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          <Card title="گزارشهای این گروه" flush>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>کد</th>
                    <th>عنوان</th>
                    <th>وضعیت</th>
                    <th>ثبتکننده</th>
                  </tr>
                </thead>
                <tbody>
                  {openReports.map((r) => (
                    <tr key={r.id}>
                      <td className="mono">{r.code}</td>
                      <td>
                        <strong>{r.title}</strong>
                      </td>
                      <td>
                        <Badge tone="neutral">{r.status === 'in_progress' ? 'در حال پیگیری' : r.status === 'pending' ? 'در انتظار بررسی' : r.status === 'new' ? 'جدید' : r.status === 'resolved' ? 'حلشده' : r.status === 'rejected' ? 'ردشده' : 'بایگانی'}</Badge>
                      </td>
                      <td className="text-muted">{memberById(r.reporterId)?.name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
