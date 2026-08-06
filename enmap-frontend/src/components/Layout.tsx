import { useEffect, useState } from 'react';
import { BadgeAlert } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import CanvasRevealEffect from './effects/CanvasRevealEffect';
import Sidebar from './nav/Sidebar';

export function AppLayout() {
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    let mounted = true;

    async function checkBackend() {
      try {
        const response = await fetch('/actuator/health', { cache: 'no-store' });
        if (mounted) {
          setBackendStatus(response.ok ? 'online' : 'offline');
        }
      } catch {
        if (!mounted) {
          return;
        }

        setBackendStatus('offline');
      }
    }

    void checkBackend();
    const intervalId = window.setInterval(() => { void checkBackend(); }, 5000);

    return () => {
      mounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const statusLabel = backendStatus === 'online' ? 'Backend linked' : backendStatus === 'offline' ? 'Backend disconnected' : 'Checking backend';

  return (
    <div className="app-shell">
      <CanvasRevealEffect dotColor="59,130,246" dotDensity={45} />
      <Sidebar />

      <main className="content content-with-sidebar">
        <div className="ambient-glow ambient-glow-left" />
        <div className="ambient-glow ambient-glow-right" />
        <header className="topbar">
          <div>
            <div className="eyebrow">ENMAP Control Center</div>
            <h1>Network visibility, control, and allocation</h1>
          </div>
          <div className={`topbar-status ${backendStatus === 'online' ? 'is-online' : backendStatus === 'offline' ? 'is-offline' : 'is-checking'}`}>
            <BadgeAlert size={16} />
            <span>{statusLabel}</span>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}