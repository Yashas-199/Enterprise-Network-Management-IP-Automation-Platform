export type Role = 'ADMIN' | 'ENGINEER' | 'USER' | string;

export interface AuthState {
  token: string;
  username: string;
  role: Role;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  username: string;
  role: string;
  expiresIn: number;
}

export interface DashboardMetricsResponse {
  totalDevices: number;
  activeDevices: number;
  offlineDevices: number;
  maintenanceDevices: number;
  totalAllocatedIps: number;
  totalAvailableIps: number;
  totalReservedIps: number;
  totalReleasedIps: number;
  duplicateIpCount: number;
  totalVlans: number;
  totalSubnets: number;
  totalDepartments: number;
  unresolvedAlerts: number;
  totalInterfaces: number;
  interfacesUp: number;
  interfacesDown: number;
  devicesWithNoInterfaces: number;
  lastUpdated: string;
  subnetUtilizations: Array<{
    subnet: string;
    department: string;
    allocated: number;
    total: number;
    percentUsed: number;
  }>;
}

export interface Device {
  id: number;
  hostname: string;
  macAddress?: string | null;
  deviceType?: string | null;
  vendor?: string | null;
  location?: string | null;
  status?: string | null;
  department?: { id: number; name?: string } | null;
  vlan?: { id: number; vlanNumber?: number; name?: string } | null;
  ipAllocation?: { ipAddress?: string; status?: string } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface DeviceRequest {
  hostname: string;
  macAddress?: string;
  deviceType?: string;
  vendor?: string;
  location?: string;
  status?: string;
  departmentId?: number | '';
  vlanId?: number | '';
  subnetId?: number | '';
  ipAllocationMode?: string;
  specificIpAddress?: string;
}

export interface Subnet {
  id: number;
  networkAddress: string;
  cidr: number;
  subnetMask?: string;
  broadcastAddress?: string;
  firstUsableIp?: string;
  lastUsableIp?: string;
  totalHosts?: number;
  usableHosts?: number;
  gateway?: string;
  description?: string;
  createdAt?: string;
}

export interface SubnetRequest {
  networkAddress: string;
  cidr: number;
  description?: string;
  autoPopulateIps?: boolean;
}

export interface SubnetCalculatorRequest {
  networkAddress: string;
  cidr: number;
}

export interface SubnetCalculatorResponse {
  networkAddress: string;
  cidr: number;
  subnetMask: string;
  broadcastAddress: string;
  firstUsableIp: string;
  lastUsableIp: string;
  totalHosts: number;
  usableHosts: number;
  gateway: string;
  cidrNotation: string;
}

export interface VlsmDeptRequest {
  name: string;
  requiredHosts: number;
}

export interface VlsmPlanRequest {
  masterPool: string;
  departments: VlsmDeptRequest[];
}

export interface VlsmAllocationResponse {
  masterPool: string;
  remainingPool: string;
  summary: string;
  plan: Array<{
    department: string;
    subnet: string;
    cidr: number;
    networkAddress: string;
    broadcastAddress: string;
    gateway: string;
    usableHosts: number;
  }>;
}

export interface IpAllocation {
  id: number;
  ipAddress: string;
  status: string;
  isReserved?: boolean;
  allocatedAt?: string | null;
  releasedAt?: string | null;
  notes?: string | null;
  device?: { id: number; hostname?: string } | null;
  subnet?: { id: number; networkAddress?: string; cidr?: number } | null;
}

export interface IpAllocationRequest {
  ipAddress?: string;
  subnetId?: number | '';
  deviceId?: number | '';
  notes?: string;
}

export interface Department {
  id: number;
  name: string;
  description?: string;
  subnet?: Subnet | null;
  vlan?: Vlan | null;
  createdAt?: string;
}

export interface DepartmentRequest {
  name: string;
  description?: string;
  requiredHosts?: number | '';
  masterPoolCidr?: string;
  vlanNumber?: number | '';
  subnetId?: number | '';
  vlanId?: number | '';
}

export interface IpSummaryResponse {
  departmentName: string;
  subnetCidr: string;
  totalUsable: number;
  allocated: number;
  reserved: number;
  available: number;
  utilizationPercent: number;
  isNearingCapacity: boolean;
}

export interface Vlan {
  id: number;
  vlanNumber: number;
  name: string;
  description?: string;
  gateway?: string;
  subnet?: Subnet | null;
  createdAt?: string;
}

export interface VlanRequest {
  vlanNumber: number;
  name: string;
  description?: string;
  subnetId?: number | '';
}

export interface InterfaceConfiguration {
  interfaceId: number;
  deviceId: number;
  deviceHostname?: string;
  deviceType?: string;
  interfaceName: string;
  ipAddress?: string;
  subnetMask?: string;
  cidrNotation?: string;
  status: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface InterfaceConfigRequest {
  deviceId: number | '';
  interfaceName: string;
  ipAddress?: string;
  subnetMask?: string;
  status?: string;
  description?: string;
}

export interface Alert {
  id: number;
  type: string;
  message: string;
  severity?: string;
  createdAt?: string;
  resolved?: boolean;
}

export interface AuditLog {
  id: number;
  action: string;
  performedBy?: string | null;
  timestamp?: string;
  details?: string;
}