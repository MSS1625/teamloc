import type { DayPoint, ReportStatus } from '../types'
import { STATUS_LABEL } from '../types'
import { faNum } from '../lib/format'

export function DonutChart({
  data,
  size = 168,
  thickness = 20,
  centerLabel,
  centerValue,
}: {
  data: { key: ReportStatus; value: number; color: string }[]
  size?: number
  thickness?: number
  centerLabel?: string
  centerValue?: string
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0)
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <div className="donut-wrap">
      <div className="donut" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="donut__svg">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eef2f8" strokeWidth={thickness} />
          {data.map((slice) => {
            const fraction = total === 0 ? 0 : slice.value / total
            const dash = fraction * circumference
            const circle = (
              <circle
                key={slice.key}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={thickness}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{ transition: 'stroke-dasharray .5s ease' }}
              />
            )
            offset += dash
            return circle
          })}
        </svg>
        <div className="donut__center">
          <strong>{centerValue ?? faNum(total)}</strong>
          <span>{centerLabel ?? 'گزارش'}</span>
        </div>
      </div>
      <ul className="legend">
        {data.map((d) => (
          <li key={d.key}>
            <span className="legend__swatch" style={{ background: d.color }} />
            <span className="legend__label">{STATUS_LABEL[d.key]}</span>
            <span className="legend__value">{faNum(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function BarChart({
  data,
  color = '#2563eb',
  height = 150,
}: {
  data: DayPoint[]
  color?: string
  height?: number
}) {
  const max = Math.max(...data.map((d) => d.count), 1)
  const barWidth = 18
  const gap = 12
  const width = data.length * (barWidth + gap)

  return (
    <div className="chart-scroll">
      <svg viewBox={`0 0 ${width} ${height + 26}`} style={{ width: '100%', height: height + 26 }} preserveAspectRatio="none">
        {[0.25, 0.5, 0.75, 1].map((t) => (
          <line
            key={t}
            x1={0}
            x2={width}
            y1={height - height * t}
            y2={height - height * t}
            stroke="#eef2f8"
            strokeWidth={1}
          />
        ))}
        {data.map((d, i) => {
          const h = (d.count / max) * (height - 10)
          const x = i * (barWidth + gap) + gap / 2
          const isMax = d.count === max
          return (
            <g key={i}>
              <rect
                x={x}
                y={height - h}
                width={barWidth}
                height={h}
                rx={5}
                fill={isMax ? color : `${color}33`}
              />
              <text
                x={x + barWidth / 2}
                y={height + 18}
                textAnchor="middle"
                fontSize={10.5}
                fill="#94a3b8"
              >
                {d.label}
              </text>
              <text
                x={x + barWidth / 2}
                y={height - h - 6}
                textAnchor="middle"
                fontSize={10}
                fill={isMax ? color : '#94a3b8'}
                fontWeight={isMax ? 700 : 400}
              >
                {faNum(d.count)}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function AreaChart({
  data,
  color = '#0891b2',
  height = 96,
}: {
  data: number[]
  color?: string
  height?: number
}) {
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const range = max - min || 1
  const step = 100 / (data.length - 1)
  const points = data.map((v, i) => [i * step, 100 - ((v - min) / range) * 100] as const)

  const line = points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`)
    .join(' ')
  const area = `${line} L100,100 L0,100 Z`

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="area-chart" style={{ height }}>
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.28} />
          <stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#areaFill)" />
      <path d={line} fill="none" stroke={color} strokeWidth={1.8} vectorEffect="non-scaling-stroke" />
      {points.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === points.length - 1 ? 2.6 : 1.4} fill="#fff" stroke={color} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  )
}

export function Sparkline({ data, color = '#10b981', height = 40 }: { data: number[]; color?: string; height?: number }) {
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const range = max - min || 1
  const step = 100 / (data.length - 1)
  const line = data
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(2)},${(100 - ((v - min) / range) * 100).toFixed(2)}`)
    .join(' ')
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ height, width: '100%' }}>
      <path d={`${line} L100,100 L0,100 Z`} fill={`${color}1f`} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function Ring({ value, size = 46, stroke = 5, color = '#10b981', label }: { value: number; size?: number; stroke?: number; color?: string; label?: string }) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const dash = (value / 100) * circumference
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eef2f8" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="ring__label">{label ?? `${faNum(value)}٪`}</span>
    </div>
  )
}
