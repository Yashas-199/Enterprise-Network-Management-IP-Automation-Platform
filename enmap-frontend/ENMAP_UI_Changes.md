# ENMAP UI Upgrade — Changes Documentation
> **3 targeted upgrades** to your existing frontend.
> Each section is self-contained: full component code + exact integration steps.

---

## WHAT WE ARE CHANGING

| # | What | Where | Effect |
|---|------|--------|--------|
| 1 | **Canvas Reveal Effect** background | All authenticated pages | Blue dot-matrix that always animates — like the screenshot you shared |
| 2 | **Lamp Effect** on Login | `LoginPage.tsx` | Exact Aceternity cyan cone from top, ENMAP brand below it |
| 3 | **Liquid Glass Sidebar** | `Sidebar.tsx` / nav component | iOS 26 frosted-glass pill that morphs between items with spring physics |

---

## CHANGE 1 — Canvas Reveal Effect Background

### What it does
Renders a full-screen canvas of animated blue dots that drift, pulse and reveal continuously — always on, never on hover-only. Matches the screenshot you shared (blue dot matrix fading to dark at bottom).

### File to CREATE: `src/components/effects/CanvasRevealEffect.tsx`

```tsx
import React, { useEffect, useRef } from 'react';

interface Dot {
  x: number;
  y: number;
  baseOpacity: number;
  phase: number;
  speed: number;
  size: number;
}

interface CanvasRevealEffectProps {
  /** dot color as rgb triplet e.g. "59,130,246" for blue */
  dotColor?: string;
  /** how many columns of dots */
  dotDensity?: number;
  className?: string;
}

const CanvasRevealEffect: React.FC<CanvasRevealEffectProps> = ({
  dotColor = '59,130,246',
  dotDensity = 40,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let dots: Dot[] = [];
    let cols = 0;
    let rows = 0;
    let cellW = 0;
    let cellH = 0;

    const buildGrid = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = dotDensity;
      cellW = canvas.width / cols;
      rows = Math.ceil(canvas.height / cellW);
      cellH = cellW;

      dots = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          // Vertical gradient: top rows are more opaque (blue), bottom rows fade to near-zero
          const verticalFade = 1 - (r / rows) * 0.85;
          dots.push({
            x: c * cellW + cellW / 2,
            y: r * cellH + cellH / 2,
            baseOpacity: verticalFade * (0.2 + Math.random() * 0.5),
            phase: Math.random() * Math.PI * 2,
            speed: 0.008 + Math.random() * 0.012,
            size: 1 + Math.random() * 1.2,
          });
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Dark background gradient (blue at top → almost-black at bottom)
      const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bg.addColorStop(0, 'rgba(4,14,40,1)');
      bg.addColorStop(0.5, 'rgba(3,8,24,1)');
      bg.addColorStop(1, 'rgba(5,5,5,1)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw dots
      dots.forEach((dot) => {
        dot.phase += dot.speed;
        const pulse = 0.5 + 0.5 * Math.sin(dot.phase);
        const opacity = dot.baseOpacity * (0.4 + 0.6 * pulse);

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dotColor},${opacity})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };

    buildGrid();
    draw();

    const onResize = () => buildGrid();
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [dotColor, dotDensity]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-0 ${className}`}
    />
  );
};

export default CanvasRevealEffect;
```

### Integration — edit your Layout / AppShell

Find wherever you render authenticated pages (likely `AppRouter.tsx` or a layout component). Replace the `NetworkBackground` import with `CanvasRevealEffect`:

```tsx
// REMOVE this line:
import NetworkBackground from '../components/effects/NetworkBackground';

// ADD this line:
import CanvasRevealEffect from '../components/effects/CanvasRevealEffect';
```

Then in JSX, replace:
```tsx
// REMOVE:
<NetworkBackground />

// ADD:
<CanvasRevealEffect dotColor="59,130,246" dotDensity={45} />
```

> **Tip**: Keep `NetworkBackground.tsx` around — you won't delete it, just stop using it in the shell. If you want a blue-cyan-purple mix add a second canvas with `dotColor="6,182,212"` at lower density (15).

---

## CHANGE 2 — Aceternity Lamp Effect on Login Page

### What it does
Exact replica of the Aceternity lamp component — a cyan/blue horizontal line at mid-screen with a cone of soft light expanding downward. The ENMAP branding sits inside the cone below the line. Replaces your current login hero background.

### File to CREATE: `src/components/effects/AceternityLamp.tsx`

```tsx
import React from 'react';
import { motion } from 'framer-motion';

/**
 * Exact Aceternity Lamp Effect — self-contained.
 * Wrap your login content with this.
 */
const AceternityLamp: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden"
      style={{ backgroundColor: '#030712' }}
    >
      {/* ── Lamp assembly ── */}
      <div className="relative isolate flex w-full flex-1 scale-y-125 items-center justify-center">

        {/* Left cone arm */}
        <motion.div
          initial={{ opacity: 0.5, width: '15rem' }}
          animate={{ opacity: 1, width: '30rem' }}
          transition={{ delay: 0.3, duration: 0.8, ease: 'easeInOut' }}
          style={{
            backgroundImage:
              'conic-gradient(var(--conic-position), var(--tw-gradient-stops))',
            // @ts-ignore
            '--conic-position': 'from 70deg at calc(50% - 1px) 50%',
          }}
          className="absolute inset-auto right-1/2 h-56 overflow-visible w-[30rem]
            bg-gradient-conic from-cyan-500 via-transparent to-transparent
            text-white [--conic-position:from_70deg_at_calc(50%_-_1px)_50%]"
        />

        {/* Right cone arm */}
        <motion.div
          initial={{ opacity: 0.5, width: '15rem' }}
          animate={{ opacity: 1, width: '30rem' }}
          transition={{ delay: 0.3, duration: 0.8, ease: 'easeInOut' }}
          style={{
            backgroundImage:
              'conic-gradient(var(--conic-position), var(--tw-gradient-stops))',
          }}
          className="absolute inset-auto left-1/2 h-56 w-[30rem]
            bg-gradient-conic from-transparent via-transparent to-cyan-500
            text-white [--conic-position:from_290deg_at_calc(50%_+_1px)_50%]"
        />

        {/* Blur bloom below lamp line */}
        <div className="absolute inset-auto z-20 h-36 w-[28rem] -translate-y-1/2 rounded-full bg-cyan-500 opacity-50 blur-3xl" />

        {/* The lamp line itself */}
        <motion.div
          initial={{ width: '8rem' }}
          animate={{ width: '16rem' }}
          transition={{ delay: 0.3, duration: 0.8, ease: 'easeInOut' }}
          className="absolute inset-auto z-50 h-0.5 w-[16rem] -translate-y-[7rem] bg-cyan-400"
        />

        {/* Soft radial glow behind content */}
        <div className="absolute inset-auto z-40 h-44 w-full -translate-y-[12.5rem]
          bg-[#030712]" />
      </div>

      {/* ── Content slot — sits below the lamp ── */}
      <div className="relative z-50 flex -translate-y-80 flex-col items-center px-5">
        {children}
      </div>
    </div>
  );
};

export default AceternityLamp;
```

> **Why `scale-y-125` and `-translate-y-80`?** That's exactly how Aceternity positions it — the cone stretches vertically and the content is pulled up into the cone's glow zone.

### Integration — rewrite `LoginPage.tsx`

Replace your entire `LoginPage.tsx` with this:

```tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Network, Lock, User, Mail, AlertCircle } from 'lucide-react';
import AceternityLamp from '../components/effects/AceternityLamp';
import { useAuth } from '../context/AuthContext';

type Mode = 'login' | 'register';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [regForm, setRegForm] = useState({
    username: '', email: '', password: '', role: 'ENGINEER' as const,
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(loginForm);
      navigate('/dashboard');
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message || 'Invalid credentials'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(regForm);
      setMode('login');
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message || 'Registration failed'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AceternityLamp>
      {/* ── Brand ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="flex flex-col items-center mb-8"
      >
        <div className="mb-4 flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.3)' }}
          >
            <Network size={22} className="text-cyan-400" />
          </div>
        </div>

        <h1
          className="text-6xl md:text-7xl font-black tracking-tight text-white mb-2 text-center"
          style={{ textShadow: '0 0 40px rgba(6,182,212,0.6)' }}
        >
          ENMAP
        </h1>

        <p className="text-cyan-400 font-mono text-xs tracking-[0.3em] uppercase mb-2">
          Enterprise Network Mapper
        </p>

        <p className="text-slate-500 text-sm text-center max-w-xs">
          Visualize, Monitor and Secure Enterprise Networks
        </p>
      </motion.div>

      {/* ── Auth Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, type: 'spring', stiffness: 180 }}
        className="w-full max-w-sm"
        style={{
          background: 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '1rem',
          padding: '1.5rem',
        }}
      >
        {/* Tab switcher */}
        <div
          className="flex p-1 mb-5"
          style={{
            background: 'rgba(255,255,255,0.05)',
            borderRadius: '0.75rem',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {(['login', 'register'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(''); }}
              className="flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all duration-200"
              style={{
                background: mode === m ? 'rgba(6,182,212,0.8)' : 'transparent',
                color: mode === m ? '#fff' : 'rgba(148,163,184,1)',
                boxShadow: mode === m ? '0 0 20px rgba(6,182,212,0.3)' : 'none',
              }}
            >
              {m === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 mb-4 px-3 py-2.5 rounded-lg text-sm"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}
            >
              <AlertCircle size={14} />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Forms */}
        <AnimatePresence mode="wait">
          {mode === 'login' ? (
            <motion.form
              key="login"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleLogin}
              className="space-y-3"
            >
              <LampInput
                icon={<User size={15} />}
                type="text" placeholder="Username"
                value={loginForm.username}
                onChange={(v) => setLoginForm({ ...loginForm, username: v })}
              />
              <LampInput
                icon={<Lock size={15} />}
                type={showPwd ? 'text' : 'password'}
                placeholder="Password"
                value={loginForm.password}
                onChange={(v) => setLoginForm({ ...loginForm, password: v })}
                rightIcon={
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="text-slate-500 hover:text-slate-300 transition-colors">
                    {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                }
              />
              <LampButton loading={loading} color="cyan">Sign In</LampButton>
            </motion.form>
          ) : (
            <motion.form
              key="register"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleRegister}
              className="space-y-3"
            >
              <LampInput icon={<User size={15} />} type="text" placeholder="Username"
                value={regForm.username} onChange={(v) => setRegForm({ ...regForm, username: v })} />
              <LampInput icon={<Mail size={15} />} type="email" placeholder="Email"
                value={regForm.email} onChange={(v) => setRegForm({ ...regForm, email: v })} />
              <LampInput
                icon={<Lock size={15} />}
                type={showPwd ? 'text' : 'password'}
                placeholder="Password (min 8 chars)"
                value={regForm.password}
                onChange={(v) => setRegForm({ ...regForm, password: v })}
                rightIcon={
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="text-slate-500 hover:text-slate-300">
                    {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                }
              />
              <select
                value={regForm.role}
                onChange={(e) => setRegForm({ ...regForm, role: e.target.value as typeof regForm.role })}
                className="w-full px-3 py-2.5 text-sm rounded-xl outline-none transition-all"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#e2e8f0',
                }}
              >
                <option value="VIEWER">Viewer (Read-only)</option>
                <option value="ENGINEER">Engineer</option>
                <option value="ADMIN">Admin</option>
              </select>
              <LampButton loading={loading} color="blue">Create Account</LampButton>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </AceternityLamp>
  );
};

/* ── Shared sub-components ── */

const LampInput: React.FC<{
  icon: React.ReactNode;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  rightIcon?: React.ReactNode;
}> = ({ icon, type, placeholder, value, onChange, rightIcon }) => (
  <div className="relative">
    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">{icon}</span>
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required
      className="w-full pl-9 pr-9 py-2.5 text-sm rounded-xl outline-none transition-all duration-200"
      style={{
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        color: '#e2e8f0',
      }}
      onFocus={(e) => {
        e.target.style.borderColor = 'rgba(6,182,212,0.5)';
        e.target.style.boxShadow = '0 0 15px rgba(6,182,212,0.15)';
      }}
      onBlur={(e) => {
        e.target.style.borderColor = 'rgba(255,255,255,0.1)';
        e.target.style.boxShadow = 'none';
      }}
    />
    {rightIcon && (
      <span className="absolute right-3 top-1/2 -translate-y-1/2">{rightIcon}</span>
    )}
  </div>
);

const LampButton: React.FC<{
  loading?: boolean;
  color: 'cyan' | 'blue';
  children: React.ReactNode;
}> = ({ loading, color, children }) => {
  const styles = {
    cyan: {
      background: 'linear-gradient(135deg, rgba(6,182,212,0.9), rgba(8,145,178,0.9))',
      boxShadow: '0 0 20px rgba(6,182,212,0.3)',
    },
    blue: {
      background: 'linear-gradient(135deg, rgba(59,130,246,0.9), rgba(37,99,235,0.9))',
      boxShadow: '0 0 20px rgba(59,130,246,0.3)',
    },
  };

  return (
    <motion.button
      type="submit"
      disabled={!!loading}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      className="w-full py-2.5 rounded-xl text-sm font-semibold text-white
        flex items-center justify-center gap-2 transition-all disabled:opacity-60"
      style={styles[color]}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      )}
      {children}
    </motion.button>
  );
};

export default LoginPage;
```

### Tailwind `gradient-conic` note
The Aceternity lamp uses `bg-gradient-conic`. Add this to your `tailwind.config.ts` inside `extend`:

```ts
backgroundImage: {
  'gradient-conic':
    'conic-gradient(var(--tw-gradient-stops))',
  // ... your existing entries
},
```

---

## CHANGE 3 — Liquid Glass Sidebar (iOS 26 Style)

### What it does
Replaces your current static sidebar with a frosted-glass sidebar where the **active item indicator is a spring-animated liquid pill** that slides and morphs between items — exactly like iOS 26's Dynamic Island / Liquid Glass effect.

Key mechanics:
- `layoutId="liquidPill"` — Framer Motion's shared layout system makes the pill **morph and flow** between positions automatically
- `type: 'spring'` with high stiffness — gives the rubber/liquid stretch feel
- `backdrop-filter: blur` on the pill itself — the glass refraction effect
- Icon glow on active item

### File to CREATE: `src/components/nav/Sidebar.tsx`

```tsx
import React, { useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, LayoutGroup } from 'framer-motion';
import {
  LayoutDashboard,
  Monitor,
  Network,
  Globe,
  Building2,
  Wifi,
  Bell,
  FileText,
  Settings,
  LogOut,
  Layers,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  icon: LucideIcon;
  label: string;
  path: string;
}

const NAV_ITEMS: NavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard',    path: '/dashboard' },
  { icon: Monitor,         label: 'Devices',       path: '/devices' },
  { icon: Network,         label: 'Subnets',        path: '/subnets' },
  { icon: Globe,           label: 'IP Allocations', path: '/ip-allocations' },
  { icon: Building2,       label: 'Departments',    path: '/departments' },
  { icon: Layers,          label: 'VLANs',          path: '/vlans' },
  { icon: Wifi,            label: 'Interfaces',     path: '/interfaces' },
  { icon: Bell,            label: 'Alerts',         path: '/alerts' },
  { icon: FileText,        label: 'Audit Logs',     path: '/audit-logs' },
  { icon: Settings,        label: 'Settings',       path: '/settings' },
];

const Sidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <aside
      className="fixed left-0 top-0 h-screen w-56 flex flex-col z-40 select-none"
      style={{
        background: 'rgba(5,5,15,0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* ── Logo ── */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-2.5 mb-1">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{
              background: 'rgba(59,130,246,0.2)',
              border: '1px solid rgba(59,130,246,0.3)',
              boxShadow: '0 0 12px rgba(59,130,246,0.2)',
            }}
          >
            <Network size={16} className="text-blue-400" />
          </div>
          <span className="font-black text-white text-lg tracking-tight">ENMAP</span>
        </div>
        <p className="text-slate-600 text-xs pl-10">Network control plane</p>
      </div>

      {/* Divider */}
      <div className="mx-4 mb-3" style={{ height: '1px', background: 'rgba(255,255,255,0.05)' }} />

      {/* ── Nav Items ── */}
      <nav className="flex-1 px-3 overflow-y-auto space-y-0.5">
        {/*
          LayoutGroup is the key to the Liquid Glass effect.
          It tells Framer Motion that all children share the same
          animation coordinate space, allowing the pill to morph
          and interpolate between positions smoothly.
        */}
        <LayoutGroup id="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <NavRow
              key={item.path}
              item={item}
              isActive={location.pathname === item.path}
              onClick={() => navigate(item.path)}
            />
          ))}
        </LayoutGroup>
      </nav>

      {/* ── User Footer ── */}
      <div className="px-3 pb-5 mt-2">
        <div
          className="mb-2 px-3 py-2.5 rounded-xl"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold text-white"
              style={{ background: 'rgba(59,130,246,0.25)' }}
            >
              {user?.username?.[0]?.toUpperCase() ?? 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-medium truncate">{user?.username}</p>
              <p className="text-blue-400 text-[10px] font-mono">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Sign out — liquid glass on hover */}
        <motion.button
          onClick={logout}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm
            text-slate-400 hover:text-red-400 transition-colors duration-200 group"
          style={{ border: '1px solid rgba(255,255,255,0.05)' }}
        >
          <LogOut size={15} className="shrink-0 group-hover:text-red-400 transition-colors" />
          <span className="text-xs">Sign out</span>
        </motion.button>
      </div>
    </aside>
  );
};

/* ── Single nav row with liquid glass pill ── */
const NavRow: React.FC<{
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
}> = ({ item, isActive, onClick }) => {
  const Icon = item.icon;

  return (
    <button
      onClick={onClick}
      className="relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
        text-left transition-colors duration-150 group"
      style={{ color: isActive ? '#fff' : 'rgba(148,163,184,1)' }}
    >
      {/*
        THE LIQUID GLASS PILL
        ─────────────────────
        layoutId="liquidPill" makes ONE shared div that morphs
        between whichever NavRow is active. Framer calculates
        the positions and spring-interpolates between them.

        The backdrop-filter + border creates the frosted glass look.
        The boxShadow creates the blue glow inside the pill.
      */}
      {isActive && (
        <motion.div
          layoutId="liquidPill"
          className="absolute inset-0 rounded-xl"
          transition={{
            type: 'spring',
            stiffness: 380,
            damping: 30,
            mass: 0.8,
          }}
          style={{
            background:
              'linear-gradient(135deg, rgba(59,130,246,0.18), rgba(99,102,241,0.12))',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            border: '1px solid rgba(59,130,246,0.25)',
            boxShadow:
              '0 0 0 1px rgba(59,130,246,0.1), inset 0 1px 0 rgba(255,255,255,0.08), 0 4px 15px rgba(59,130,246,0.1)',
          }}
        />
      )}

      {/* Hover ghost (only when inactive) */}
      {!isActive && (
        <motion.div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-150"
          style={{ background: 'rgba(255,255,255,0.04)' }}
        />
      )}

      {/* Icon */}
      <span
        className="relative z-10 shrink-0 transition-all duration-200"
        style={{
          color: isActive ? '#60a5fa' : 'rgba(100,116,139,1)',
          filter: isActive ? 'drop-shadow(0 0 6px rgba(59,130,246,0.6))' : 'none',
        }}
      >
        <Icon size={16} />
      </span>

      {/* Label */}
      <span className="relative z-10 text-sm font-medium truncate">
        {item.label}
      </span>

      {/* Active dot */}
      {isActive && (
        <motion.span
          layoutId="activeDot"
          className="relative z-10 ml-auto w-1.5 h-1.5 rounded-full bg-blue-400"
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          style={{ boxShadow: '0 0 6px rgba(59,130,246,0.8)' }}
        />
      )}
    </button>
  );
};

export default Sidebar;
```

### Integration — update your layout

In your `AppRouter.tsx` or whatever file renders the app shell, add the sidebar:

```tsx
// ADD import:
import Sidebar from '../components/nav/Sidebar';

// In the AppShell component JSX — replace your current nav with:
const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex min-h-screen bg-[#050505]">
    {/* Canvas background — always behind everything */}
    <CanvasRevealEffect dotColor="59,130,246" dotDensity={45} />

    {/* Liquid Glass Sidebar */}
    <Sidebar />

    {/* Main content — shifted right by sidebar width (14rem = w-56) */}
    <main className="relative z-10 flex-1 ml-56 p-8 pb-12 min-h-screen">
      {/* Ambient glow blobs */}
      <div
        className="fixed top-0 left-1/3 w-96 h-96 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      {children}
    </main>
  </div>
);
```

---

## COMPLETE CHECKLIST

Follow this order to apply all three changes:

```
□ STEP 1 — Create CanvasRevealEffect
  Create: src/components/effects/CanvasRevealEffect.tsx  (copy Change 1 code)

□ STEP 2 — Create AceternityLamp
  Create: src/components/effects/AceternityLamp.tsx      (copy Change 2 code)

□ STEP 3 — Update tailwind.config.ts
  Add 'gradient-conic' to backgroundImage in extend {}

□ STEP 4 — Replace LoginPage.tsx
  Overwrite: src/pages/LoginPage.tsx                     (copy Change 2 LoginPage)

□ STEP 5 — Create Sidebar.tsx
  Create: src/components/nav/Sidebar.tsx                 (copy Change 3 code)

□ STEP 6 — Update AppRouter / AppShell
  - Import CanvasRevealEffect (replace NetworkBackground)
  - Import Sidebar (replace old nav)
  - Update AppShell JSX to use flex layout with ml-56

□ STEP 7 — Test
  npm run dev
  → /login should show cyan lamp + branding
  → /dashboard should show blue dot matrix background
  → clicking nav items should have liquid glass pill sliding effect
```

---

## QUICK REFERENCE — Files Touched

| File | Action | Reason |
|------|--------|--------|
| `src/components/effects/CanvasRevealEffect.tsx` | **CREATE** | Always-on dot matrix background |
| `src/components/effects/AceternityLamp.tsx` | **CREATE** | Cyan lamp wrapper for login |
| `src/pages/LoginPage.tsx` | **REPLACE** | Use new lamp + cleaner form |
| `src/components/nav/Sidebar.tsx` | **CREATE** | Liquid glass nav |
| `src/components/effects/NetworkBackground.tsx` | Leave as-is (stop using) | Replaced by canvas effect |
| `tailwind.config.ts` | **EDIT** (add 1 line) | `gradient-conic` for lamp |
| `src/routes/AppRouter.tsx` | **EDIT** | Use new sidebar + canvas |

---

## ANIMATION BREAKDOWN — How the Liquid Glass Works

```
User clicks "Alerts" nav item
           │
           ▼
  NavRow for /alerts renders isActive={true}
           │
           ▼
  <motion.div layoutId="liquidPill" /> appears at /alerts position
           │
           ▼
  Framer Motion detects: "liquidPill" was last at /dashboard position
           │
           ▼
  Spring physics interpolate:
    - position.y: slides from old Y to new Y
    - borderRadius: stays 0.75rem (pill shape maintained)
    - width: adjusts to label width (morphs/stretches momentarily)
    - The spring stiffness=380, damping=30 gives the rubber snap
           │
           ▼
  Result: pill appears to FLOW like liquid between items
```

This is identical to what iOS 26 does with Dynamic Island and the new Liquid Glass system — a single shared animated element that morphs rather than two separate elements fading.

---

*ENMAP UI Changes v1.0 — 3 surgical upgrades, no full rebuild required*
