import { useState } from 'react'
import { Avatar, Badge } from '../components/ui'
import { Icon } from '../components/Icons'
import { PageHeader } from '../components/Layout'
import { faNum } from '../lib/format'
import { useApp } from '../lib/store'

function Phone({ children, label, accent }: { children: React.ReactNode; label: string; accent: string }) {
  return (
    <figure className="phone">
      <div className="phone__device">
        <div className="phone__notch" />
        <div className="phone__screen" style={{ ['--accent' as string]: accent }}>
          {children}
        </div>
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  )
}

export default function MobileApp() {
  const { members } = useApp()
  const [active, setActive] = useState(0)
  const online = members.filter((m) => m.status === 'online')

  return (
    <div className="page">
      <PageHeader
        title="اپلیکیشن موبایل"
        subtitle="طراحی رابط کاربری نسخه اندروید — اولویت اول محصول؛ پیاده‌سازی با Flutter"
        actions={<Badge tone="brand" dot>فاز ۳ — در انتظار تأیید طراحی</Badge>}
      />

      <div className="mobile-tabs">
        {['نقشه و حضور', 'ثبت گزارش', 'ارتباط تیمی', 'تنظیمات و باتری'].map((t, i) => (
          <button key={t} className={`mobile-tab ${active === i ? 'mobile-tab--active' : ''}`} onClick={() => setActive(i)}>
            {t}
          </button>
        ))}
      </div>

      <div className="phone-grid">
        <Phone label="نقشه زنده و ثبت حضور" accent="#2563eb">
          <div className="app-status">۹:۴۱</div>
          <div className="app-map">
            <span className="app-map__grid" />
            <span className="app-map__zone" />
            {[
              { top: '24%', left: '38%', c: '#10b981' },
              { top: '38%', left: '62%', c: '#10b981' },
              { top: '52%', left: '30%', c: '#f59e0b' },
              { top: '44%', left: '46%', c: '#10b981' },
            ].map((p, i) => (
              <span key={i} className="app-pin" style={{ top: p.top, left: p.left, background: p.c }} />
            ))}
            <span className="app-map__self" />
            <div className="app-map__bar">
              <div>
                <strong>{faNum(online.length)}</strong>
                <span>عضو آنلاین</span>
              </div>
              <div>
                <strong>{faNum(4.2)}٪</strong>
                <span>مصرف باتری</span>
              </div>
            </div>
          </div>
          <div className="app-sheet">
            <div className="app-sheet__handle" />
            <div className="app-row">
              <span className="app-row__icon">
                <Icon name="target" size={15} />
              </span>
              <div>
                <strong>در محدوده کاری هستید</strong>
                <span>دقت موقعیت ۷ متر</span>
              </div>
              <Badge tone="success">ثبت شد</Badge>
            </div>
            <div className="app-row">
              <span className="app-row__icon">
                <Icon name="clock" size={15} />
              </span>
              <div>
                <strong>شروع نوبت ۰۸:۰۰</strong>
                <span>۴ ساعت و ۲۰ دقیقه از شیفت گذشته</span>
              </div>
            </div>
            <div className="app-actions">
              <button className="app-btn app-btn--primary">ثبت حضور</button>
              <button className="app-btn">گزارش جدید</button>
            </div>
          </div>
        </Phone>

        <Phone label="ثبت گزارش در محل" accent="#0891b2">
          <div className="app-status">۹:۴۱</div>
          <div className="app-head">
            <Icon name="chevronRight" size={18} />
            <strong>گزارش جدید</strong>
          </div>
          <div className="app-form">
            <span className="app-label">نوع گزارش</span>
            <div className="app-chips">
              <span className="app-chip app-chip--active">خروج از محدوده</span>
              <span className="app-chip">توقف طولانی</span>
              <span className="app-chip">عدم حضور</span>
            </div>
            <span className="app-label">شرح</span>
            <div className="app-textarea">
              عضو تیم در خیابان ولیعصر، خارج از محدوده تعریف‌شده متوقف شده است.
            </div>
            <span className="app-label">پیوست</span>
            <div className="app-attach">
              <span>
                <Icon name="camera" size={16} />
                عکس
              </span>
              <span>
                <Icon name="mic" size={16} />
               语音
              </span>
              <span>
                <Icon name="file" size={16} />
                فایل
              </span>
            </div>
            <button className="app-btn app-btn--primary app-btn--block">ارسال گزارش</button>
            <span className="app-note">
              <Icon name="lock" size={12} /> موقعیت به‌صورت خودکار ضمیمه می‌شود
            </span>
          </div>
        </Phone>

        <Phone label="ارتباط تیمی" accent="#7c3aed">
          <div className="app-status">۹:۴۱</div>
          <div className="app-head">
            <strong>تیم پشتیبانی فنی</strong>
            <Badge tone="success" dot>
              {faNum(5)} آنلاین
            </Badge>
          </div>
          <div className="app-chat">
            <div className="app-msg app-msg--in">
              <span>سارا محمدی</span>
              <p>لطفاً وضعیت تیکت ۱۲۴ را بررسی کنید.</p>
              <em>۱۰:۲۴</em>
            </div>
            <div className="app-msg app-msg--out">
              <p>در محل مشتری هستم، تا ۳۰ دقیقه دیگر ثبت می‌کنم.</p>
              <em>۱۰:۲۶ · دو تیک</em>
            </div>
            <div className="app-msg app-msg--in">
              <span>نگار موسوی</span>
              <p>
                <Icon name="mic" size={13} /> پیام صوتی ۰:۳۲
              </p>
              <em>۱۰:۲۹</em>
            </div>
            <div className="app-msg app-msg--system">امروز ۱۰:۳۰ — گزارش RPT-1412 به گروه ارجاع شد</div>
          </div>
          <div className="app-compose">
            <span className="app-compose__voice">
              <Icon name="mic" size={16} />
            </span>
            <span className="app-compose__text">پیام یا دکمه تماس…</span>
            <span className="app-compose__send">
              <Icon name="send" size={15} />
            </span>
          </div>
        </Phone>

        <Phone label="تنظیمات و بهینه‌سازی باتری" accent="#0d9488">
          <div className="app-status">۹:۴۱</div>
          <div className="app-head">
            <strong>حساب و تنظیمات</strong>
          </div>
          <div className="app-profile">
            <Avatar name="سارا محمدی" color="#0891b2" size={52} />
            <div>
              <strong>سارا محمدی</strong>
              <span>مدیر گروه · پشتیبانی فنی</span>
            </div>
          </div>
          <div className="app-list">
            <div className="app-list__item">
              <Icon name="navigation" size={16} />
              <span>ارسال موقعیت در پس‌زمینه</span>
              <Badge tone="success">فعال</Badge>
            </div>
            <div className="app-list__item">
              <Icon name="battery" size={16} />
              <span>بهینه‌سازی مصرف باتری</span>
              <Badge tone="info">متوسط</Badge>
            </div>
            <div className="app-list__item">
              <Icon name="bell" size={16} />
              <span>اعلان گزارش‌های بحرانی</span>
              <Badge tone="success">فعال</Badge>
            </div>
            <div className="app-list__item">
              <Icon name="shield" size={16} />
              <span>دسترسی‌های داده</span>
              <Icon name="chevronLeft" size={14} />
            </div>
          </div>
          <div className="app-power">
            <div>
              <span>شارژ فعلی</span>
              <strong>{faNum(64)}٪</strong>
            </div>
            <div className="app-power__bar">
              <i style={{ width: '64%' }} />
            </div>
            <em>آخرین ارسال: ۲ دقیقه پیش</em>
          </div>
        </Phone>
      </div>

      <div className="grid grid--two">
        <div className="note-strip">
          <Icon name="smartphone" size={16} />
          <span>
            این تصاویر نمونه طراحی هستند و با Flutter ۳.۵۰ روی اندروید پیاده‌سازی می‌شوند. اندازه‌گیری بودجه عملکردی
            (راه‌اندازی سرد زیر ۳٫۵ ثانیه، RAM زیر ۲۸۰ مگابایت) روی دستگاه‌های Redmi 9A و Redmi Note 12 انجام می‌شود.
          </span>
        </div>
        <div className="note-strip">
          <Icon name="lock" size={16} />
          <span>ثبت موقعیت فقط در ساعات کاری و با اطلاع کاربر انجام می‌شود؛ ردیابی پنهان در محصول وجود ندارد.</span>
        </div>
      </div>
    </div>
  )
}
