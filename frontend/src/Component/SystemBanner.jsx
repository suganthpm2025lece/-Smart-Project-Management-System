import { useEffect, useState } from 'react'
import { Activity, CalendarDays, Wifi, WifiOff } from 'lucide-react'

function getSystemTime() {
  return new Date()
}

function SystemBanner() {
  const [now, setNow] = useState(getSystemTime)
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const clock = window.setInterval(() => setNow(getSystemTime()), 1000)
    const updateOnlineStatus = () => setIsOnline(navigator.onLine)

    window.addEventListener('online', updateOnlineStatus)
    window.addEventListener('offline', updateOnlineStatus)

    return () => {
      window.clearInterval(clock)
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

  return (
    <section className="system-banner" aria-label="System status">
      <div className="banner-copy">
        <span className="banner-icon">
          <Activity size={18} />
        </span>
        <div>
          <p className="banner-title">Smart Project Management System</p>
          <p className="banner-subtitle">Your work, in sync and on track.</p>
        </div>
      </div>

      <div className="banner-meta">
        <span className={`connection-status${isOnline ? ' online' : ' offline'}`}>
          {isOnline ? <Wifi size={15} /> : <WifiOff size={15} />}
          {isOnline ? 'System online' : 'Offline'}
        </span>
        <span className="banner-date">
          <CalendarDays size={15} />
          {date}
        </span>
        <time className="banner-clock" dateTime={now.toISOString()}>
          {time}
        </time>
      </div>
    </section>
  )
}

export default SystemBanner
