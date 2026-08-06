import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, RefreshCw, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { alertApi, api, auditLogApi, dashboardApi, departmentApi, deviceApi, interfaceApi, ipAllocationApi, isAxiosError, subnetApi, vlanApi } from './lib/api';
import { useAuth } from './lib/auth';
import { formatDate, formatNumber, percent } from './lib/format';
import type {
  Alert,
  AuditLog,
  DashboardMetricsResponse,
  Department,
  DepartmentRequest,
  Device,
  DeviceRequest,
  InterfaceConfigRequest,
  InterfaceConfiguration,
  IpAllocation,
  IpAllocationRequest,
  IpSummaryResponse,
  Subnet,
  SubnetCalculatorResponse,
  SubnetRequest,
  Vlan,
  VlanRequest,
  VlsmAllocationResponse
} from './lib/types';
import { Badge, Button, DataTable, Field, GlassCard, Input, LoadingState, MetricCard, Select, SectionHeader, TextArea } from './components/UI';
import AceternityLamp from './components/effects/AceternityLamp';

function parseError(error: unknown) {
  if (isAxiosError(error)) {
    const response = error.response?.data;
    if (typeof response === 'string') {
      return response;
    }

    if (response && typeof response === 'object' && 'message' in response && typeof response.message === 'string') {
      return response.message;
    }

    return error.message;
  }

  return error instanceof Error ? error.message : 'Something went wrong.';
}

function settledValue<T>(result: PromiseSettledResult<T>, fallback: T): T {
  return result.status === 'fulfilled' ? result.value : fallback;
}

function settledError(result: PromiseSettledResult<unknown>) {
  return result.status === 'rejected' ? parseError(result.reason) : null;
}

export function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('ENGINEER');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      if (mode === 'login') {
        await login(username, password);
      } else {
        await register({ username, email, password, role });
        await login(username, password);
      }

      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(parseError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AceternityLamp>
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="auth-panel auth-panel-lamp">
        <div className="auth-copy lamp-brand-copy">
          <div className="lamp-brand-mark-wrap">
            <div className="lamp-brand-mark">ENMAP</div>
          </div>
          <p className="lamp-subtitle">Enterprise Network Mapper</p>
          <h1>Operate the network from one glass panel.</h1>
          <p>
            Access devices, subnets, VLANs, IP allocations, and audit visibility through the backend that powers the ENMAP platform.
          </p>
        </div>

        <form className="auth-form lamp-auth-form" onSubmit={handleSubmit}>
          <div className="auth-switch">
            <button type="button" className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => setMode('login')}>
              Sign in
            </button>
            <button type="button" className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => setMode('register')}>
              Create account
            </button>
          </div>

          {error ? <div className="error-banner">{error}</div> : null}

          <Field label="Username">
            <Input value={username} onChange={(event) => setUsername(event.target.value)} required />
          </Field>

          {mode === 'register' ? (
            <Field label="Email">
              <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </Field>
          ) : null}

          <Field label="Password">
            <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </Field>

          {mode === 'register' ? (
            <Field label="Role">
              <Select value={role} onChange={(event) => setRole(event.target.value)}>
                <option value="ENGINEER">ENGINEER</option>
                <option value="ADMIN">ADMIN</option>
              </Select>
            </Field>
          ) : null}

          <Button type="submit" className="full-width" disabled={busy}>
            {busy ? 'Working...' : mode === 'login' ? 'Sign in' : 'Register'}
          </Button>
        </form>
      </motion.div>
    </AceternityLamp>
  );
}

export function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetricsResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError('');
    try {
      setMetrics(await dashboardApi.metrics());
    } catch (err) {
      setError(parseError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const cards = useMemo(() => {
    if (!metrics) {
      return [];
    }

    return [
      { title: 'Total Devices', value: metrics.totalDevices, subtitle: `${metrics.activeDevices} active / ${metrics.offlineDevices} offline` },
      { title: 'IP Allocations', value: metrics.totalAllocatedIps, subtitle: `${metrics.totalAvailableIps} available / ${metrics.totalReservedIps} reserved` },
      { title: 'Infrastructure', value: metrics.totalSubnets, subtitle: `${metrics.totalVlans} VLANs / ${metrics.totalDepartments} departments` },
      { title: 'Alerts', value: metrics.unresolvedAlerts, subtitle: `${metrics.devicesWithNoInterfaces} devices without interfaces` }
    ];
  }, [metrics]);

  return (
    <div className="page-stack">
      <SectionHeader
        title="Dashboard"
        subtitle="Live metrics are pulled from /api/dashboard/metrics and refreshed on demand."
        actions={<Button variant="secondary" onClick={load}><RefreshCw size={16} /> Refresh</Button>}
      />

      {error ? <div className="error-banner">{error}</div> : null}
      {loading ? <LoadingState /> : null}

      <div className="metric-grid">
        {cards.map((card) => (
          <MetricCard key={card.title} title={card.title} value={formatNumber(card.value)} subtitle={card.subtitle} />
        ))}
      </div>

      {metrics ? (
        <GlassCard>
          <SectionHeader title="Subnet utilization" subtitle={`Last updated ${formatDate(metrics.lastUpdated)}`} />
          <DataTable
            columns={["Subnet", "Department", "Allocated", "Total", "Usage"]}
            rows={metrics.subnetUtilizations.map((entry) => [
              entry.subnet,
              entry.department,
              formatNumber(entry.allocated),
              formatNumber(entry.total),
              <Badge key={entry.subnet} tone={entry.percentUsed > 80 ? 'warning' : 'success'}>{percent(entry.percentUsed)}</Badge>
            ])}
          />
        </GlassCard>
      ) : null}
    </div>
  );
}

export function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [vlans, setVlans] = useState<Vlan[]>([]);
  const [subnets, setSubnets] = useState<Subnet[]>([]);
  const [filters, setFilters] = useState({ hostname: '', mac: '', departmentId: '', vlanId: '', status: '' });
  const [form, setForm] = useState<DeviceRequest>({ hostname: '', ipAllocationMode: 'AUTO', status: 'ACTIVE' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function loadBase() {
    setLoading(true);
    setError('');
    const [deviceList, departmentList, vlanList, subnetList] = await Promise.allSettled([
      deviceApi.list(),
      departmentApi.list(),
      vlanApi.list(),
      subnetApi.list()
    ]);

    setDevices(settledValue(deviceList, []));
    setDepartments(settledValue(departmentList, []));
    setVlans(settledValue(vlanList, []));
    setSubnets(settledValue(subnetList, []));

    const firstLoadError = [deviceList, departmentList, vlanList, subnetList]
      .map(settledError)
      .find(Boolean);
    if (firstLoadError) {
      setError(`Some device page data failed to load: ${firstLoadError}`);
    }

    setLoading(false);
  }

  async function search() {
    setLoading(true);
    setError('');
    try {
      const result = await deviceApi.search({
        hostname: filters.hostname || undefined,
        mac: filters.mac || undefined,
        departmentId: filters.departmentId ? Number(filters.departmentId) : undefined,
        vlanId: filters.vlanId ? Number(filters.vlanId) : undefined,
        status: filters.status || undefined
      });
      setDevices(result);
    } catch (err) {
      setError(parseError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBase();
  }, []);

  async function createDevice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await deviceApi.create({
        ...form,
        departmentId: form.departmentId === '' ? undefined : Number(form.departmentId),
        vlanId: form.vlanId === '' ? undefined : Number(form.vlanId),
        subnetId: form.subnetId === '' ? undefined : Number(form.subnetId)
      });
      setForm({ hostname: '', ipAllocationMode: 'AUTO', status: 'ACTIVE' });
      await loadBase();
    } catch (err) {
      setError(parseError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-stack">
      <SectionHeader title="Devices" subtitle="Search, create, and manage managed endpoints." actions={<Button variant="secondary" onClick={loadBase}><RefreshCw size={16} /> Refresh</Button>} />
      {error ? <div className="error-banner">{error}</div> : null}

      <GlassCard>
        <SectionHeader title="Search devices" />
        <div className="form-grid compact">
          <Field label="Hostname"><Input value={filters.hostname} onChange={(e) => setFilters((prev) => ({ ...prev, hostname: e.target.value }))} /></Field>
          <Field label="MAC"><Input value={filters.mac} onChange={(e) => setFilters((prev) => ({ ...prev, mac: e.target.value }))} /></Field>
          <Field label="Department"><Select value={filters.departmentId} onChange={(e) => setFilters((prev) => ({ ...prev, departmentId: e.target.value }))}><option value="">All</option>{departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</Select></Field>
          <Field label="VLAN"><Select value={filters.vlanId} onChange={(e) => setFilters((prev) => ({ ...prev, vlanId: e.target.value }))}><option value="">All</option>{vlans.map((vlan) => <option key={vlan.id} value={vlan.id}>VLAN {vlan.vlanNumber} - {vlan.name}</option>)}</Select></Field>
          <Field label="Status"><Select value={filters.status} onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}><option value="">All</option><option value="ACTIVE">ACTIVE</option><option value="OFFLINE">OFFLINE</option><option value="MAINTENANCE">MAINTENANCE</option></Select></Field>
        </div>
        <div className="inline-actions"><Button onClick={search}><Search size={16} /> Search</Button></div>
      </GlassCard>

      <div className="two-column">
        <GlassCard>
          <SectionHeader title="Create device" />
          <form className="form-grid" onSubmit={createDevice}>
            <Field label="Hostname"><Input value={form.hostname} onChange={(e) => setForm((prev) => ({ ...prev, hostname: e.target.value }))} required /></Field>
            <Field label="MAC address"><Input value={form.macAddress ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, macAddress: e.target.value }))} required /></Field>
            <Field label="Device type"><Input value={form.deviceType ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, deviceType: e.target.value }))} /></Field>
            <Field label="Vendor"><Input value={form.vendor ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, vendor: e.target.value }))} /></Field>
            <Field label="Location"><Input value={form.location ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))} /></Field>
            <Field label="Status"><Select value={form.status ?? 'ACTIVE'} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}><option value="ACTIVE">ACTIVE</option><option value="OFFLINE">OFFLINE</option><option value="MAINTENANCE">MAINTENANCE</option></Select></Field>
            <Field label="Department"><Select value={String(form.departmentId ?? '')} onChange={(e) => setForm((prev) => ({ ...prev, departmentId: e.target.value === '' ? '' : Number(e.target.value) }))}><option value="">None</option>{departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</Select></Field>
            <Field label="VLAN"><Select value={String(form.vlanId ?? '')} onChange={(e) => setForm((prev) => ({ ...prev, vlanId: e.target.value === '' ? '' : Number(e.target.value) }))}><option value="">None</option>{vlans.map((vlan) => <option key={vlan.id} value={vlan.id}>VLAN {vlan.vlanNumber} - {vlan.name}</option>)}</Select></Field>
            <Field label="Subnet"><Select value={String(form.subnetId ?? '')} onChange={(e) => setForm((prev) => ({ ...prev, subnetId: e.target.value === '' ? '' : Number(e.target.value) }))}><option value="">None</option>{subnets.map((subnet) => <option key={subnet.id} value={subnet.id}>{subnet.networkAddress}/{subnet.cidr}</option>)}</Select></Field>
            <Field label="Allocation mode"><Select value={form.ipAllocationMode ?? 'AUTO'} onChange={(e) => setForm((prev) => ({ ...prev, ipAllocationMode: e.target.value }))}><option value="AUTO">AUTO</option><option value="MANUAL">MANUAL</option></Select></Field>
            <Field label="Specific IP"><Input value={form.specificIpAddress ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, specificIpAddress: e.target.value }))} /></Field>
            <div className="inline-actions"><Button type="submit" disabled={busy}>{busy ? 'Creating...' : 'Create device'}</Button></div>
          </form>
        </GlassCard>

        <GlassCard>
          <SectionHeader title="Device inventory" subtitle={`${devices.length} records loaded`} />
          {loading ? <LoadingState /> : (
            <DataTable
              columns={["Hostname", "Status", "Department", "VLAN", "IP", "Actions"]}
              rows={devices.map((device) => [
                device.hostname,
                <Badge key={`status-${device.id}`} tone={device.status === 'ACTIVE' ? 'success' : device.status === 'MAINTENANCE' ? 'warning' : 'neutral'}>{device.status ?? 'N/A'}</Badge>,
                device.department?.name ?? 'None',
                device.vlan ? `VLAN ${device.vlan.vlanNumber}` : 'None',
                device.ipAllocation?.ipAddress ?? 'Unassigned',
                <div key={`actions-${device.id}`} className="row-actions">
                  <select
                    className="tiny-select"
                    defaultValue={device.status ?? 'ACTIVE'}
                    onChange={async (event) => {
                      try {
                        setError('');
                        await deviceApi.updateStatus(device.id, event.target.value);
                        await loadBase();
                      } catch (err) {
                        setError(parseError(err));
                      }
                    }}
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="OFFLINE">OFFLINE</option>
                    <option value="MAINTENANCE">MAINTENANCE</option>
                  </select>
                  <Button variant="danger" onClick={async () => {
                    try {
                      setError('');
                      await deviceApi.remove(device.id);
                      await loadBase();
                    } catch (err) {
                      setError(parseError(err));
                    }
                  }}><Trash2 size={14} /></Button>
                </div>
              ])}
            />
          )}
        </GlassCard>
      </div>
    </div>
  );
}

export function SubnetsPage() {
  const [subnets, setSubnets] = useState<Subnet[]>([]);
  const [form, setForm] = useState<SubnetRequest>({ networkAddress: '', cidr: 24, autoPopulateIps: true });
  const [calcForm, setCalcForm] = useState({ networkAddress: '', cidr: 24 });
  const [calcResult, setCalcResult] = useState<SubnetCalculatorResponse | null>(null);
  const [vlsmMaster, setVlsmMaster] = useState('');
  const [vlsmDepartments, setVlsmDepartments] = useState('Engineering:50\nOperations:25');
  const [vlsmResult, setVlsmResult] = useState<VlsmAllocationResponse | null>(null);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      setSubnets(await subnetApi.list());
    } catch (err) {
      setError(parseError(err));
    }
  }

  useEffect(() => { void load(); }, []);

  async function createSubnet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    try {
      await subnetApi.create({ ...form, cidr: Number(form.cidr) });
      setForm({ networkAddress: '', cidr: 24, autoPopulateIps: true });
      await load();
    } catch (err) {
      setError(parseError(err));
    }
  }

  async function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      setError('');
      setCalcResult(await subnetApi.calculate({ ...calcForm, cidr: Number(calcForm.cidr) }));
    } catch (err) {
      setError(parseError(err));
    }
  }

  async function plan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const departments = vlsmDepartments
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, hosts] = line.split(':');
        return { name: name.trim(), requiredHosts: Number(hosts ?? 0) };
      })
      .filter((entry) => entry.name && entry.requiredHosts > 0);

    try {
      setError('');
      setVlsmResult(await subnetApi.vlsmPlan({ masterPool: vlsmMaster, departments }));
    } catch (err) {
      setError(parseError(err));
    }
  }

  return (
    <div className="page-stack">
      <SectionHeader title="Subnets" subtitle="Create subnets, calculate masks, and generate VLSM plans." />
      {error ? <div className="error-banner">{error}</div> : null}

      <div className="two-column">
        <GlassCard>
          <SectionHeader title="Create subnet" />
          <form className="form-grid" onSubmit={createSubnet}>
            <Field label="Network address"><Input value={form.networkAddress} onChange={(e) => setForm((prev) => ({ ...prev, networkAddress: e.target.value }))} required /></Field>
            <Field label="CIDR"><Input type="number" min={0} max={32} value={form.cidr} onChange={(e) => setForm((prev) => ({ ...prev, cidr: Number(e.target.value) }))} required /></Field>
            <Field label="Description"><TextArea value={form.description ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} /></Field>
            <div className="inline-actions"><Button type="submit">Save subnet</Button></div>
          </form>
        </GlassCard>

        <GlassCard>
          <SectionHeader title="Subnet calculator" />
          <form className="form-grid" onSubmit={calculate}>
            <Field label="Network address"><Input value={calcForm.networkAddress} onChange={(e) => setCalcForm((prev) => ({ ...prev, networkAddress: e.target.value }))} required /></Field>
            <Field label="CIDR"><Input type="number" min={0} max={32} value={calcForm.cidr} onChange={(e) => setCalcForm((prev) => ({ ...prev, cidr: Number(e.target.value) }))} required /></Field>
            <div className="inline-actions"><Button type="submit"><Search size={16} /> Calculate</Button></div>
          </form>
          {calcResult ? (
            <div className="result-grid">
              {Object.entries(calcResult).map(([key, value]) => (
                <div key={key} className="result-item"><span>{key}</span><strong>{String(value)}</strong></div>
              ))}
            </div>
          ) : null}
        </GlassCard>
      </div>

      <GlassCard>
        <SectionHeader title="VLSM planner" subtitle="Enter one department per line in the format Name:Hosts" />
        <form className="form-grid" onSubmit={plan}>
          <Field label="Master pool"><Input value={vlsmMaster} onChange={(e) => setVlsmMaster(e.target.value)} placeholder="10.0.0.0/16" required /></Field>
          <Field label="Departments"><TextArea value={vlsmDepartments} onChange={(e) => setVlsmDepartments(e.target.value)} rows={5} /></Field>
          <div className="inline-actions"><Button type="submit">Generate plan</Button></div>
        </form>
        {vlsmResult ? (
          <div className="page-stack">
            <p>{vlsmResult.summary}</p>
            <DataTable
              columns={["Department", "Subnet", "CIDR", "Network", "Broadcast", "Gateway", "Usable"]}
              rows={vlsmResult.plan.map((entry) => [entry.department, entry.subnet, entry.cidr, entry.networkAddress, entry.broadcastAddress, entry.gateway, entry.usableHosts])}
            />
          </div>
        ) : null}
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Subnets list" subtitle={`${subnets.length} records`} />
        <DataTable
          columns={["Network", "CIDR", "Mask", "Broadcast", "Gateway", "Usable", "Description", "Actions"]}
          rows={subnets.map((subnet) => [subnet.networkAddress, subnet.cidr, subnet.subnetMask ?? 'N/A', subnet.broadcastAddress ?? 'N/A', subnet.gateway ?? 'N/A', subnet.usableHosts ?? 0, subnet.description ?? '', <Button key={`delete-subnet-${subnet.id}`} variant="danger" onClick={async () => {
            try {
              setError('');
              await subnetApi.remove(subnet.id);
              await load();
            } catch (err) {
              setError(parseError(err));
            }
          }}><Trash2 size={14} /></Button>])}
        />
      </GlassCard>
    </div>
  );
}

export function IpAllocationsPage() {
  const [allocations, setAllocations] = useState<IpAllocation[]>([]);
  const [subnets, setSubnets] = useState<Subnet[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [form, setForm] = useState<IpAllocationRequest>({});
  const [subnetIdForAuto, setSubnetIdForAuto] = useState('');
  const [duplicateScan, setDuplicateScan] = useState<IpAllocation[]>([]);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    const [allocationList, subnetList, deviceList] = await Promise.allSettled([ipAllocationApi.list(), subnetApi.list(), deviceApi.list()]);
    setAllocations(settledValue(allocationList, []));
    setSubnets(settledValue(subnetList, []));
    setDevices(settledValue(deviceList, []));

    const firstLoadError = [allocationList, subnetList, deviceList]
      .map(settledError)
      .find(Boolean);
    if (firstLoadError) {
      setError(`Some IP allocation data failed to load: ${firstLoadError}`);
    }
  }

  useEffect(() => { void load(); }, []);

  return (
    <div className="page-stack">
      <SectionHeader title="IP allocations" subtitle="Auto-allocate, reserve, or manually bind addresses." actions={<Button variant="secondary" onClick={load}><RefreshCw size={16} /> Refresh</Button>} />
      {error ? <div className="error-banner">{error}</div> : null}

      <div className="two-column">
        <GlassCard>
          <SectionHeader title="Auto allocate" />
          <div className="form-grid">
            <Field label="Subnet"><Select value={subnetIdForAuto} onChange={(e) => setSubnetIdForAuto(e.target.value)}><option value="">Select subnet</option>{subnets.map((subnet) => <option key={subnet.id} value={subnet.id}>{subnet.networkAddress}/{subnet.cidr}</option>)}</Select></Field>
            <Button disabled={!subnetIdForAuto} onClick={async () => {
              try {
                setError('');
                await ipAllocationApi.autoAllocate(Number(subnetIdForAuto));
                await load();
              } catch (err) {
                setError(parseError(err));
              }
            }}>Allocate next IP</Button>
          </div>
        </GlassCard>

        <GlassCard>
          <SectionHeader title="Manual allocation / reserve" />
          <div className="form-grid">
            <Field label="IP address"><Input value={form.ipAddress ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, ipAddress: e.target.value }))} /></Field>
            <Field label="Subnet"><Select value={String(form.subnetId ?? '')} onChange={(e) => setForm((prev) => ({ ...prev, subnetId: e.target.value === '' ? '' : Number(e.target.value) }))}><option value="">Select subnet</option>{subnets.map((subnet) => <option key={subnet.id} value={subnet.id}>{subnet.networkAddress}/{subnet.cidr}</option>)}</Select></Field>
            <Field label="Device"><Select value={String(form.deviceId ?? '')} onChange={(e) => setForm((prev) => ({ ...prev, deviceId: e.target.value === '' ? '' : Number(e.target.value) }))}><option value="">Select device</option>{devices.map((device) => <option key={device.id} value={device.id}>{device.hostname}</option>)}</Select></Field>
            <Field label="Notes"><TextArea value={form.notes ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))} /></Field>
          </div>
          <div className="inline-actions">
            <Button onClick={async () => {
              try {
                setError('');
                await ipAllocationApi.manualAllocate({ ...form, subnetId: form.subnetId === '' ? undefined : Number(form.subnetId), deviceId: form.deviceId === '' ? undefined : Number(form.deviceId) });
                await load();
              } catch (err) {
                setError(parseError(err));
              }
            }}>Manual allocate</Button>
            <Button variant="secondary" onClick={async () => {
              try {
                setError('');
                await ipAllocationApi.reserve({ ...form, subnetId: form.subnetId === '' ? undefined : Number(form.subnetId), deviceId: form.deviceId === '' ? undefined : Number(form.deviceId) });
                await load();
              } catch (err) {
                setError(parseError(err));
              }
            }}>Reserve</Button>
          </div>
        </GlassCard>
      </div>

      <GlassCard>
        <SectionHeader title="Known allocations" subtitle={`${allocations.length} entries`} actions={<Button variant="secondary" onClick={async () => {
          try {
            setError('');
            setDuplicateScan(await ipAllocationApi.scanDuplicates());
          } catch (err) {
            setError(parseError(err));
          }
        }}><ShieldCheck size={16} /> Scan duplicates</Button>} />
        {duplicateScan.length ? <div className="info-banner">Duplicate scan returned {duplicateScan.length} items.</div> : null}
        <DataTable
          columns={["IP", "Status", "Subnet", "Device", "Allocated", "Released", "Actions"]}
          rows={allocations.map((allocation) => [
            allocation.ipAddress,
            <Badge key={`status-${allocation.id}`} tone={allocation.status === 'AVAILABLE' ? 'success' : allocation.status === 'RESERVED' ? 'warning' : 'neutral'}>{allocation.status}</Badge>,
            allocation.subnet ? `${allocation.subnet.networkAddress}/${allocation.subnet.cidr}` : 'N/A',
            allocation.device?.hostname ?? 'Unassigned',
            formatDate(allocation.allocatedAt),
            formatDate(allocation.releasedAt),
            <Button key={`release-${allocation.id}`} variant="secondary" onClick={async () => {
              try {
                setError('');
                await ipAllocationApi.release(allocation.id);
                await load();
              } catch (err) {
                setError(parseError(err));
              }
            }}>Release</Button>
          ])}
        />
      </GlassCard>
    </div>
  );
}

export function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [subnets, setSubnets] = useState<Subnet[]>([]);
  const [vlans, setVlans] = useState<Vlan[]>([]);
  const [summary, setSummary] = useState<IpSummaryResponse | null>(null);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
  const [form, setForm] = useState<DepartmentRequest>({ name: '', requiredHosts: '', masterPoolCidr: '', vlanNumber: '', subnetId: '', vlanId: '' });
  const [error, setError] = useState('');

  async function load() {
    setError('');
    const [departmentList, subnetList, vlanList] = await Promise.allSettled([departmentApi.list(), subnetApi.list(), vlanApi.list()]);
    setDepartments(settledValue(departmentList, []));
    setSubnets(settledValue(subnetList, []));
    setVlans(settledValue(vlanList, []));

    const firstLoadError = [departmentList, subnetList, vlanList]
      .map(settledError)
      .find(Boolean);
    if (firstLoadError) {
      setError(`Some department page data failed to load: ${firstLoadError}`);
    }
  }

  useEffect(() => { void load(); }, []);

  async function createDepartment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    try {
      await departmentApi.create({
        ...form,
        requiredHosts: form.requiredHosts === '' ? undefined : Number(form.requiredHosts),
        vlanNumber: form.vlanNumber === '' ? undefined : Number(form.vlanNumber),
        subnetId: form.subnetId === '' ? undefined : Number(form.subnetId),
        vlanId: form.vlanId === '' ? undefined : Number(form.vlanId)
      });
      setForm({ name: '', requiredHosts: '', masterPoolCidr: '', vlanNumber: '', subnetId: '', vlanId: '' });
      await load();
    } catch (err) {
      setError(parseError(err));
    }
  }

  async function inspectDepartment(id: number) {
    setSelectedDepartmentId(String(id));
    try {
      setError('');
      setSummary(await departmentApi.ipSummary(id));
    } catch (err) {
      setError(parseError(err));
    }
  }

  return (
    <div className="page-stack">
      <SectionHeader title="Departments" subtitle="Departments connect subnets and VLANs for allocation planning." />
      {error ? <div className="error-banner">{error}</div> : null}

      <div className="two-column">
        <GlassCard>
          <SectionHeader title="Create department" />
          <form className="form-grid" onSubmit={createDepartment}>
            <Field label="Name"><Input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required /></Field>
            <Field label="Description"><TextArea value={form.description ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} /></Field>
            <Field label="Required hosts"><Input type="number" min={1} value={form.requiredHosts} onChange={(e) => setForm((prev) => ({ ...prev, requiredHosts: e.target.value }))} /></Field>
            <Field label="Master pool CIDR"><Input value={form.masterPoolCidr ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, masterPoolCidr: e.target.value }))} /></Field>
            <Field label="VLAN number"><Input type="number" min={1} max={4094} value={form.vlanNumber} onChange={(e) => setForm((prev) => ({ ...prev, vlanNumber: e.target.value }))} /></Field>
            <Field label="Subnet"><Select value={String(form.subnetId ?? '')} onChange={(e) => setForm((prev) => ({ ...prev, subnetId: e.target.value === '' ? '' : Number(e.target.value) }))}><option value="">None</option>{subnets.map((subnet) => <option key={subnet.id} value={subnet.id}>{subnet.networkAddress}/{subnet.cidr}</option>)}</Select></Field>
            <Field label="VLAN"><Select value={String(form.vlanId ?? '')} onChange={(e) => setForm((prev) => ({ ...prev, vlanId: e.target.value === '' ? '' : Number(e.target.value) }))}><option value="">None</option>{vlans.map((vlan) => <option key={vlan.id} value={vlan.id}>VLAN {vlan.vlanNumber} - {vlan.name}</option>)}</Select></Field>
            <Button type="submit">Create department</Button>
          </form>
        </GlassCard>

        <GlassCard>
          <SectionHeader title="Department list" subtitle={`${departments.length} records`} />
          <DataTable
            columns={["Name", "Subnet", "VLAN", "Action"]}
            rows={departments.map((department) => [
              department.name,
              department.subnet ? `${department.subnet.networkAddress}/${department.subnet.cidr}` : 'N/A',
              department.vlan ? `VLAN ${department.vlan.vlanNumber}` : 'N/A',
              <div key={`department-${department.id}`} className="row-actions">
                <Button variant={selectedDepartmentId === String(department.id) ? 'secondary' : 'primary'} onClick={async () => inspectDepartment(department.id)}>Inspect</Button>
                <Button variant="danger" onClick={async () => {
                  try {
                    setError('');
                    await departmentApi.remove(department.id);
                    await load();
                  } catch (err) {
                    setError(parseError(err));
                  }
                }}><Trash2 size={14} /></Button>
              </div>
            ])}
          />
          {summary ? (
            <div className="summary-panel">
              <div className="summary-title">{summary.departmentName}</div>
              <div className="summary-grid">
                <div><span>Subnet</span><strong>{summary.subnetCidr}</strong></div>
                <div><span>Allocated</span><strong>{summary.allocated}</strong></div>
                <div><span>Reserved</span><strong>{summary.reserved}</strong></div>
                <div><span>Available</span><strong>{summary.available}</strong></div>
                <div><span>Utilization</span><strong>{percent(summary.utilizationPercent)}</strong></div>
                <div><span>Near capacity</span><strong>{summary.isNearingCapacity ? 'Yes' : 'No'}</strong></div>
              </div>
            </div>
          ) : null}
        </GlassCard>
      </div>
    </div>
  );
}

export function VlansPage() {
  const [vlans, setVlans] = useState<Vlan[]>([]);
  const [subnets, setSubnets] = useState<Subnet[]>([]);
  const [form, setForm] = useState<VlanRequest>({ vlanNumber: 10, name: '', description: '', subnetId: '' });
  const [error, setError] = useState('');

  async function load() {
    setError('');
    const [vlanList, subnetList] = await Promise.allSettled([vlanApi.list(), subnetApi.list()]);
    setVlans(settledValue(vlanList, []));
    setSubnets(settledValue(subnetList, []));

    const firstLoadError = [vlanList, subnetList]
      .map(settledError)
      .find(Boolean);
    if (firstLoadError) {
      setError(`Some VLAN page data failed to load: ${firstLoadError}`);
    }
  }

  useEffect(() => { void load(); }, []);

  async function createVlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      setError('');
      await vlanApi.create({ ...form, vlanNumber: Number(form.vlanNumber), subnetId: form.subnetId === '' ? undefined : Number(form.subnetId) });
      setForm({ vlanNumber: 10, name: '', description: '', subnetId: '' });
      await load();
    } catch (err) {
      setError(parseError(err));
    }
  }

  return (
    <div className="page-stack">
      <SectionHeader title="VLANs" subtitle="Manage VLAN tagging and subnet association." />
      {error ? <div className="error-banner">{error}</div> : null}

      <GlassCard>
        <SectionHeader title="Create VLAN" />
        <form className="form-grid" onSubmit={createVlan}>
          <Field label="VLAN number"><Input type="number" min={1} max={4094} value={form.vlanNumber} onChange={(e) => setForm((prev) => ({ ...prev, vlanNumber: Number(e.target.value) }))} /></Field>
          <Field label="Name"><Input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required /></Field>
          <Field label="Description"><TextArea value={form.description ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} /></Field>
          <Field label="Subnet"><Select value={String(form.subnetId ?? '')} onChange={(e) => setForm((prev) => ({ ...prev, subnetId: e.target.value === '' ? '' : Number(e.target.value) }))}><option value="">None</option>{subnets.map((subnet) => <option key={subnet.id} value={subnet.id}>{subnet.networkAddress}/{subnet.cidr}</option>)}</Select></Field>
          <Button type="submit">Create VLAN</Button>
        </form>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="VLAN inventory" subtitle={`${vlans.length} records`} />
        <DataTable
          columns={["Number", "Name", "Gateway", "Subnet", "Actions"]}
          rows={vlans.map((vlan) => [
            vlan.vlanNumber,
            vlan.name,
            vlan.gateway ?? 'N/A',
            vlan.subnet ? `${vlan.subnet.networkAddress}/${vlan.subnet.cidr}` : 'N/A',
            <Button key={`delete-vlan-${vlan.id}`} variant="danger" onClick={async () => {
              try {
                setError('');
                await vlanApi.remove(vlan.id);
                await load();
              } catch (err) {
                setError(parseError(err));
              }
            }}><Trash2 size={14} /></Button>
          ])}
        />
      </GlassCard>
    </div>
  );
}

export function InterfacesPage() {
  const [interfaces, setInterfaces] = useState<InterfaceConfiguration[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [form, setForm] = useState<InterfaceConfigRequest>({ deviceId: '', interfaceName: '', status: 'DOWN' });
  const [error, setError] = useState('');

  async function load() {
    setError('');
    const [interfaceList, deviceList] = await Promise.allSettled([interfaceApi.list(), deviceApi.list()]);
    setInterfaces(settledValue(interfaceList, []));
    setDevices(settledValue(deviceList, []));

    const firstLoadError = [interfaceList, deviceList]
      .map(settledError)
      .find(Boolean);
    if (firstLoadError) {
      setError(`Some interface page data failed to load: ${firstLoadError}`);
    }
  }

  useEffect(() => { void load(); }, []);

  async function createInterface(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      setError('');
      await interfaceApi.create({ ...form, deviceId: Number(form.deviceId), status: form.status ?? 'DOWN' });
      setForm({ deviceId: '', interfaceName: '', status: 'DOWN' });
      await load();
    } catch (err) {
      setError(parseError(err));
    }
  }

  return (
    <div className="page-stack">
      <SectionHeader title="Interfaces" subtitle="Track interface status and device bindings." />
      {error ? <div className="error-banner">{error}</div> : null}

      <GlassCard>
        <SectionHeader title="Create interface" />
        <form className="form-grid" onSubmit={createInterface}>
          <Field label="Device"><Select value={String(form.deviceId ?? '')} onChange={(e) => setForm((prev) => ({ ...prev, deviceId: e.target.value === '' ? '' : Number(e.target.value) }))} required><option value="">Select device</option>{devices.map((device) => <option key={device.id} value={device.id}>{device.hostname}</option>)}</Select></Field>
          <Field label="Interface name"><Input value={form.interfaceName} onChange={(e) => setForm((prev) => ({ ...prev, interfaceName: e.target.value }))} required /></Field>
          <Field label="IP address"><Input value={form.ipAddress ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, ipAddress: e.target.value }))} /></Field>
          <Field label="Subnet mask"><Input value={form.subnetMask ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, subnetMask: e.target.value }))} /></Field>
          <Field label="Status"><Select value={form.status ?? 'DOWN'} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}><option value="UP">UP</option><option value="DOWN">DOWN</option><option value="TESTING">TESTING</option></Select></Field>
          <Field label="Description"><TextArea value={form.description ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} /></Field>
          <Button type="submit">Create interface</Button>
        </form>
      </GlassCard>

      <GlassCard>
        <SectionHeader title="Interface inventory" subtitle={`${interfaces.length} records`} />
        <DataTable
          columns={["Device", "Interface", "IP", "Status", "Actions"]}
          rows={interfaces.map((entry) => [
            entry.deviceHostname ?? `Device ${entry.deviceId}`,
            entry.interfaceName,
            entry.ipAddress ?? 'N/A',
            <Badge key={`iface-${entry.interfaceId}`} tone={entry.status === 'UP' ? 'success' : entry.status === 'TESTING' ? 'warning' : 'neutral'}>{entry.status}</Badge>,
            <div key={`iface-actions-${entry.interfaceId}`} className="row-actions">
              <select
                className="tiny-select"
                defaultValue={entry.status}
                onChange={async (event) => {
                  try {
                    setError('');
                    await interfaceApi.updateStatus(entry.interfaceId, event.target.value);
                    await load();
                  } catch (err) {
                    setError(parseError(err));
                  }
                }}
              >
                <option value="UP">UP</option>
                <option value="DOWN">DOWN</option>
                <option value="TESTING">TESTING</option>
              </select>
              <Button variant="danger" onClick={async () => {
                try {
                  setError('');
                  await interfaceApi.remove(entry.interfaceId);
                  await load();
                } catch (err) {
                  setError(parseError(err));
                }
              }}><Trash2 size={14} /></Button>
            </div>
          ])}
        />
      </GlassCard>
    </div>
  );
}

export function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<'all' | 'unresolved'>('unresolved');
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      setAlerts(filter === 'unresolved' ? await alertApi.unresolved() : await alertApi.list());
    } catch (err) {
      setError(parseError(err));
    }
  }

  useEffect(() => { void load(); }, [filter]);

  return (
    <div className="page-stack">
      <SectionHeader title="Alerts" subtitle="Operational alerts pulled from /api/alerts." actions={<Button variant="secondary" onClick={load}><RefreshCw size={16} /> Refresh</Button>} />
      {error ? <div className="error-banner">{error}</div> : null}

      <GlassCard>
        <div className="auth-switch compact">
          <button type="button" className={filter === 'unresolved' ? 'tab active' : 'tab'} onClick={() => setFilter('unresolved')}>Unresolved</button>
          <button type="button" className={filter === 'all' ? 'tab active' : 'tab'} onClick={() => setFilter('all')}>All alerts</button>
        </div>
        <DataTable
          columns={["Type", "Severity", "Message", "Created", "Status", "Actions"]}
          rows={alerts.map((alert) => [
            alert.type,
            alert.severity ?? 'N/A',
            alert.message,
            formatDate(alert.createdAt),
            <Badge key={`alert-${alert.id}`} tone={alert.resolved ? 'success' : 'warning'}>{alert.resolved ? 'Resolved' : 'Open'}</Badge>,
            <Button key={`resolve-${alert.id}`} variant="secondary" onClick={async () => {
              try {
                setError('');
                await alertApi.resolve(alert.id);
                await load();
              } catch (err) {
                setError(parseError(err));
              }
            }} disabled={Boolean(alert.resolved)}>Resolve</Button>
          ])}
        />
      </GlassCard>
    </div>
  );
}

export function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      setLogs(await auditLogApi.list());
    } catch (err) {
      setError(parseError(err));
    }
  }

  useEffect(() => { void load(); }, []);

  return (
    <div className="page-stack">
      <SectionHeader title="Audit logs" subtitle="Recent system actions from /api/audit-logs." actions={<Button variant="secondary" onClick={load}><RefreshCw size={16} /> Refresh</Button>} />
      {error ? <div className="error-banner">{error}</div> : null}
      <GlassCard>
        <DataTable
          columns={["Action", "By", "Timestamp", "Details"]}
          rows={logs.map((log) => [log.action, log.performedBy ?? 'SYSTEM', formatDate(log.timestamp), log.details ?? ''])}
        />
      </GlassCard>
    </div>
  );
}

export function SettingsPage() {
  const { auth } = useAuth();

  return (
    <div className="page-stack">
      <SectionHeader title="Settings" subtitle="Session and backend connection details." />
      <GlassCard>
        <div className="settings-grid">
          <div><span>Username</span><strong>{auth?.username}</strong></div>
          <div><span>Role</span><strong>{auth?.role}</strong></div>
          <div><span>Backend API</span><strong>{import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'}</strong></div>
          <div><span>Session storage</span><strong>localStorage</strong></div>
        </div>
      </GlassCard>
    </div>
  );
}