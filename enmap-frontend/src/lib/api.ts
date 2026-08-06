import axios from 'axios';
import type {
  Alert,
  AuthResponse,
  AuditLog,
  AuthState,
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
  SubnetCalculatorRequest,
  SubnetCalculatorResponse,
  SubnetRequest,
  Vlan,
  VlanRequest,
  VlsmAllocationResponse,
  VlsmPlanRequest
} from './types';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const isAxiosError = axios.isAxiosError;

api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('enmap-auth');
  if (raw) {
    try {
      const auth = JSON.parse(raw) as AuthState;
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${auth.token}`;
    } catch {
      localStorage.removeItem('enmap-auth');
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem('enmap-auth');
    }

    return Promise.reject(error);
  }
);

const unwrap = async <T>(promise: Promise<{ data: T }>) => (await promise).data;

export const authApi = {
  login: (payload: { username: string; password: string }) => unwrap<AuthResponse>(api.post('/auth/login', payload)),
  register: (payload: { username: string; email: string; password: string; role?: string }) =>
    unwrap(api.post('/auth/register', payload))
};

export const dashboardApi = {
  metrics: () => unwrap<DashboardMetricsResponse>(api.get('/dashboard/metrics'))
};

export const deviceApi = {
  list: () => unwrap<Device[]>(api.get('/devices')),
  getById: (id: number) => unwrap<Device>(api.get(`/devices/${id}`)),
  create: (payload: DeviceRequest) => unwrap<Device>(api.post('/devices', payload)),
  remove: (id: number) => unwrap<void>(api.delete(`/devices/${id}`)),
  updateStatus: (id: number, status: string) => unwrap<Device>(api.put(`/devices/${id}/status`, { status })),
  search: (params: Record<string, string | number | undefined>) => unwrap<Device[]>(api.get('/devices/search', { params }))
};

export const subnetApi = {
  list: () => unwrap<Subnet[]>(api.get('/subnets')),
  getById: (id: number) => unwrap<Subnet>(api.get(`/subnets/${id}`)),
  create: (payload: SubnetRequest) => unwrap<Subnet>(api.post('/subnets', payload)),
  remove: (id: number) => unwrap<void>(api.delete(`/subnets/${id}`)),
  calculate: (payload: SubnetCalculatorRequest) => unwrap<SubnetCalculatorResponse>(api.post('/subnets/calculate', payload)),
  vlsmPlan: (payload: VlsmPlanRequest) => unwrap<VlsmAllocationResponse>(api.post('/subnets/vlsm-plan', payload)),
  ips: (id: number) => unwrap<IpAllocation[]>(api.get(`/subnets/${id}/ips`)),
  availableIps: (id: number) => unwrap<IpAllocation[]>(api.get(`/subnets/${id}/available-ips`))
};

export const ipAllocationApi = {
  list: () => unwrap<IpAllocation[]>(api.get('/ip-allocations')),
  getById: (id: number) => unwrap<IpAllocation>(api.get(`/ip-allocations/${id}`)),
  autoAllocate: (subnetId: number) => unwrap<IpAllocation>(api.post(`/ip-allocations/auto/${subnetId}`, {})),
  manualAllocate: (payload: IpAllocationRequest) => unwrap<IpAllocation>(api.post('/ip-allocations/manual', payload)),
  reserve: (payload: IpAllocationRequest) => unwrap<IpAllocation>(api.post('/ip-allocations/reserve', payload)),
  release: (id: number) => unwrap<IpAllocation>(api.put(`/ip-allocations/${id}/release`)),
  bySubnet: (subnetId: number) => unwrap<IpAllocation[]>(api.get(`/ip-allocations/subnet/${subnetId}`)),
  scanDuplicates: () => unwrap<IpAllocation[]>(api.get('/ip-allocations/scan-duplicates'))
};

export const departmentApi = {
  list: () => unwrap<Department[]>(api.get('/departments')),
  getById: (id: number) => unwrap<Department>(api.get(`/departments/${id}`)),
  create: (payload: DepartmentRequest) => unwrap<Department>(api.post('/departments', payload)),
  remove: (id: number) => unwrap<void>(api.delete(`/departments/${id}`)),
  devices: (id: number) => unwrap<Device[]>(api.get(`/departments/${id}/devices`)),
  ipSummary: (id: number) => unwrap<IpSummaryResponse>(api.get(`/departments/${id}/ip-summary`))
};

export const vlanApi = {
  list: () => unwrap<Vlan[]>(api.get('/vlans')),
  getById: (id: number) => unwrap<Vlan>(api.get(`/vlans/${id}`)),
  create: (payload: VlanRequest) => unwrap<Vlan>(api.post('/vlans', payload)),
  remove: (id: number) => unwrap<void>(api.delete(`/vlans/${id}`))
};

export const interfaceApi = {
  list: () => unwrap<InterfaceConfiguration[]>(api.get('/interfaces')),
  getById: (id: number) => unwrap<InterfaceConfiguration>(api.get(`/interfaces/${id}`)),
  byDevice: (deviceId: number) => unwrap<InterfaceConfiguration[]>(api.get(`/interfaces/device/${deviceId}`)),
  create: (payload: InterfaceConfigRequest) => unwrap<InterfaceConfiguration>(api.post('/interfaces', payload)),
  update: (id: number, payload: InterfaceConfigRequest) => unwrap<InterfaceConfiguration>(api.put(`/interfaces/${id}`, payload)),
  updateStatus: (id: number, status: string) => unwrap<InterfaceConfiguration>(api.patch(`/interfaces/${id}/status`, { status })),
  remove: (id: number) => unwrap<void>(api.delete(`/interfaces/${id}`))
};

export const alertApi = {
  list: () => unwrap<Alert[]>(api.get('/alerts')),
  unresolved: () => unwrap<Alert[]>(api.get('/alerts/unresolved')),
  resolve: (id: number) => unwrap<Alert>(api.put(`/alerts/${id}/resolve`))
};

export const auditLogApi = {
  list: () => unwrap<AuditLog[]>(api.get('/audit-logs'))
};