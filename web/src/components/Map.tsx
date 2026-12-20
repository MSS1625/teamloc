import { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { Group, Member } from '../types'
import { MEMBER_STATUS_LABEL } from '../types'
import { Avatar, Badge } from './ui'
import { faNum, timeAgo } from '../lib/format'
import { Icon } from './Icons'

const STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm',
      type: 'raster',
      source: 'osm',
      paint: { 'raster-opacity': 0.92, 'raster-contrast': 0.02 },
    },
  ],
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
} as maplibregl.StyleSpecification

function circlePolygon(lat: number, lng: number, radiusMeters: number) {
  const points: [number, number][] = []
  const steps = 72
  const latRad = (lat * Math.PI) / 180
  for (let i = 0; i <= steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2
    const dx = (radiusMeters / 111320) * Math.cos(angle)
    const dy = (radiusMeters / (111320 * Math.cos(latRad))) * Math.sin(angle)
    points.push([lng + dx, lat + dy])
  }
  return {
    type: 'Feature' as const,
    properties: {},
    geometry: { type: 'Polygon' as const, coordinates: [points] },
  }
}

export function MapView({
  members,
  selectedId,
  onSelect,
  zone,
  followId,
  height = '100%',
  showControls = true,
}: {
  members: Member[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  zone?: Group['zone']
  followId?: string | null
  height?: string | number
  showControls?: boolean
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map())
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [positions, setPositions] = useState<Record<string, [number, number]>>({})

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: STYLE,
      center: [51.405, 35.74],
      zoom: 11.4,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
    })
    mapRef.current = map

    map.on('load', () => setReady(true))
    map.on('error', () => {
      /* tile or glyph errors are non-fatal */
    })
    const timer = window.setTimeout(() => {
      if (!map.loaded()) setFailed(true)
    }, 7000)

    return () => {
      window.clearTimeout(timer)
      map.remove()
      mapRef.current = null
      setReady(false)
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (zone) {
      const feature = circlePolygon(zone.lat, zone.lng, zone.radius)
      map.addSource('zone', { type: 'geojson', data: feature })
      map.addLayer({
        id: 'zone-fill',
        type: 'fill',
        source: 'zone',
        paint: { 'fill-color': '#2563eb', 'fill-opacity': 0.07 },
      })
      map.addLayer({
        id: 'zone-line',
        type: 'line',
        source: 'zone',
        paint: {
          'line-color': '#2563eb',
          'line-width': 1.6,
          'line-dasharray': [3, 2],
          'line-opacity': 0.75,
        },
      })
    }
  }, [ready, zone])

  useEffect(() => {
    const next: Record<string, [number, number]> = {}
    for (const m of members) next[m.id] = [m.lng, m.lat]
    setPositions(next)
  }, [members])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    const existing = markersRef.current

    for (const m of members) {
      let marker = existing.get(m.id)
      if (!marker) {
        const el = document.createElement('button')
        el.className = `map-pin map-pin--${m.status}`
        el.style.setProperty('--pin', m.color)
        el.title = m.name
        el.innerHTML = `
          <span class="map-pin__pulse"></span>
          <span class="map-pin__body">
            <span class="map-pin__dot"></span>
          </span>
          <span class="map-pin__label">${m.name}</span>
        `
        el.addEventListener('click', (e) => {
          e.stopPropagation()
          onSelect?.(m.id)
        })
        marker = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([m.lng, m.lat])
          .addTo(map)
        existing.set(m.id, marker)
      }
      const pos = positions[m.id]
      if (pos) marker.setLngLat(pos)
      const el = marker.getElement()
      el.classList.toggle('map-pin--selected', selectedId === m.id)
      el.classList.toggle('map-pin--follow', followId === m.id)
    }

    for (const [id, marker] of existing) {
      if (!members.some((m) => m.id === id)) {
        marker.remove()
        existing.delete(id)
      }
    }
  }, [ready, members, positions, selectedId, followId, onSelect])

  useEffect(() => {
    if (!followId) return
    const timer = window.setInterval(() => {
      setPositions((prev) => {
        const base = prev[followId]
        if (!base) return prev
        return {
          ...prev,
          [followId]: [base[0] + (Math.random() - 0.5) * 0.0016, base[1] + (Math.random() - 0.5) * 0.0012],
        }
      })
    }, 1800)
    return () => window.clearInterval(timer)
  }, [followId])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    const onResize = () => map.resize()
    const observer = new ResizeObserver(onResize)
    if (containerRef.current) observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [ready])

  const selected = members.find((m) => m.id === selectedId) ?? null

  return (
    <div className="mapbox" style={{ height }}>
      <div ref={containerRef} className="mapbox__canvas" />
      {failed && (
        <div className="mapbox__fallback">
          <Icon name="map" size={26} />
          <strong>نمایش نقشه در این مرورگر ممکن نیست</strong>
          <span>موقعیت اعضا در فهرست کنار نقشه در دسترس است.</span>
        </div>
      )}
      {ready && showControls && (
        <div className="mapbox__hud">
          <span className="hud-item">
            <i className="hud-dot hud-dot--online" />
            آنلاین {faNum(members.filter((m) => m.status === 'online').length)}
          </span>
          <span className="hud-item">
            <i className="hud-dot hud-dot--offline" />
            آفلاین {faNum(members.filter((m) => m.status === 'offline').length)}
          </span>
          <span className="hud-item">
            <Icon name="target" size={14} />
            دقت میانگین {faNum(Math.round(members.filter((m) => m.accuracy > 0).reduce((s, m) => s + m.accuracy, 0) / Math.max(1, members.filter((m) => m.accuracy > 0).length)))} متر
          </span>
        </div>
      )}
      {selected && (
        <div className="map-card">
          <div className="map-card__head">
            <Avatar name={selected.name} color={selected.color} size={40} status={selected.status} />
            <div>
              <strong>{selected.name}</strong>
              <span>{selected.device} · {MEMBER_STATUS_LABEL[selected.status]}</span>
            </div>
            <button className="iconbtn" onClick={() => onSelect?.('')} aria-label="بستن">
              <Icon name="x" size={16} />
            </button>
          </div>
          <div className="map-card__grid">
            <div>
              <span>باتری</span>
              <strong className={selected.battery < 20 ? 'text-danger' : ''}>{faNum(selected.battery)}٪</strong>
            </div>
            <div>
              <span>دقت</span>
              <strong>{faNum(selected.accuracy)} متر</strong>
            </div>
            <div>
              <span>آخرین ارسال</span>
              <strong>{timeAgo(selected.lastSeen)}</strong>
            </div>
            <div>
              <span>سرعت</span>
              <strong>{faNum(selected.speed)} km/h</strong>
            </div>
          </div>
          <div className="map-card__foot">
            <Badge tone={selected.status === 'online' ? 'success' : selected.status === 'idle' ? 'warning' : 'neutral'} dot>
              {MEMBER_STATUS_LABEL[selected.status]}
            </Badge>
            <button className="btn btn--soft btn--sm" onClick={() => onSelect?.(selected.id)}>
              مشاهده مسیر
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
