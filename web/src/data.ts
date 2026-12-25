import type {
  ActivityItem,
  AuditEntry,
  DayPoint,
  Group,
  Member,
  Report,
  ReportStatus,
} from './types'

const MIN = 60 * 1000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

const at = (offsetMs: number) => new Date(Date.now() - offsetMs).toISOString()

export const groups: Group[] = [
  {
    id: 'g-sales',
    name: 'تیم فروش منطقه ۱',
    short: 'فروش',
    description: 'بازدید حضوری از مشتریان و فروش میدانی در محدوده ونک و ولیعصر',
    color: '#2563eb',
    leaderId: 'm-amir',
    area: 'ونک، ولیعصر',
    zone: { lat: 35.757, lng: 51.405, radius: 900 },
  },
  {
    id: 'g-support',
    name: 'تیم پشتیبانی فنی',
    short: 'پشتیبانی',
    description: 'اعزام تکنسین به محل مشتری و پشتیبانی تجهیزات نصب‌شده',
    color: '#0891b2',
    leaderId: 'm-sara',
    area: 'تجریش، نیاوران',
    zone: { lat: 35.802, lng: 51.433, radius: 1100 },
  },
  {
    id: 'g-marketing',
    name: 'تیم بازاریابی',
    short: 'بازاریابی',
    description: 'کمپین‌های محلی و توزیع تبلیغات در سطح شهر',
    color: '#7c3aed',
    leaderId: 'm-fateme',
    area: 'ولیعصر، کریم‌خان',
    zone: { lat: 35.723, lng: 51.394, radius: 1300 },
  },
  {
    id: 'g-logistics',
    name: 'تیم لجستیک و ارسال',
    short: 'لجستیک',
    description: 'تحویل مرسولات و مدیریت مسیرهای ارسال روزانه',
    color: '#d97706',
    leaderId: 'm-kamran',
    area: 'بازار، خیابان مولوی',
    zone: { lat: 35.674, lng: 51.423, radius: 1500 },
  },
  {
    id: 'g-maint',
    name: 'تیم نگهداری و بازرسی',
    short: 'نگهداری',
    description: 'بازرسی دوره‌ای تجهیزات و ثبت وضعیت در محل',
    color: '#0d9488',
    leaderId: 'm-pouya',
    area: 'تهرانپارس، پیروزی',
    zone: { lat: 35.7, lng: 51.49, radius: 1800 },
  },
  {
    id: 'g-office',
    name: 'تیم اداری و نظارت',
    short: 'اداری',
    description: 'پشتیبانی دفتر مرکزی و نظارت بر گزارش‌های عملیاتی',
    color: '#64748b',
    leaderId: 'm-leila',
    area: 'دفتر مرکزی',
    zone: { lat: 35.755, lng: 51.372, radius: 600 },
  },
]

export const members: Member[] = [
  { id: 'm-amir', name: 'امیرحسین رضایی', phone: '۰۹۱۲۱۲۳۴۵۶۷', role: 'owner', groupId: 'g-office', status: 'online', battery: 78, accuracy: 6, speed: 0, lat: 35.7552, lng: 51.3718, lastSeen: at(1 * MIN), device: 'Galaxy A54', color: '#2563eb' },
  { id: 'm-sara', name: 'سارا محمدی', phone: '۰۹۱۳۴۵۶۷۸۹۰', role: 'group_admin', groupId: 'g-support', status: 'online', battery: 64, accuracy: 8, speed: 22, lat: 35.7988, lng: 51.4291, lastSeen: at(2 * MIN), device: 'Redmi Note 12', color: '#0891b2' },
  { id: 'm-fateme', name: 'فاطمه حسینی', phone: '۰۹۱۹۸۷۶۵۴۳۲', role: 'group_admin', groupId: 'g-marketing', status: 'idle', battery: 41, accuracy: 14, speed: 0, lat: 35.7219, lng: 51.3962, lastSeen: at(18 * MIN), device: 'Redmi 12', color: '#7c3aed' },
  { id: 'm-kamran', name: 'کامران جعفری', phone: '۰۹۱۲۵۵۵۶۶۷۷', role: 'group_admin', groupId: 'g-logistics', status: 'online', battery: 87, accuracy: 9, speed: 31, lat: 35.6761, lng: 51.4198, lastSeen: at(1 * MIN), device: 'Poco X5', color: '#d97706' },
  { id: 'm-pouya', name: 'پویا صادقی', phone: '۰۹۳۵۷۷۷۸۸۸۹۹', role: 'group_admin', groupId: 'g-maint', status: 'online', battery: 55, accuracy: 11, speed: 14, lat: 35.7021, lng: 51.4882, lastSeen: at(3 * MIN), device: 'Galaxy A14', color: '#0d9488' },
  { id: 'm-leila', name: 'لیلا شریفی', phone: '۰۹۱۰۱۲۲۳۳۴۴', role: 'supervisor', groupId: 'g-office', status: 'online', battery: 92, accuracy: 5, speed: 0, lat: 35.7548, lng: 51.3725, lastSeen: at(4 * MIN), device: 'Galaxy S23', color: '#64748b' },
  { id: 'm-mohammad', name: 'محمدرضا کریمی', phone: '۰۹۱۲۹۹۹۸۸۸۷۷', role: 'member', groupId: 'g-sales', status: 'online', battery: 33, accuracy: 7, speed: 18, lat: 35.7601, lng: 51.4088, lastSeen: at(2 * MIN), device: 'Redmi 9A', color: '#2563eb' },
  { id: 'm-ali', name: 'علی احمدی', phone: '۰۹۱۳۶۶۶۵۵۵۴۴', role: 'member', groupId: 'g-sales', status: 'online', battery: 71, accuracy: 12, speed: 0, lat: 35.7483, lng: 51.4021, lastSeen: at(3 * MIN), device: 'Redmi Note 12', color: '#2563eb' },
  { id: 'm-negar', name: 'نگار موسوی', phone: '۰۹۱۹۳۳۳۲۲۲۱۱', role: 'member', groupId: 'g-support', status: 'online', battery: 48, accuracy: 6, speed: 26, lat: 35.8042, lng: 51.4365, lastSeen: at(1 * MIN), device: 'Redmi 9A', color: '#0891b2' },
  { id: 'm-hossein', name: 'حسین عباسی', phone: '۰۹۱۲۴۴۴۳۳۳۲۲', role: 'member', groupId: 'g-support', status: 'offline', battery: 12, accuracy: 0, speed: 0, lat: 35.7998, lng: 51.4312, lastSeen: at(3 * HOUR), device: 'Redmi 12', color: '#0891b2' },
  { id: 'm-mina', name: 'مینا رحیمی', phone: '۰۹۳۵۶۶۶۷۷۷۸۸', role: 'member', groupId: 'g-logistics', status: 'online', battery: 66, accuracy: 10, speed: 38, lat: 35.6699, lng: 51.4273, lastSeen: at(2 * MIN), device: 'Poco X5', color: '#d97706' },
  { id: 'm-reza', name: 'رضا قاسمی', phone: '۰۹۱۲۷۷۷۶۶۶۵۵', role: 'member', groupId: 'g-logistics', status: 'idle', battery: 29, accuracy: 18, speed: 0, lat: 35.6812, lng: 51.4155, lastSeen: at(52 * MIN), device: 'Galaxy A14', color: '#d97706' },
  { id: 'm-zahra', name: 'زهرا نادری', phone: '۰۹۱۹۱۱۲۲۳۳۴۴', role: 'member', groupId: 'g-maint', status: 'online', battery: 84, accuracy: 9, speed: 12, lat: 35.6957, lng: 51.4941, lastSeen: at(5 * MIN), device: 'Redmi Note 12', color: '#0d9488' },
  { id: 'm-elham', name: 'الهام یوسفی', phone: '۰۹۱۳۱۲۲۳۴۴۵۵', role: 'member', groupId: 'g-marketing', status: 'offline', battery: 0, accuracy: 0, speed: 0, lat: 35.7188, lng: 51.3899, lastSeen: at(7 * HOUR), device: 'Redmi 9A', color: '#7c3aed' },
]

function ev(minutesAgo: number, actor: string, action: string, note?: string) {
  return { at: at(minutesAgo * MIN), actor, action, note }
}

export const reports: Report[] = [
  {
    id: 'r-1402',
    code: 'RPT-1402',
    title: 'خروج از محدوده مجاز — خیابان ولیعصر',
    type: 'boundary',
    status: 'in_progress',
    priority: 'high',
    groupId: 'g-sales',
    reporterId: 'm-leila',
    assigneeId: 'm-amir',
    createdAt: at(150 * MIN),
    updatedAt: at(38 * MIN),
    lat: 35.7291,
    lng: 51.3902,
    description:
      'دستگاه عضو تیم فروش در ساعت ۱۴:۲۰ از محدوده تعریف‌شده خارج شده و تا ۱۸ دقیقه در محدوده غیرمجاز باقی مانده است. آخرین موقعیت ثبت‌شده حدود ۹۰۰ متر خارج از مرز است.',
    timeline: [
      ev(150, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد', 'عبور از مرز محدوده تیم فروش'),
      ev(141, 'لیلا شریفی', 'گزارش بررسی و به مدیر گروه ارجاع داده شد'),
      ev(96, 'امیرحسین رضایی', 'پیگیری آغاز شد', 'تماس تلفنی با عضو ثبت شد'),
      ev(38, 'امیرحسین رضایی', 'یادداشت ثبت شد', 'عضو اعلام کرده برای تحویل فوری مرسوله جابه‌جا شده است'),
    ],
  },
  {
    id: 'r-1403',
    code: 'RPT-1403',
    title: 'شناسایی موقعیت جعلی (Mock Location)',
    type: 'mock',
    status: 'pending',
    priority: 'critical',
    groupId: 'g-marketing',
    reporterId: 'm-fateme',
    assigneeId: 'm-amir',
    createdAt: at(72 * MIN),
    updatedAt: at(20 * MIN),
    lat: 35.7219,
    lng: 51.3962,
    description:
      'دستگاه عضو تیم بازاریابی در ۳ نمونه پیاپی مقدار دقت ۰ متر و منبع موقعیت «جعلی» گزارش کرده است. احتمال فعال‌بودن حالت Mock Location در دستگاه وجود دارد.',
    timeline: [
      ev(72, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد', 'تشخیص منبع موقعیت جعلی'),
      ev(64, 'فاطمه حسینی', 'گزارش بررسی و به مدیر کل ارجاع داده شد'),
      ev(20, 'امیرحسین رضایی', 'درخواست بازرسی دستگاه ثبت شد'),
    ],
  },
  {
    id: 'r-1404',
    code: 'RPT-1404',
    title: 'عدم حضور در محل کار — نوبت صبحگاهی',
    type: 'attendance',
    status: 'new',
    priority: 'normal',
    groupId: 'g-maint',
    reporterId: 'm-pouya',
    assigneeId: 'm-pouya',
    createdAt: at(34 * MIN),
    updatedAt: at(34 * MIN),
    lat: 35.7001,
    lng: 51.4902,
    description: 'عضو تیم نگهداری در شروع نوبت کاری در محدوده سایت حضور نداشته است.',
    timeline: [ev(34, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد', 'عدم ثبت حضور در بازه ۰۸:۰۰ تا ۰۸:۱۵')],
  },
  {
    id: 'r-1405',
    code: 'RPT-1405',
    title: 'توقف طولانی در محل غیرکاری',
    type: 'stop',
    status: 'pending',
    priority: 'normal',
    groupId: 'g-logistics',
    reporterId: 'm-leila',
    assigneeId: 'm-kamran',
    createdAt: at(210 * MIN),
    updatedAt: at(88 * MIN),
    lat: 35.6735,
    lng: 51.4188,
    description: 'وسیله نقلیه تیم ارسال به مدت ۴۵ دقیقه در نقطه‌ای خارج از مسیر اعلام‌شده متوقف مانده است.',
    timeline: [
      ev(210, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد', 'توقف بیش از ۳۰ دقیقه'),
      ev(196, 'لیلا شریفی', 'گزارش بررسی و به مدیر گروه ارجاع داده شد'),
      ev(88, 'کامران جعفری', 'پیگیری آغاز شد', 'راننده اعلام کرده در ترافیک سنگین بوده است'),
    ],
  },
  {
    id: 'r-1406',
    code: 'RPT-1406',
    title: 'قطع ارتباط دستگاه بیش از ۳۰ دقیقه',
    type: 'disconnect',
    status: 'resolved',
    priority: 'high',
    groupId: 'g-support',
    reporterId: 'm-sara',
    assigneeId: 'm-sara',
    createdAt: at(9 * HOUR),
    updatedAt: at(6 * HOUR),
    lat: 35.7998,
    lng: 51.4312,
    description: 'ارتباط دستگاه عضو تیم پشتیبانی از ساعت ۰۹:۴۰ قطع شده بود.',
    timeline: [
      ev(540, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد', 'عدم دریافت موقعیت به مدت ۳۰ دقیقه'),
      ev(500, 'سارا محمدی', 'پیگیری آغاز شد'),
      ev(360, 'سارا محمدی', 'گزارش حل‌شده علامت خورد', 'دستگاه وصل شد؛ علت خاموشی ناخواسته بود'),
    ],
  },
  {
    id: 'r-1407',
    code: 'RPT-1407',
    title: 'شارژ باتری زیر ۱۵ درصد',
    type: 'battery',
    status: 'resolved',
    priority: 'normal',
    groupId: 'g-sales',
    reporterId: 'm-amir',
    assigneeId: 'm-mohammad',
    createdAt: at(26 * HOUR),
    updatedAt: at(20 * HOUR),
    lat: 35.7601,
    lng: 51.4088,
    description: 'باتری دستگاه عضو تیم فروش به ۱۲ درصد رسید.',
    timeline: [
      ev(1560, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد'),
      ev(1200, 'محمدرضا کریمی', 'گزارش حل‌شده علامت خورد', 'دستگاه شارژ شد'),
    ],
  },
  {
    id: 'r-1408',
    code: 'RPT-1408',
    title: 'خروج از محدوده مجاز — منطقه تهرانپارس',
    type: 'boundary',
    status: 'rejected',
    priority: 'normal',
    groupId: 'g-maint',
    reporterId: 'm-pouya',
    assigneeId: 'm-amir',
    createdAt: at(2 * DAY),
    updatedAt: at(40 * HOUR),
    lat: 35.7031,
    lng: 51.5002,
    description: 'عبور کوتاه‌مدت از مرز محدوده در حین جابه‌جایی بین دو سایت.',
    timeline: [
      ev(2880, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد'),
      ev(2400, 'امیرحسین رضایی', 'گزارش رد شد', 'خروج در محدوده مجاز بین دو سایت ثبت شده است'),
    ],
  },
  {
    id: 'r-1409',
    code: 'RPT-1409',
    title: 'عدم حضور در محل کار — نوبت عصر',
    type: 'attendance',
    status: 'resolved',
    priority: 'high',
    groupId: 'g-logistics',
    reporterId: 'm-kamran',
    assigneeId: 'm-kamran',
    createdAt: at(3 * DAY),
    updatedAt: at(52 * HOUR),
    lat: 35.6712,
    lng: 51.4233,
    description: 'عضو تیم ارسال در نوبت عصر در انبار حاضر نشد.',
    timeline: [
      ev(4320, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد'),
      ev(3120, 'کامران جعفری', 'گزارش حل‌شده علامت خورد', 'مرخصی ساعتی ثبت‌شده در سامانه'),
    ],
  },
  {
    id: 'r-1410',
    code: 'RPT-1410',
    title: 'توقف طولانی در محل غیرکاری — ولیعصر',
    type: 'stop',
    status: 'archived',
    priority: 'low',
    groupId: 'g-marketing',
    reporterId: 'm-leila',
    assigneeId: 'm-fateme',
    createdAt: at(6 * DAY),
    updatedAt: at(4 * DAY),
    lat: 35.7199,
    lng: 51.3931,
    description: 'توقف ۵۲ دقیقه‌ای خارج از مسیر کمپین.',
    timeline: [
      ev(8640, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد'),
      ev(6000, 'فاطمه حسینی', 'گزارش بایگانی شد'),
    ],
  },
  {
    id: 'r-1411',
    code: 'RPT-1411',
    title: 'قطع ارتباط دستگاه بیش از ۳۰ دقیقه',
    type: 'disconnect',
    status: 'new',
    priority: 'high',
    groupId: 'g-support',
    reporterId: 'm-sara',
    assigneeId: 'm-sara',
    createdAt: at(55 * MIN),
    updatedAt: at(55 * MIN),
    lat: 35.8011,
    lng: 51.4338,
    description: 'آخرین موقعیت عضو تیم پشتیبانی ۵۵ دقیقه پیش ثبت شده است.',
    timeline: [ev(55, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد', 'عدم دریافت موقعیت به مدت ۳۰ دقیقه')],
  },
  {
    id: 'r-1412',
    code: 'RPT-1412',
    title: 'خروج از محدوده مجاز — تجریش',
    type: 'boundary',
    status: 'in_progress',
    priority: 'high',
    groupId: 'g-support',
    reporterId: 'm-negar',
    assigneeId: 'm-sara',
    createdAt: at(4 * HOUR),
    updatedAt: at(50 * MIN),
    lat: 35.8112,
    lng: 51.4419,
    description: 'خروج ۱۲ دقیقه‌ای از محدوده پشتیبانی.',
    timeline: [
      ev(240, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد'),
      ev(200, 'سارا محمدی', 'پیگیری آغاز شد'),
      ev(50, 'سارا محمدی', 'یادداشت ثبت شد', 'عضو در حال اعزام به مشتری خارج از محدوده بود'),
    ],
  },
  {
    id: 'r-1413',
    code: 'RPT-1413',
    title: 'عدم حضور در محل کار — دفتر مرکزی',
    type: 'attendance',
    status: 'pending',
    priority: 'critical',
    groupId: 'g-office',
    reporterId: 'm-amir',
    assigneeId: 'm-leila',
    createdAt: at(5 * HOUR),
    updatedAt: at(2 * HOUR),
    lat: 35.7552,
    lng: 51.3718,
    description: 'عضو تیم اداری در بازه کاری صبح در دفتر حضور نداشته است.',
    timeline: [
      ev(300, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد'),
      ev(120, 'لیلا شریفی', 'گزارش بررسی و به مدیر کل ارجاع داده شد'),
    ],
  },
  {
    id: 'r-1414',
    code: 'RPT-1414',
    title: 'سایر موارد — درخواست پشتیبانی دستگاه',
    type: 'other',
    status: 'resolved',
    priority: 'low',
    groupId: 'g-sales',
    reporterId: 'm-mohammad',
    assigneeId: 'm-amir',
    createdAt: at(4 * DAY),
    updatedAt: at(3 * DAY),
    lat: 35.7491,
    lng: 51.4011,
    description: 'درخواست تعویض دستگاه عضو تیم فروش به دلیل کاهش دقت GPS.',
    timeline: [
      ev(5760, 'محمدرضا کریمی', 'گزارش ایجاد شد'),
      ev(4320, 'امیرحسین رضایی', 'گزارش حل‌شده علامت خورد', 'دستگاه جایگزین تحویل شد'),
    ],
  },
  {
    id: 'r-1415',
    code: 'RPT-1415',
    title: 'خروج از محدوده مجاز — بازار',
    type: 'boundary',
    status: 'rejected',
    priority: 'normal',
    groupId: 'g-logistics',
    reporterId: 'm-leila',
    assigneeId: 'm-kamran',
    createdAt: at(5 * DAY),
    updatedAt: at(4 * DAY),
    lat: 35.6691,
    lng: 51.4262,
    description: 'عبور از مرز محدوده در مسیر تحویل.',
    timeline: [
      ev(7200, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد'),
      ev(5760, 'کامران جعفری', 'گزارش رد شد', 'مسیر تحویل در محدوده مجاز بوده است'),
    ],
  },
  {
    id: 'r-1416',
    code: 'RPT-1416',
    title: 'توقف طولانی در محل غیرکاری — نارمک',
    type: 'stop',
    status: 'new',
    priority: 'normal',
    groupId: 'g-maint',
    reporterId: 'm-pouya',
    assigneeId: 'm-pouya',
    createdAt: at(12 * MIN),
    updatedAt: at(12 * MIN),
    lat: 35.7031,
    lng: 51.4719,
    description: 'توقف ۳۸ دقیقه‌ای خارج از سایت بازرسی.',
    timeline: [ev(12, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد', 'توقف بیش از ۳۰ دقیقه')],
  },
  {
    id: 'r-1417',
    code: 'RPT-1417',
    title: 'موقعیت جعلی — بررسی تکمیلی',
    type: 'mock',
    status: 'in_progress',
    priority: 'critical',
    groupId: 'g-sales',
    reporterId: 'm-amir',
    assigneeId: 'm-amir',
    createdAt: at(8 * HOUR),
    updatedAt: at(70 * MIN),
    lat: 35.7571,
    lng: 51.4072,
    description: 'بررسی تکمیلی دستگاه عضو تیم فروش به دلیل دقت غیرعادی بالا.',
    timeline: [
      ev(480, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد'),
      ev(400, 'امیرحسین رضایی', 'پیگیری آغاز شد'),
      ev(70, 'امیرحسین رضایی', 'یادداشت ثبت شد', 'دستگاه برای بازرسی فنی ارسال شد'),
    ],
  },
  {
    id: 'r-1418',
    code: 'RPT-1418',
    title: 'قطع ارتباط دستگاه بیش از ۳۰ دقیقه',
    type: 'disconnect',
    status: 'archived',
    priority: 'low',
    groupId: 'g-marketing',
    reporterId: 'm-fateme',
    assigneeId: 'm-fateme',
    createdAt: at(9 * DAY),
    updatedAt: at(7 * DAY),
    lat: 35.7201,
    lng: 51.3941,
    description: 'قطع ارتباط کوتاه‌مدت به دلیل خارج شدن از پوشش شبکه.',
    timeline: [
      ev(12960, 'سیستم', 'گزارش به‌صورت خودکار ایجاد شد'),
      ev(10080, 'فاطمه حسینی', 'گزارش بایگانی شد'),
    ],
  },
]

export const auditLog: AuditEntry[] = [
  { id: 'a-1', at: at(3 * MIN), actor: 'امیرحسین رضایی', action: 'تغییر وضعیت گزارش', target: 'RPT-1402', ip: '5.112.34.21', result: 'success' },
  { id: 'a-2', at: at(9 * MIN), actor: 'سارا محمدی', action: 'مشاهده مسیر حرکت عضو', target: 'نگار موسوی', ip: '5.112.34.88', result: 'success' },
  { id: 'a-3', at: at(14 * MIN), actor: 'حسین عباسی', action: 'تلاش برای ورود', target: 'حسین عباسی', ip: '37.129.201.7', result: 'denied' },
  { id: 'a-4', at: at(21 * MIN), actor: 'لیلا شریفی', action: 'خروجی گزارش عملیاتی', target: 'گزارش گروه پشتیبانی', ip: '5.112.34.14', result: 'success' },
  { id: 'a-5', at: at(33 * MIN), actor: 'کامران جعفری', action: 'ویرایش محدوده گروه', target: 'تیم لجستیک و ارسال', ip: '5.112.34.52', result: 'success' },
  { id: 'a-6', at: at(41 * MIN), actor: 'فاطمه حسینی', action: 'غیرفعالسازی کاربر', target: 'الهام یوسفی', ip: '5.112.34.61', result: 'success' },
  { id: 'a-7', at: at(58 * MIN), actor: 'امیرحسین رضایی', action: 'تغییر نقش کاربر', target: 'پویا صادقی', ip: '5.112.34.21', result: 'success' },
  { id: 'a-8', at: at(74 * MIN), actor: 'سارا محمدی', action: 'تلاش برای مشاهده گزارش گروه دیگر', target: 'RPT-1403', ip: '5.112.34.88', result: 'denied' },
  { id: 'a-9', at: at(96 * MIN), actor: 'لیلا شریفی', action: 'خروجی فایل اکسل', target: 'گزارش‌های امروز', ip: '5.112.34.14', result: 'success' },
  { id: 'a-10', at: at(2 * HOUR), actor: 'پویا صادقی', action: 'افزودن یادداشت به گزارش', target: 'RPT-1404', ip: '5.112.34.77', result: 'success' },
  { id: 'a-11', at: at(3 * HOUR), actor: 'امیرحسین رضایی', action: 'تغییر تنظیمات نگهداشت داده', target: '90 روز', ip: '5.112.34.21', result: 'success' },
  { id: 'a-12', at: at(5 * HOUR), actor: 'محمدرضا کریمی', action: 'ورود به سامانه', target: 'محمدرضا کریمی', ip: '37.129.201.44', result: 'success' },
  { id: 'a-13', at: at(8 * HOUR), actor: 'الهام یوسفی', action: 'تلاش برای ورود', target: 'الهام یوسفی', ip: '37.129.201.9', result: 'denied' },
  { id: 'a-14', at: at(11 * HOUR), actor: 'کامران جعفری', action: 'تعریف گروه جدید', target: 'تیم ارسال غرب', ip: '5.112.34.52', result: 'success' },
]

export const activity: ActivityItem[] = [
  { id: 'act-1', at: at(2 * MIN), actor: 'سارا محمدی', text: 'گزارش RPT-1412 را به «در حال پیگیری» تغییر داد', kind: 'report' },
  { id: 'act-2', at: at(9 * MIN), actor: 'سیستم', text: '۳ نمونه موقعیت با دقت غیرعادی در تیم بازاریابی ثبت شد', kind: 'system' },
  { id: 'act-3', at: at(14 * MIN), actor: 'لیلا شریفی', text: 'گزارش عملیاتی گروه پشتیبانی را دانلود کرد', kind: 'report' },
  { id: 'act-4', at: at(21 * MIN), actor: 'کامران جعفری', text: 'محدوده تیم لجستیک را ویرایش کرد', kind: 'member' },
  { id: 'act-5', at: at(33 * MIN), actor: 'امیرحسین رضایی', text: 'یادداشت جدید در گزارش RPT-1402 ثبت کرد', kind: 'report' },
  { id: 'act-6', at: at(48 * MIN), actor: 'پویا صادقی', text: 'دستگاه جدید «Redmi Note 12» را به سیستم معرفی کرد', kind: 'member' },
  { id: 'act-7', at: at(70 * MIN), actor: 'سیستم', text: 'به‌روزرسانی خودکار آخرین موقعیت اعضا انجام شد', kind: 'system' },
  { id: 'act-8', at: at(95 * MIN), actor: 'نگار موسوی', text: 'حضور در سایت مشتری را ثبت کرد', kind: 'member' },
]

export const reportSeries: DayPoint[] = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(Date.now() - (13 - i) * DAY)
  const weekday = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'][d.getDay()]
  const base = [6, 9, 7, 11, 8, 4, 3, 10, 12, 9, 14, 8, 5, 13][i]
  return { label: weekday, count: base }
})

/**
 * Live mode swaps the source arrays without touching the pages: the store binds
 * the API payload here once per load, and every helper below reads through it.
 */
let liveSource: { members: Member[]; groups: Group[]; reports: Report[] } | null = null

export function bindLiveData(source: { members: Member[]; groups: Group[]; reports: Report[] } | null) {
  liveSource = source
}

export function liveMembers(): Member[] {
  return liveSource?.members ?? members
}

export function liveGroups(): Group[] {
  return liveSource?.groups ?? groups
}

export function liveReports(): Report[] {
  return liveSource?.reports ?? reports
}

export function statusCounts(source: Report[] = liveReports()): Record<ReportStatus, number> {
  const counts: Record<ReportStatus, number> = {
    new: 0,
    pending: 0,
    in_progress: 0,
    resolved: 0,
    rejected: 0,
    archived: 0,
  }
  for (const r of source) counts[r.status] += 1
  return counts
}

export function memberById(id: string): Member | undefined {
  return liveMembers().find((m) => m.id === id)
}

export function groupById(id: string): Group | undefined {
  return liveGroups().find((g) => g.id === id)
}
