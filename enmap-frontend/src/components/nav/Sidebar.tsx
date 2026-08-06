import { LayoutGroup, motion } from 'framer-motion';
import {
  Activity,
  Bell,
  Building2,
  FileText,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Monitor,
  Network,
  Settings,
  type LucideIcon,
  Wifi
} from 'lucide-react';
import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

interface NavItem {
  icon: LucideIcon;
  label: string;
  path: string;
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Monitor, label: 'Devices', path: '/devices' },
  { icon: Network, label: 'Subnets', path: '/subnets' },
  { icon: Globe, label: 'IP Allocations', path: '/ip-allocations' },
  { icon: Building2, label: 'Departments', path: '/departments' },
  { icon: Layers, label: 'VLANs', path: '/vlans' },
  { icon: Activity, label: 'Interfaces', path: '/interfaces' },
  { icon: Bell, label: 'Alerts', path: '/alerts' },
  { icon: FileText, label: 'Audit Logs', path: '/audit-logs' },
  { icon: Settings, label: 'Settings', path: '/settings' }
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { auth, logout } = useAuth();

  const activeItem = useMemo(
    () => navItems.find((item) => location.pathname === item.path) ?? navItems[0],
    [location.pathname]
  );

  return (
    <aside className="liquid-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">ENMAP</div>
        <p>Network control plane</p>
      </div>

      <div className="sidebar-divider" />

      <LayoutGroup id="sidebar-nav">
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const active = activeItem.path === item.path;
            return (
              <NavRow
                key={item.path}
                item={item}
                isActive={active}
                onClick={() => navigate(item.path)}
              />
            );
          })}
        </nav>
      </LayoutGroup>

      <div className="sidebar-footer liquid-footer">
        <div className="auth-chip glass-chip">
          <span>{auth?.username}</span>
          <small>{auth?.role}</small>
        </div>
        <motion.button
          type="button"
          onClick={logout}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="sidebar-signout"
        >
          <LogOut size={15} />
          <span>Sign out</span>
        </motion.button>
      </div>
    </aside>
  );
}

function NavRow({ item, isActive, onClick }: { item: NavItem; isActive: boolean; onClick: () => void }) {
  const Icon = item.icon;

  return (
    <button type="button" onClick={onClick} className="sidebar-row" aria-current={isActive ? 'page' : undefined}>
      {isActive ? (
        <motion.div
          layoutId="liquidPill"
          className="sidebar-pill"
          transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.8 }}
        />
      ) : null}

      {!isActive ? <div className="sidebar-hover-ghost" /> : null}

      <span className={`sidebar-icon ${isActive ? 'is-active' : ''}`}>
        <Icon size={16} />
      </span>

      <span className="sidebar-label">{item.label}</span>

      {isActive ? <motion.span layoutId="activeDot" className="sidebar-dot" transition={{ type: 'spring', stiffness: 380, damping: 30 }} /> : null}
    </button>
  );
}