import { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
dayjs.locale('es')

export default function Clock() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const s = now.getSeconds()
  const m = now.getMinutes()
  const h = now.getHours() % 12

  const secDeg  = s * 6
  const minDeg  = m * 6 + s * 0.1
  const hourDeg = h * 30 + m * 0.5

  const handStyle = (deg) => ({
    transform: `rotate(${deg}deg)`,
    transformOrigin: '50% 100%',
    transition: 'transform .3s cubic-bezier(.4,2.08,.55,.44)',
  })

  return (
    <div className="clock-container">
      <svg width="130" height="130" viewBox="0 0 130 130">
        {/* Face */}
        <circle cx="65" cy="65" r="62" fill="#F0F4FA" stroke="#D1D5DB" strokeWidth="1.5" />
        <circle cx="65" cy="65" r="56" fill="#fff" />

        {/* Hour markers */}
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i * 30 - 90) * (Math.PI / 180)
          const x1 = 65 + 48 * Math.cos(angle)
          const y1 = 65 + 48 * Math.sin(angle)
          const x2 = 65 + (i % 3 === 0 ? 40 : 44) * Math.cos(angle)
          const y2 = 65 + (i % 3 === 0 ? 40 : 44) * Math.sin(angle)
          return (
            <line
              key={i}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={i % 3 === 0 ? '#1A56A0' : '#D1D5DB'}
              strokeWidth={i % 3 === 0 ? 2 : 1}
              strokeLinecap="round"
            />
          )
        })}

        {/* Hour hand */}
        <g style={handStyle(hourDeg)}>
          <rect x="63" y="27" width="4" height="38" rx="2" fill="#1C2333" />
        </g>

        {/* Minute hand */}
        <g style={handStyle(minDeg)}>
          <rect x="63.5" y="18" width="3" height="47" rx="1.5" fill="#374151" />
        </g>

        {/* Second hand */}
        <g style={handStyle(secDeg)}>
          <rect x="64.3" y="15" width="1.4" height="50" rx="0.7" fill="#1A56A0" />
          {/* Tail */}
          <rect x="64.3" y="66" width="1.4" height="12" rx="0.7" fill="#1A56A0" />
        </g>

        {/* Center dot */}
        <circle cx="65" cy="65" r="3.5" fill="#1A56A0" />
        <circle cx="65" cy="65" r="1.5" fill="#fff" />

        {/* CC brand at 6 o'clock position */}
        <text x="65" y="88" textAnchor="middle" fontSize="7" fill="#9CA3AF" fontFamily="Inter, sans-serif" fontWeight="500">CC</text>
      </svg>

      <div className="clock-digital">
        {now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </div>
      <div className="clock-date-str">
        {dayjs(now).format('dddd, D [de] MMMM [de] YYYY')}
      </div>
    </div>
  )
}
