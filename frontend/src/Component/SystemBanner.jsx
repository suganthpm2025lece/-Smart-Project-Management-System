
import { useEffect, useState } from 'react'
import { Activity, CalendarDays, Wifi, WifiOff } from 'lucide-react'
import { api } from '../services/api'

function getSystemTime() {
  return new Date()
}

function SystemBanner() {
  const [now, setNow] = useState(getSystemTime)
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [backendStatus, setBackendStatus] = useState('checking')

  useEffect(() => {
    let active = true

    const checkHealth = async () => {
      if (!navigator.onLine) {
        if (active) setBackendStatus('offline')
        return
      }

      try {
        const health = await api.health.check()

        if (!active) return

        setBackendStatus(
          health.database === 'connected' ? 'connected' : 'degraded'
        )
      } catch {
        if (active) setBackendStatus('offline')
      }
    }

    checkHealth()

    const clock = window.setInterval(() => {
      setNow(getSystemTime())
    }, 1000)

    const healthPoll = window.setInterval(checkHealth, 30000)

    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine)
      checkHealth()
    }

    window.addEventListener('online', updateOnlineStatus)
    window.addEventListener('offline', updateOnlineStatus)

    return () => {
      active = false
      window.clearInterval(clock)
      window.clearInterval(healthPoll)
      window.removeEventListener('online', updateOnlineStatus)
      window.removeEventListener('offline', updateOnlineStatus)
    }
  }, [])

  const date = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(now)

  const time = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(now)

  const isHealthy = isOnline && backendStatus === 'connected'

  const statusLabel = !isOnline
    ? 'Offline'
    : backendStatus === 'connected'
      ? 'API & DB connected'
      : backendStatus === 'degraded'
        ? 'DB disconnected'
        : backendStatus === 'checking'
          ? 'Checking API…'
          : 'Backend unreachable'

  return (
    <section className="system-banner" aria-label="System status">

      <div className="banner-copy">

        <span className="banner-icon">
          <Activity size={19} />
        </span>

        <div className="banner-text">
          <p className="banner-title">
            Smart Project Management System
          </p>

          <p className="banner-subtitle">
            Your work, in sync and on track.
          </p>
        </div>

      </div>

      <div className="banner-meta">

        <span
          className={`connection-status ${
            isHealthy ? 'online' : 'offline'
          }`}
          aria-live="polite"
        >
          {isHealthy ? <Wifi size={15} /> : <WifiOff size={15} />}
          {statusLabel}
        </span>

        <span className="banner-date">
          <CalendarDays size={15} />
          {date}
        </span>

        <time
          className="banner-clock"
          dateTime={now.toISOString()}
        >
          {time}
        </time>

      </div>

    </section>
  )
}

export default SystemBanner
