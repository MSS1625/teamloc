import { useState } from 'react'
import { useApp } from '../lib/store'
import { navigate } from '../components/Layout'
import { Button, Field } from '../components/ui'
import { Icon } from '../components/Icons'
import { faNum } from '../lib/format'

export default function Login() {
  const { login } = useApp()
  const [phone, setPhone] = useState('09121234567')
  const [password, setPassword] = useState('demo1234')
  const [remember, setRemember] = useState(true)
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!/^09\d{9}$/.test(phone.trim())) {
      setError('شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد')
      return
    }
    if (password.trim().length < 6) {
      setError('رمز عبور باید حداقل ۶ کاراکتر باشد')
      return
    }
    const ok = await login(phone, password)
    if (ok) navigate('/')
  }

  return (
    <div className="login">
      <section className="login__brand">
        <div className="login__brand-inner">
          <div className="login__logo">
            <span className="logo__mark logo__mark--light">
              <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
                <rect width="32" height="32" rx="9" fill="currentColor" opacity=".18" />
                <path
                  d="M16 6.2c-4.3 0-7.8 3.5-7.8 7.8 0 5.9 7.8 11.8 7.8 11.8s7.8-5.9 7.8-11.8c0-4.3-3.5-7.8-7.8-7.8z"
                  fill="currentColor"
                  opacity=".95"
                />
                <circle cx="16" cy="13.8" r="3.1" fill="#0b1220" />
              </svg>
            </span>
            <div>
              <strong>تیم‌لوک</strong>
              <span>مدیریت مکان و تیم</span>
            </div>
          </div>

          <h1>تیم‌تان را زنده ببینید،<br />تصمیم را همان لحظه بگیرید.</h1>
          <p className="login__lead">
            سامانه مدیریت مکان و تیم برای عملیات شهری؛ ثبت حضور، محدوده کاری، گزارش عملیاتی و ارتباط تیمی در یک
            پنل واحد.
          </p>

          <div className="login__map">
            <div className="login__map-grid" />
            <div className="login__map-zone" />
            <span className="login__pin login__pin--1" />
            <span className="login__pin login__pin--2" />
            <span className="login__pin login__pin--3" />
            <span className="login__pin login__pin--4" />
            <span className="login__route" />
          </div>

          <ul className="login__points">
            <li>
              <span>
                <Icon name="target" size={16} />
              </span>
              موقعیت لحظه‌ای با دقت زیر ۱۰ متر
            </li>
            <li>
              <span>
                <Icon name="shieldCheck" size={16} />
              </span>
              دسترسی نقش‌محور و لاگ ممیزی کامل
            </li>
            <li>
              <span>
                <Icon name="battery" size={16} />
              </span>
              مصرف باتری زیر ۵٪ در ساعت
            </li>
          </ul>
        </div>
        <span className="login__version">نسخه نمایشی ۰٫۲ · داده‌های نمونه</span>
      </section>

      <section className="login__panel">
        <div className="login__card">
          <h2>ورود به سامانه</h2>
          <p className="login__sub">برای ورود، شماره موبایل و رمز عبور خود را وارد کنید.</p>

          <form onSubmit={submit} className="login__form">
            <Field label="شماره موبایل">
              <div className="phone-input">
                <span className="phone-input__prefix" dir="ltr">
                  +۹۸
                </span>
                <input
                  className="input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="tel"
                  dir="ltr"
                  placeholder="9121234567"
                />
              </div>
            </Field>

            <Field label="رمز عبور">
              <div className="pass-input">
                <input
                  className="input"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <button type="button" className="iconbtn" onClick={() => setShowPass((v) => !v)} aria-label="نمایش رمز">
                  <Icon name={showPass ? 'eye' : 'lock'} size={17} />
                </button>
              </div>
            </Field>

            <div className="login__row">
              <label className="check">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                <span>مرا به خاطر بسپار</span>
              </label>
              <button type="button" className="link">
                رمز عبور را فراموش کرده‌اید؟
              </button>
            </div>

            {error && (
              <div className="alert" role="alert">
                <Icon name="alert" size={15} />
                {error}
              </div>
            )}

            <Button type="submit" className="login__submit">
              ورود به داشبورد
            </Button>
          </form>

          <div className="login__demo">
            <Icon name="shieldCheck" size={15} />
            <span>
              نسخه نمایشی است؛ اطلاعات از پیش پر شده‌اند. برای تست، فقط دکمه ورود را بزنید.
            </span>
          </div>

          <ul className="login__stats">
            <li>
              <strong>{faNum(214)}</strong>
              <span>عضو فعال</span>
            </li>
            <li>
              <strong>{faNum(24)}</strong>
              <span>گروه کاری</span>
            </li>
            <li>
              <strong>{faNum(96.4)}٪</strong>
              <span>پوشش موقعیت</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  )
}
