# ENMAP Backend — Complete Developer Documentation
> **Project**: Enterprise Network Management & IP Automation Platform  
> **Stack**: Java 25 · Spring Boot 3.5 · Spring Security + JWT · MySQL · Lombok · JPA/Hibernate  
> **Goal**: A production-grade IPAM + Network Inventory + Automation backend for your networking internship

---

## Table of Contents
1. [Networking Concepts — The Theory Behind the Code](#1-networking-concepts)
2. [What You Have vs. What You Need](#2-gap-analysis)
3. [Improved Entity Design](#3-improved-entity-design)
4. [Database Schema & Relationships (ER Diagram)](#4-database-schema--er-diagram)
5. [Complete REST API Specification](#5-rest-api-specification)
6. [Automation Engine — How IP Allocation Works](#6-automation-engine)
7. [Missing Code — What to Implement Next](#7-missing-code-to-implement)
8. [Implementation Phases (Recommended Order)](#8-implementation-phases)
9. [application.properties — Full Config](#9-applicationproperties)
10. [Testing Guide](#10-testing-guide)

---

## 1. Networking Concepts

> These are the real networking concepts your backend models. Understanding these is essential as a networking engineer intern.

### 1.1 IPv4 Addressing

An IPv4 address is a **32-bit number** written in dotted-decimal notation: `192.168.10.25`

Each address has two parts:
- **Network portion** → identifies the subnet
- **Host portion** → identifies the device within the subnet

```
IP:      192.168.10.25  = 11000000.10101000.00001010.00011001
Mask:    255.255.255.0  = 11111111.11111111.11111111.00000000
                         |----Network----|----Host----|
```

### 1.2 CIDR (Classless Inter-Domain Routing)

CIDR notation `192.168.10.0/24` tells you:
- `/24` → first **24 bits** are network bits
- Remaining `32 - 24 = 8` bits → host bits → `2^8 = 256` total addresses → `254` usable hosts

| CIDR | Subnet Mask     | Total Addresses | Usable Hosts |
|------|-----------------|-----------------|--------------|
| /24  | 255.255.255.0   | 256             | 254          |
| /25  | 255.255.255.128 | 128             | 126          |
| /26  | 255.255.255.192 | 64              | 62           |
| /27  | 255.255.255.224 | 32              | 30           |
| /28  | 255.255.255.240 | 16              | 14           |
| /29  | 255.255.255.248 | 8               | 6            |
| /30  | 255.255.255.252 | 4               | 2            |

**Formula used in your code:**
```
Total Hosts   = 2^(32 - cidr)
Usable Hosts  = Total Hosts - 2         (subtract network + broadcast)
Network Addr  = IP & SubnetMask         (bitwise AND)
Broadcast     = Network | ~SubnetMask   (bitwise OR with inverted mask)
First Usable  = Network + 1
Last Usable   = Broadcast - 1
```

### 1.3 Subnet Mask Calculation

The subnet mask is a 32-bit number with all network bits set to `1` and all host bits set to `0`.

```java
// Your IpUtil.java — correct implementation:
public static long calculateSubnetMask(int cidr) {
    return (0xFFFFFFFFL << (32 - cidr)) & 0xFFFFFFFFL;
}
// Example: cidr=24 → 0xFFFFFF00 → 255.255.255.0
```

### 1.4 VLSM (Variable Length Subnet Masking)

VLSM assigns **different size subnets** to departments based on their actual need.

**Example — Master pool: `10.0.0.0/16`:**

| Department | Required Hosts | Best Fit CIDR | Assigned Subnet     | Usable |
|------------|---------------|---------------|---------------------|--------|
| IT         | 120           | /25           | 10.0.0.0/25         | 126    |
| HR         | 50            | /26           | 10.0.0.128/26       | 62     |
| Finance    | 20            | /27           | 10.0.0.192/27       | 30     |
| Sales      | 10            | /28           | 10.0.0.224/28       | 14     |

**Algorithm to find best CIDR for N hosts:**
```
neededCidr = 32 - ceil(log2(N + 2))
```
Where `+2` accounts for network and broadcast addresses.

**Your backend should implement a VLSM Planner endpoint** that takes a list of `{departmentName, requiredHosts}` and automatically assigns non-overlapping subnets from a master pool.

### 1.5 VLANs

A VLAN (Virtual LAN) logically segments a physical network. Devices in different VLANs **cannot communicate without a router** (Layer 3 switch or router-on-a-stick).

**In your system:**
- Each department gets a VLAN ID (1–4094)
- Each VLAN has an associated subnet
- Devices belong to a VLAN
- Gateway is typically `networkAddress + 1` (e.g., `192.168.10.1` for `192.168.10.0/24`)

### 1.6 IP Allocation States

```
AVAILABLE  → IP is pre-populated, not yet assigned
ALLOCATED  → IP is assigned to a device
RESERVED   → IP is manually blocked (e.g., for gateway, servers)
RELEASED   → IP was allocated but device was removed; available again
```

**Reservation rules (always auto-enforce):**
- Network address → always RESERVED
- Broadcast address → always RESERVED
- Gateway (`.1`) → RESERVED when subnet is created
- DNS server IPs → optionally RESERVED

---

## 2. Gap Analysis

### ✅ What You Have (Implemented)
| Component | Status |
|-----------|--------|
| Entities: User, Department, Device, Vlan, Subnet, IpAllocation, Alert, AuditLog | ✅ Done |
| Repositories with custom queries | ✅ Done |
| SubnetService with auto-calculation (network, broadcast, usable IPs) | ✅ Done |
| IpAllocationService (auto-allocate, specific, reserve, release) | ✅ Done |
| DeviceService with MAC/IP validation | ✅ Done |
| VlanService, DepartmentService, AlertService, AuditLogService | ✅ Done |
| IpUtil (ipToLong, longToIp, mask calc) | ✅ Done |
| ValidationService (MAC, IP, CIDR, hostname) | ✅ Done |
| AlertAutomationService | ✅ Done |

### ❌ What Is Missing (Must Implement)
| Component | Priority |
|-----------|----------|
| **REST Controllers** (no endpoint exposed yet!) | 🔴 Critical |
| **DTOs** (Request/Response objects — never expose entities directly) | 🔴 Critical |
| **Global Exception Handler** (`@ControllerAdvice`) | 🔴 Critical |
| **JWT Security** (Spring Security + JWT filter chain) | 🔴 Critical |
| **Department → Subnet linking** (Department has no subnet FK) | 🔴 Critical |
| **Department auto-provision** (create dept → auto VLAN + subnet + gateway) | 🔴 High |
| **VLSM Planner endpoint** | 🔴 High |
| **Subnet Calculator endpoint** (pure calculation, no DB) | 🔴 High |
| **Dashboard aggregation endpoint** | 🟡 Medium |
| **IP pre-population** (when subnet created, populate all IPs as AVAILABLE) | 🟡 Medium |
| **Audit log integration** in all service methods | 🟡 Medium |
| **SubnetNotFoundException**, `IpAllocationNotFoundException` | 🟡 Medium |
| **CORS configuration** (for React frontend) | 🟡 Medium |
| **DeviceRepository.findByIpAddress()** (missing, called in DeviceService) | 🟡 Medium |
| **Subnet capacity warning** (> 90% usage triggers alert) | 🟡 Medium |
| **Report endpoints** | 🟢 Later |
| **Duplicate IP scan endpoint** | 🟢 Later |

---

## 3. Improved Entity Design

### 3.1 Entity Relationship Overview

```
User ──────────────> AuditLog (one user, many logs)
Department ─────────> Subnet (one dept has one assigned subnet)
Department ─────────> Vlan   (one dept has one VLAN)
Subnet ──────────────> IpAllocation (one subnet, many IPs)
Device ──────────────> IpAllocation (one device, one IP)
Device ──────────────> Department
Device ──────────────> Vlan
```

### 3.2 Updated Department Entity
> **Problem**: Your current `Department` has no link to Subnet or VLAN — this is needed for auto-provisioning.

```java
@Entity
@Table(name = "departments")
@Data
@NoArgsConstructor
public class Department {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    private String description;

    // ADD: link to the subnet assigned to this department
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subnet_id")
    private Subnet subnet;

    // ADD: link to the VLAN assigned to this department
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vlan_id")
    private Vlan vlan;

    // ADD: creation timestamp for audit
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "department", fetch = FetchType.LAZY)
    private List<Device> devices;
}
```

### 3.3 Updated Subnet Entity
> **Problem**: Subnet has no link to Department — you cannot tell which department owns which subnet.

```java
@Entity
@Table(name = "subnets")
@Data
@NoArgsConstructor
public class Subnet {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String networkAddress;      // e.g., "192.168.10.0"

    @Column(nullable = false)
    private Integer cidr;               // CHANGE from String to Integer for easier math

    private String subnetMask;          // e.g., "255.255.255.0"
    private String broadcastAddress;    // e.g., "192.168.10.255"
    private String firstUsableIp;       // e.g., "192.168.10.1"
    private String lastUsableIp;        // e.g., "192.168.10.254"
    private Integer totalHosts;         // e.g., 256
    private Integer usableHosts;        // e.g., 254

    // ADD: gateway (typically firstUsableIp = network+1)
    private String gateway;

    // ADD: description/label
    private String description;

    // ADD: timestamp
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "subnet", fetch = FetchType.LAZY)
    private List<IpAllocation> ipAllocations;
}
```

### 3.4 Updated Vlan Entity

```java
@Entity
@Table(name = "vlans")
@Data
@NoArgsConstructor
public class Vlan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Integer vlanNumber;         // 1–4094

    @Column(nullable = false)
    private String name;

    private String description;

    // ADD: link to subnet
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subnet_id")
    private Subnet subnet;

    // ADD: gateway (same as subnet.gateway usually)
    private String gateway;

    private LocalDateTime createdAt = LocalDateTime.now();
}
```

### 3.5 Updated Device Entity
> **Problem**: Your DeviceService calls `findByIpAddress()` but Device has no `ipAddress` field and no such repository method.

```java
@Entity
@Table(name = "devices")
@Data
@NoArgsConstructor
public class Device {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String hostname;

    @Column(unique = true)              // MAC must be globally unique
    private String macAddress;

    private String deviceType;          // PC, Laptop, Printer, Server, Router, Switch
    private String vendor;
    private String location;

    @Enumerated(EnumType.STRING)
    private DeviceStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vlan_id")
    private Vlan vlan;

    // ADD: the current IP allocation (1 device : 1 active allocation)
    @OneToOne(mappedBy = "device", fetch = FetchType.LAZY)
    private IpAllocation ipAllocation;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt;
}
```

### 3.6 Updated IpAllocation Entity

```java
@Entity
@Table(name = "ip_allocations")
@Data
@NoArgsConstructor
public class IpAllocation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String ipAddress;           // e.g., "192.168.10.15"

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private IpStatus status;            // AVAILABLE, ALLOCATED, RESERVED, RELEASED

    private Boolean isReserved = false;

    private LocalDateTime allocatedAt;
    private LocalDateTime releasedAt;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "device_id")
    private Device device;              // null if AVAILABLE/RESERVED

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subnet_id", nullable = false)
    private Subnet subnet;

    // ADD: notes (e.g., "Reserved for gateway", "DHCP server")
    private String notes;
}
```

### 3.7 Updated User Entity
> **ADD**: Role as enum for type safety

```java
public enum UserRole {
    ADMIN,          // Full access: create subnets, VLANs, departments, manage users
    ENGINEER,       // Can allocate/release IPs, add devices, view everything
    VIEWER          // Read-only access
}

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String password;            // BCrypt hashed — never store plain text

    @Column(nullable = false, unique = true)
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserRole role;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime lastLogin;
    private Boolean active = true;
}
```

---

## 4. Database Schema & ER Diagram

### 4.1 Table Creation Order (foreign key dependencies)
```
1. users
2. subnets
3. vlans          (FK → subnets)
4. departments    (FK → subnets, vlans)
5. devices        (FK → departments, vlans)
6. ip_allocations (FK → subnets, devices)
7. audit_logs     (FK → users [optional, can be string])
8. alerts
```

> With `spring.jpa.hibernate.ddl-auto=update`, Hibernate creates all this automatically.

### 4.2 ER Diagram (Text)

```
┌──────────────────┐       ┌──────────────────┐
│      users       │──1:N──│   audit_logs     │
├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │
│ username         │       │ action           │
│ password         │       │ performed_by     │
│ email            │       │ details          │
│ role (ENUM)      │       │ timestamp        │
│ created_at       │       └──────────────────┘
│ last_login       │
│ active           │
└──────────────────┘

┌──────────────────┐       ┌──────────────────┐
│   departments    │──1:1──│     subnets      │
├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │
│ name             │       │ network_address  │
│ description      │       │ cidr             │
│ subnet_id (FK)───┼───────┤ subnet_mask      │
│ vlan_id (FK)─────┼──┐    │ broadcast_addr   │
│ created_at       │  │    │ first_usable_ip  │
└────────┬─────────┘  │    │ last_usable_ip   │
         │1            │    │ gateway          │
         │N            │    │ total_hosts      │
┌────────▼─────────┐  │    │ usable_hosts     │
│     devices      │  │    │ description      │
├──────────────────┤  │    │ created_at       │
│ id (PK)          │  │    └────────┬─────────┘
│ hostname         │  │             │1
│ mac_address      │  │             │N
│ device_type      │  │    ┌────────▼──────────┐
│ vendor           │  │    │  ip_allocations   │
│ location         │  │    ├───────────────────┤
│ status (ENUM)    │  │    │ id (PK)           │
│ department_id(FK)│  │    │ ip_address        │
│ vlan_id (FK)─────┼──┘    │ status (ENUM)     │
│ created_at       │       │ is_reserved       │
│ updated_at       │       │ allocated_at      │
└────────┬─────────┘       │ released_at       │
         │1                │ device_id (FK)────┘
         │1                │ subnet_id (FK)
┌────────▼─────────┐       │ notes             │
│  ip_allocations  │       └───────────────────┘
│  (device_id FK)  │
└──────────────────┘       ┌──────────────────┐
                           │      vlans        │
                           ├──────────────────┤
                           │ id (PK)          │
                           │ vlan_number      │
                           │ name             │
                           │ description      │
                           │ subnet_id (FK)   │
                           │ gateway          │
                           │ created_at       │
                           └──────────────────┘
                                              
┌──────────────────┐       ┌──────────────────┐
│     alerts       │       │   audit_logs     │
├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │
│ type             │       │ action           │
│ message          │       │ performed_by     │
│ severity         │       │ timestamp        │
│ created_at       │       │ details          │
│ resolved         │       └──────────────────┘
└──────────────────┘
```

---

## 5. REST API Specification

> All endpoints return JSON. Auth endpoints excluded from security, all others require JWT Bearer token.

### 5.1 Base URL
```
http://localhost:8080/api
```

### 5.2 Authentication Endpoints — `/api/auth`

| Method | Path             | Description            | Auth Required |
|--------|------------------|------------------------|---------------|
| POST   | `/auth/register` | Register new user      | No            |
| POST   | `/auth/login`    | Login, returns JWT     | No            |

**POST `/auth/register` — Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@teleindia.com",
  "password": "SecurePass@123",
  "role": "ENGINEER"
}
```
**Response (201 Created):**
```json
{
  "message": "User registered successfully",
  "userId": 1
}
```

**POST `/auth/login` — Request Body:**
```json
{
  "username": "john_doe",
  "password": "SecurePass@123"
}
```
**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "username": "john_doe",
  "role": "ENGINEER",
  "expiresIn": 86400
}
```

---

### 5.3 Department Endpoints — `/api/departments`

| Method | Path                            | Description                              | Role         |
|--------|---------------------------------|------------------------------------------|--------------|
| GET    | `/departments`                  | List all departments                     | All          |
| GET    | `/departments/{id}`             | Get department by ID                     | All          |
| POST   | `/departments`                  | Create department + auto-provision       | ADMIN        |
| PUT    | `/departments/{id}`             | Update department                        | ADMIN        |
| DELETE | `/departments/{id}`             | Delete department                        | ADMIN        |
| GET    | `/departments/{id}/devices`     | All devices in a department              | All          |
| GET    | `/departments/{id}/ip-summary`  | IP usage summary for department          | All          |

**POST `/departments` — Request Body (Auto-Provisioning Mode):**
```json
{
  "name": "HR",
  "description": "Human Resources Department",
  "requiredHosts": 50,
  "masterPoolCidr": "192.168.0.0/16",
  "vlanNumber": 10
}
```
**What auto-provisioning does:**
1. Finds the best CIDR for 50 hosts → `/26` (62 usable)
2. Carves out next available `/26` from the master pool
3. Creates a `Subnet` with all calculated fields
4. Creates a `Vlan` linked to that subnet
5. Reserves network address, broadcast address, and gateway IP
6. Pre-populates all remaining IPs as `AVAILABLE` in `ip_allocations`
7. Links subnet + vlan back to the department
8. Writes an audit log entry

**Response (201 Created):**
```json
{
  "departmentId": 3,
  "name": "HR",
  "subnet": {
    "networkAddress": "192.168.1.0",
    "cidr": 26,
    "subnetMask": "255.255.255.192",
    "broadcastAddress": "192.168.1.63",
    "gateway": "192.168.1.1",
    "firstUsableIp": "192.168.1.1",
    "lastUsableIp": "192.168.1.62",
    "usableHosts": 62
  },
  "vlan": {
    "vlanNumber": 10,
    "name": "VLAN-HR"
  },
  "message": "Department created. Subnet 192.168.1.0/26 provisioned with 62 usable IPs."
}
```

**GET `/departments/{id}/ip-summary` — Response:**
```json
{
  "departmentName": "HR",
  "subnetCidr": "192.168.1.0/26",
  "totalUsable": 62,
  "allocated": 18,
  "reserved": 3,
  "available": 41,
  "utilizationPercent": 34.0,
  "isNearingCapacity": false
}
```

---

### 5.4 Subnet Endpoints — `/api/subnets`

| Method | Path                           | Description                           | Role     |
|--------|--------------------------------|---------------------------------------|----------|
| GET    | `/subnets`                     | List all subnets                      | All      |
| GET    | `/subnets/{id}`                | Get subnet by ID                      | All      |
| POST   | `/subnets`                     | Create subnet (manual)                | ADMIN    |
| DELETE | `/subnets/{id}`                | Delete subnet                         | ADMIN    |
| GET    | `/subnets/{id}/ips`            | All IP allocations in subnet          | All      |
| GET    | `/subnets/{id}/available-ips`  | Available IPs only                    | ENGINEER |
| POST   | `/subnets/calculate`           | Calculate subnet info (no DB save)    | All      |
| POST   | `/subnets/vlsm-plan`           | VLSM planner (no DB save)             | All      |

**POST `/subnets` — Request Body:**
```json
{
  "networkAddress": "10.10.20.0",
  "cidr": 27,
  "description": "IT Department Subnet",
  "autoPopulateIps": true
}
```
> `autoPopulateIps: true` → system pre-creates all IPs in `ip_allocations` table as `AVAILABLE`

**POST `/subnets/calculate` — Subnet Calculator (Pure Calculation):**
```json
// Request
{
  "networkAddress": "10.10.20.0",
  "cidr": 27
}

// Response
{
  "networkAddress": "10.10.20.0",
  "cidr": 27,
  "subnetMask": "255.255.255.224",
  "broadcastAddress": "10.10.20.31",
  "firstUsableIp": "10.10.20.1",
  "lastUsableIp": "10.10.20.30",
  "totalHosts": 32,
  "usableHosts": 30,
  "gateway": "10.10.20.1"
}
```

**POST `/subnets/vlsm-plan` — VLSM Planner:**
```json
// Request
{
  "masterPool": "10.0.0.0/16",
  "departments": [
    { "name": "IT",      "requiredHosts": 120 },
    { "name": "HR",      "requiredHosts": 50  },
    { "name": "Finance", "requiredHosts": 20  },
    { "name": "Sales",   "requiredHosts": 10  }
  ]
}

// Response
{
  "masterPool": "10.0.0.0/16",
  "plan": [
    { "department": "IT",      "subnet": "10.0.0.0/25",   "usableHosts": 126 },
    { "department": "HR",      "subnet": "10.0.0.128/26",  "usableHosts": 62  },
    { "department": "Finance", "subnet": "10.0.0.192/27",  "usableHosts": 30  },
    { "department": "Sales",   "subnet": "10.0.0.224/28",  "usableHosts": 14  }
  ],
  "totalUsed": "10.0.0.0 - 10.0.0.239",
  "remainingPool": "10.0.0.240/28 onwards"
}
```

---

### 5.5 IP Allocation Endpoints — `/api/ip-allocations`

| Method | Path                                      | Description                      | Role     |
|--------|-------------------------------------------|----------------------------------|----------|
| GET    | `/ip-allocations`                         | All allocations                  | All      |
| GET    | `/ip-allocations/{id}`                    | Get by ID                        | All      |
| POST   | `/ip-allocations/auto/{subnetId}`         | Auto-allocate next free IP       | ENGINEER |
| POST   | `/ip-allocations/manual`                  | Manually allocate specific IP    | ENGINEER |
| POST   | `/ip-allocations/reserve`                 | Reserve an IP                    | ADMIN    |
| PUT    | `/ip-allocations/{id}/release`            | Release IP back to pool          | ENGINEER |
| GET    | `/ip-allocations/subnet/{subnetId}`       | All IPs in a subnet              | All      |
| GET    | `/ip-allocations/scan-duplicates`         | Scan for duplicate IPs           | ADMIN    |
| GET    | `/ip-allocations/search?ip={ip}`          | Search by IP address             | All      |

**POST `/ip-allocations/auto/{subnetId}` — Auto Allocate:**
```json
// Request Body
{
  "deviceId": 5,
  "notes": "Workstation for John"
}

// Response (200 OK)
{
  "allocationId": 42,
  "ipAddress": "192.168.1.15",
  "status": "ALLOCATED",
  "subnet": "192.168.1.0/26",
  "deviceId": 5,
  "deviceHostname": "PC-JOHN",
  "allocatedAt": "2026-06-23T10:30:00",
  "gateway": "192.168.1.1",
  "subnetMask": "255.255.255.192"
}
```

**POST `/ip-allocations/manual` — Manual Allocate:**
```json
// Request
{
  "ipAddress": "192.168.1.25",
  "subnetId": 3,
  "deviceId": 7,
  "notes": "Static IP for printer"
}
```

**GET `/ip-allocations/scan-duplicates` — Response:**
```json
{
  "duplicatesFound": 1,
  "duplicates": [
    {
      "ipAddress": "192.168.1.15",
      "conflictingDevices": ["PC-JOHN (id:5)", "Laptop-HR (id:9)"]
    }
  ]
}
```

---

### 5.6 Device Endpoints — `/api/devices`

| Method | Path                           | Description              | Role     |
|--------|--------------------------------|--------------------------|----------|
| GET    | `/devices`                     | All devices              | All      |
| GET    | `/devices/{id}`                | Get device by ID         | All      |
| POST   | `/devices`                     | Register new device      | ENGINEER |
| PUT    | `/devices/{id}`                | Update device            | ENGINEER |
| DELETE | `/devices/{id}`                | Remove device            | ADMIN    |
| GET    | `/devices/search`              | Search devices           | All      |
| PUT    | `/devices/{id}/status`         | Update online/offline    | ENGINEER |

**POST `/devices` — Request Body:**
```json
{
  "hostname": "PC-HR-001",
  "macAddress": "AA:BB:CC:DD:EE:01",
  "deviceType": "PC",
  "vendor": "Dell",
  "location": "Floor 2, Desk 12",
  "departmentId": 3,
  "vlanId": 1,
  "subnetId": 3,
  "ipAllocationMode": "AUTO",
  "status": "ONLINE"
}
```
> When `ipAllocationMode: AUTO`, the backend auto-allocates the next available IP from the given subnet and links it to this device.

**GET `/devices/search` — Query Params:**
```
/api/devices/search?ip=192.168.1.15
/api/devices/search?mac=AA:BB:CC:DD:EE:01
/api/devices/search?hostname=PC-HR
/api/devices/search?departmentId=3
/api/devices/search?vlanId=1
/api/devices/search?status=ONLINE
```

---

### 5.7 VLAN Endpoints — `/api/vlans`

| Method | Path              | Description           | Role  |
|--------|-------------------|-----------------------|-------|
| GET    | `/vlans`          | All VLANs             | All   |
| GET    | `/vlans/{id}`     | Get VLAN by ID        | All   |
| POST   | `/vlans`          | Create VLAN           | ADMIN |
| PUT    | `/vlans/{id}`     | Update VLAN           | ADMIN |
| DELETE | `/vlans/{id}`     | Delete VLAN           | ADMIN |

**POST `/vlans` — Request Body:**
```json
{
  "vlanNumber": 20,
  "name": "VLAN-IT",
  "description": "IT Department VLAN",
  "subnetId": 2
}
```

---

### 5.8 Dashboard Endpoints — `/api/dashboard`

| Method | Path                   | Description                      |
|--------|------------------------|----------------------------------|
| GET    | `/dashboard/metrics`   | Summary cards data               |
| GET    | `/dashboard/charts`    | Chart data (IP utilization, etc.)|

**GET `/dashboard/metrics` — Response:**
```json
{
  "totalDevices": 215,
  "activeDevices": 210,
  "offlineDevices": 5,
  "totalAllocatedIps": 175,
  "totalAvailableIps": 79,
  "totalReservedIps": 12,
  "duplicateIpCount": 0,
  "totalVlans": 8,
  "totalSubnets": 8,
  "totalDepartments": 5,
  "unresolvedAlerts": 2,
  "lastUpdated": "2026-06-23T18:20:00"
}
```

**GET `/dashboard/charts` — Response:**
```json
{
  "ipUtilizationBySubnet": [
    { "subnet": "192.168.10.0/24", "department": "HR", "used": 82, "total": 254, "percent": 32.3 },
    { "subnet": "192.168.20.0/24", "department": "IT", "used": 60, "total": 254, "percent": 23.6 }
  ],
  "devicesByDepartment": [
    { "department": "HR", "count": 45 },
    { "department": "IT", "count": 88 }
  ],
  "ipStatusBreakdown": {
    "AVAILABLE": 79,
    "ALLOCATED": 175,
    "RESERVED": 12,
    "RELEASED": 8
  }
}
```

---

### 5.9 Alert Endpoints — `/api/alerts`

| Method | Path                        | Description          |
|--------|-----------------------------|----------------------|
| GET    | `/alerts`                   | All alerts           |
| GET    | `/alerts/unresolved`        | Unresolved only      |
| PUT    | `/alerts/{id}/resolve`      | Mark as resolved     |

---

### 5.10 Audit Log Endpoints — `/api/audit-logs`

| Method | Path                         | Description              |
|--------|------------------------------|--------------------------|
| GET    | `/audit-logs`                | Recent 100 audit logs    |
| GET    | `/audit-logs?action=ALLOCATE`| Filter by action type    |

---

### 5.11 Reports Endpoints — `/api/reports`

| Method | Path                           | Description                       |
|--------|--------------------------------|-----------------------------------|
| GET    | `/reports/ip-utilization`      | IP usage per subnet/department    |
| GET    | `/reports/device-inventory`    | Full device inventory             |
| GET    | `/reports/duplicate-history`   | History of duplicate IP incidents |

---

## 6. Automation Engine

### 6.1 Auto IP Allocation Flow

```
User calls POST /api/ip-allocations/auto/{subnetId}
         │
         ▼
   SubnetService.getSubnetById(subnetId)
         │
         ▼
   IpAllocationService.allocateNextAvailableIp()
         │
         ├─ Find all AVAILABLE IPs for this subnet from ip_allocations table
         │  (WHERE subnet_id = ? AND status = 'AVAILABLE')
         │
         ├─ If none found → throw SubnetExhaustedException
         │
         ├─ Pick first AVAILABLE IP
         │
         ├─ Set status = ALLOCATED, allocatedAt = now()
         │
         ├─ Link to device (if deviceId provided)
         │
         ├─ Save to ip_allocations table
         │
         ├─ AlertAutomationService.checkCapacityThreshold(subnetId)
         │      If > 90% → save CAPACITY_WARNING alert
         │
         └─ AuditLog: "IP {ip} allocated to device {device} in subnet {subnet}"
```

### 6.2 Department Auto-Provisioning Flow

```
Admin calls POST /api/departments { name, requiredHosts, masterPoolCidr, vlanNumber }
         │
         ▼
   DepartmentService.createDepartmentWithProvisioning()
         │
         ├─ 1. Calculate best CIDR for requiredHosts:
         │        neededBits = ceil(log2(requiredHosts + 2))
         │        cidr = 32 - neededBits
         │
         ├─ 2. Find next available block in masterPoolCidr
         │        Scan existing subnets, find gap
         │
         ├─ 3. SubnetService.createSubnet(networkAddress, cidr)
         │        → Calculates all subnet fields automatically
         │        → Saves to subnets table
         │
         ├─ 4. VlanService.createVlan(vlanNumber, name="VLAN-"+deptName, subnetId)
         │        → Saves to vlans table
         │
         ├─ 5. IpAllocationService.populateSubnet(subnetId)
         │        → Reserve network address (ip = networkAddress)
         │        → Reserve broadcast address
         │        → Reserve gateway (networkAddress + 1)
         │        → Insert all remaining IPs as AVAILABLE
         │
         ├─ 6. Department.setSubnet(), Department.setVlan()
         │        → Save department
         │
         └─ 7. AuditLog: "Department {name} created with subnet {cidr} and VLAN {id}"
```

### 6.3 IP Pre-population Logic

When a subnet is created with `autoPopulateIps: true`:

```java
// IpAllocationService.populateSubnet(Long subnetId)
public void populateSubnet(Long subnetId) {
    Subnet subnet = subnetRepository.findById(subnetId)
        .orElseThrow(() -> new SubnetNotFoundException("Subnet not found"));

    long networkLong  = IpUtil.ipToLong(subnet.getNetworkAddress());
    long broadcastLong = IpUtil.ipToLong(subnet.getBroadcastAddress());

    List<IpAllocation> allocations = new ArrayList<>();

    for (long ip = networkLong; ip <= broadcastLong; ip++) {
        IpAllocation alloc = new IpAllocation();
        alloc.setIpAddress(IpUtil.longToIp(ip));
        alloc.setSubnet(subnet);

        if (ip == networkLong) {
            alloc.setStatus(IpStatus.RESERVED);
            alloc.setIsReserved(true);
            alloc.setNotes("Network Address - cannot be assigned");
        } else if (ip == networkLong + 1) {
            alloc.setStatus(IpStatus.RESERVED);
            alloc.setIsReserved(true);
            alloc.setNotes("Default Gateway");
        } else if (ip == broadcastLong) {
            alloc.setStatus(IpStatus.RESERVED);
            alloc.setIsReserved(true);
            alloc.setNotes("Broadcast Address - cannot be assigned");
        } else {
            alloc.setStatus(IpStatus.AVAILABLE);
        }

        allocations.add(alloc);
    }

    ipAllocationRepository.saveAll(allocations);
}
```

### 6.4 Subnet Capacity Warning Logic

```java
// Run this after every IP allocation
public void checkCapacityThreshold(Long subnetId) {
    long totalUsable = ipAllocationRepository.countBySubnetIdAndStatus(subnetId, IpStatus.AVAILABLE)
                     + ipAllocationRepository.countBySubnetIdAndStatus(subnetId, IpStatus.ALLOCATED);
    long allocated   = ipAllocationRepository.countBySubnetIdAndStatus(subnetId, IpStatus.ALLOCATED);

    if (totalUsable == 0) return;

    double utilizationPercent = (double) allocated / totalUsable * 100;

    if (utilizationPercent >= 90.0) {
        alertAutomationService.raiseSubnetCapacityWarning(
            "Subnet " + subnetId + " is " + String.format("%.1f", utilizationPercent) + "% full. Only "
            + (totalUsable - allocated) + " IPs remaining."
        );
    }
}
```

### 6.5 VLSM Algorithm

```java
// SubnetService.generateVlsmPlan()
public List<VlsmAllocationDto> generateVlsmPlan(String masterPoolCidr, List<DeptHostRequest> depts) {
    // 1. Sort departments by required hosts DESCENDING (largest first)
    depts.sort((a, b) -> b.getRequiredHosts() - a.getRequiredHosts());

    // 2. Parse master pool
    String[] parts = masterPoolCidr.split("/");
    long currentNetworkStart = IpUtil.ipToLong(parts[0]);
    int masterCidr = Integer.parseInt(parts[1]);
    long masterBroadcast = IpUtil.calculateBroadcastAddress(
        IpUtil.calculateNetworkAddress(currentNetworkStart, masterCidr), masterCidr);

    List<VlsmAllocationDto> plan = new ArrayList<>();

    for (DeptHostRequest dept : depts) {
        // 3. Find minimum CIDR that fits the required hosts
        int neededBits = (int) Math.ceil(Math.log(dept.getRequiredHosts() + 2) / Math.log(2));
        int cidr = 32 - neededBits;

        // 4. Align currentNetworkStart to CIDR boundary
        long blockSize = (long) Math.pow(2, 32 - cidr);
        if (currentNetworkStart % blockSize != 0) {
            currentNetworkStart = ((currentNetworkStart / blockSize) + 1) * blockSize;
        }

        // 5. Check if fits in master pool
        long subnetBroadcast = currentNetworkStart + blockSize - 1;
        if (subnetBroadcast > masterBroadcast) {
            throw new ValidationException("Master pool exhausted. Cannot fit department: " + dept.getName());
        }

        // 6. Record allocation
        VlsmAllocationDto entry = new VlsmAllocationDto();
        entry.setDepartment(dept.getName());
        entry.setSubnet(IpUtil.longToIp(currentNetworkStart) + "/" + cidr);
        entry.setUsableHosts(IpUtil.calculateUsableHosts(cidr));
        plan.add(entry);

        // 7. Move pointer to next block
        currentNetworkStart += blockSize;
    }

    return plan;
}
```

---

## 7. Missing Code to Implement

### 7.1 Global Exception Handler

**Create**: `src/main/java/com/enmap/exception/GlobalExceptionHandler.java`

```java
package com.enmap.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.time.LocalDateTime;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(DepartmentNotFoundException.class)
    public ResponseEntity<?> handleDepartmentNotFound(DepartmentNotFoundException ex) {
        return buildError(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(DeviceNotFoundException.class)
    public ResponseEntity<?> handleDeviceNotFound(DeviceNotFoundException ex) {
        return buildError(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(VlanNotFoundException.class)
    public ResponseEntity<?> handleVlanNotFound(VlanNotFoundException ex) {
        return buildError(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(DuplicateIpException.class)
    public ResponseEntity<?> handleDuplicateIp(DuplicateIpException ex) {
        return buildError(HttpStatus.CONFLICT, ex.getMessage());
    }

    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<?> handleValidation(ValidationException ex) {
        return buildError(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleGeneral(Exception ex) {
        return buildError(HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred: " + ex.getMessage());
    }

    private ResponseEntity<Map<String, Object>> buildError(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of(
            "timestamp", LocalDateTime.now().toString(),
            "status", status.value(),
            "error", status.getReasonPhrase(),
            "message", message
        ));
    }
}
```

**Also add**: `SubnetNotFoundException`, `IpAllocationNotFoundException` in the exceptions package.

---

### 7.2 CORS Configuration

**Create**: `src/main/java/com/enmap/config/CorsConfig.java`

```java
package com.enmap.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

@Configuration
public class CorsConfig {

    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();
        config.addAllowedOrigin("http://localhost:3000"); // React frontend
        config.addAllowedOrigin("http://localhost:5173"); // Vite dev server
        config.addAllowedHeader("*");
        config.addAllowedMethod("*");
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return new CorsFilter(source);
    }
}
```

---

### 7.3 Security Configuration (JWT)

**Add to pom.xml** (dependencies section):
```xml
<!-- Spring Security -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>

<!-- JWT -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.12.3</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>
```

**Create**: `src/main/java/com/enmap/security/JwtUtil.java`
```java
package com.enmap.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import javax.crypto.SecretKey;
import java.util.Date;

@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Value("${jwt.expiration-ms:86400000}")
    private long jwtExpirationMs;

    public String generateToken(String username, String role) {
        SecretKey key = Keys.hmacShaKeyFor(jwtSecret.getBytes());
        return Jwts.builder()
            .subject(username)
            .claim("role", role)
            .issuedAt(new Date())
            .expiration(new Date(System.currentTimeMillis() + jwtExpirationMs))
            .signWith(key)
            .compact();
    }

    public String extractUsername(String token) {
        return parseClaims(token).getSubject();
    }

    public String extractRole(String token) {
        return (String) parseClaims(token).get("role");
    }

    public boolean isTokenValid(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (JwtException e) {
            return false;
        }
    }

    private Claims parseClaims(String token) {
        SecretKey key = Keys.hmacShaKeyFor(jwtSecret.getBytes());
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
}
```

---

### 7.4 Key DTOs to Create

Create all DTOs in `src/main/java/com/enmap/dto/`

```java
// SubnetCalculatorRequest.java
public class SubnetCalculatorRequest {
    private String networkAddress;
    private int cidr;
}

// SubnetCalculatorResponse.java
public class SubnetCalculatorResponse {
    private String networkAddress;
    private int cidr;
    private String subnetMask;
    private String broadcastAddress;
    private String firstUsableIp;
    private String lastUsableIp;
    private int totalHosts;
    private int usableHosts;
    private String gateway;
}

// IpAllocationResponse.java
public class IpAllocationResponse {
    private Long allocationId;
    private String ipAddress;
    private String status;
    private String subnetCidr;
    private Long deviceId;
    private String deviceHostname;
    private LocalDateTime allocatedAt;
    private String gateway;
    private String subnetMask;
}

// DashboardMetricsResponse.java
public class DashboardMetricsResponse {
    private long totalDevices;
    private long activeDevices;
    private long offlineDevices;
    private long totalAllocatedIps;
    private long totalAvailableIps;
    private long totalReservedIps;
    private long duplicateIpCount;
    private long totalVlans;
    private long totalSubnets;
    private long totalDepartments;
    private long unresolvedAlerts;
}
```

> **Rule**: Always use DTOs in controllers — never expose JPA entities directly (circular reference, security issues).

---

### 7.5 Missing Repository Methods

**Add to `DeviceRepository.java`:**
```java
Optional<Device> findByMacAddress(String macAddress);
List<Device> findByDepartmentId(Long departmentId);
List<Device> findByVlanId(Long vlanId);
Optional<Device> findByIpAllocation_IpAddress(String ipAddress); // via join
List<Device> findByStatus(DeviceStatus status);
```

**Add to `IpAllocationRepository.java`:**
```java
long countBySubnetIdAndStatus(Long subnetId, IpStatus status);
List<IpAllocation> findBySubnetIdOrderByIpAddressAsc(Long subnetId);
Optional<IpAllocation> findFirstBySubnetIdAndStatus(Long subnetId, IpStatus status);
```

**Add to `SubnetRepository.java`:**
```java
boolean existsByNetworkAddressAndCidr(String networkAddress, Integer cidr);
```

---

### 7.6 Controller Template

**Create**: `src/main/java/com/enmap/controller/SubnetController.java`

```java
package com.enmap.controller;

import com.enmap.dto.SubnetCalculatorRequest;
import com.enmap.dto.SubnetCalculatorResponse;
import com.enmap.entity.Subnet;
import com.enmap.service.SubnetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/subnets")
@RequiredArgsConstructor
public class SubnetController {

    private final SubnetService subnetService;

    @GetMapping
    public ResponseEntity<List<Subnet>> getAllSubnets() {
        return ResponseEntity.ok(subnetService.getAllSubnets());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Subnet> getSubnetById(@PathVariable Long id) {
        return ResponseEntity.ok(subnetService.getSubnetById(id));
    }

    @PostMapping
    public ResponseEntity<Subnet> createSubnet(@RequestBody @Valid Subnet subnet) {
        return ResponseEntity.status(HttpStatus.CREATED).body(subnetService.createSubnet(subnet));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSubnet(@PathVariable Long id) {
        subnetService.deleteSubnet(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/calculate")
    public ResponseEntity<SubnetCalculatorResponse> calculateSubnet(
            @RequestBody @Valid SubnetCalculatorRequest request) {
        return ResponseEntity.ok(subnetService.calculateSubnet(request));
    }

    @PostMapping("/vlsm-plan")
    public ResponseEntity<?> generateVlsmPlan(@RequestBody VlsmPlanRequest request) {
        return ResponseEntity.ok(subnetService.generateVlsmPlan(request));
    }

    @GetMapping("/{id}/ips")
    public ResponseEntity<?> getIpsForSubnet(@PathVariable Long id) {
        return ResponseEntity.ok(subnetService.getIpsForSubnet(id));
    }
}
```

> Follow this same pattern for: `DepartmentController`, `DeviceController`, `VlanController`, `IpAllocationController`, `DashboardController`, `AlertController`, `AuditLogController`, `AuthController`.

---

## 8. Implementation Phases

### Phase 1 — Fix Entities & Add Missing Exceptions ✅ Start Here
1. Update `Department` entity → add `subnet` and `vlan` fields
2. Update `Subnet` entity → change `cidr` to `Integer`, add `gateway`, `description`, `createdAt`
3. Update `Vlan` entity → add `subnet` FK, `createdAt`
4. Update `Device` entity → remove `ipAddress` field (IP lives in `ip_allocations`)
5. Add `UserRole` enum, update `User` entity
6. Add `SubnetNotFoundException.java`, `IpAllocationNotFoundException.java`
7. Create `GlobalExceptionHandler.java`

### Phase 2 — Add All Missing Repository Methods
1. `DeviceRepository` → `findByStatus()`, `findByIpAllocation_IpAddress()`
2. `IpAllocationRepository` → `countBySubnetIdAndStatus()`, `findFirstBySubnetIdAndStatus()`
3. `SubnetRepository` → `existsByNetworkAddressAndCidr()`

### Phase 3 — Implement Core Business Logic in Services
1. `IpAllocationService.populateSubnet()` — pre-populate all IPs
2. `SubnetService.calculateSubnet()` — pure calculator, returns DTO
3. `SubnetService.generateVlsmPlan()` — VLSM planner
4. `DepartmentService.createDepartmentWithProvisioning()` — full auto-provision
5. `DashboardService.getDashboardMetrics()` — aggregate all metrics
6. `AlertAutomationService.checkCapacityThreshold()` — 90% warning
7. Add audit logging to every service method that modifies data

### Phase 4 — Create DTOs
1. `SubnetCalculatorRequest/Response`
2. `IpAllocationRequest/Response`
3. `DeviceRequest/Response`
4. `DepartmentRequest/Response`
5. `DashboardMetricsResponse`
6. `VlsmPlanRequest/Response`
7. `AuthRequest`, `AuthResponse`

### Phase 5 — Create All Controllers
1. `AuthController` (register, login)
2. `SubnetController` (CRUD + calculate + VLSM)
3. `DepartmentController` (CRUD + auto-provision + ip-summary)
4. `DeviceController` (CRUD + search)
5. `VlanController` (CRUD)
6. `IpAllocationController` (auto/manual/reserve/release/scan)
7. `DashboardController` (metrics + charts)
8. `AlertController` (list, resolve)
9. `AuditLogController` (list)

### Phase 6 — Security (JWT)
1. Add JWT dependencies to `pom.xml`
2. Create `JwtUtil.java`
3. Create `JwtAuthFilter.java` (extends `OncePerRequestFilter`)
4. Create `SecurityConfig.java` (configure filter chain, BCrypt, CORS)
5. Implement `UserDetailsService` in `UserService`
6. Implement `AuthController` (register + login endpoints)

### Phase 7 — CORS & Config
1. `CorsConfig.java` for React frontend
2. Update `application.properties` with JWT secret, CORS settings

### Phase 8 — Testing
1. Test all subnet calculations with Postman
2. Test auto IP allocation end-to-end
3. Test department auto-provisioning
4. Test VLSM planner
5. Test JWT auth flow

---

## 9. application.properties

**Full recommended config:**

```properties
# Application
spring.application.name=enmap-backend
server.port=8080

# Database
spring.datasource.url=jdbc:mysql://localhost:3306/enmap_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=Yashas@2005
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA / Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

# JWT
jwt.secret=enmap-super-secret-jwt-key-change-this-in-production-2026
jwt.expiration-ms=86400000

# Logging
logging.level.com.enmap=DEBUG
logging.level.org.springframework.security=DEBUG
```

---

## 10. Testing Guide

### Postman Test Sequence

```
Step 1: POST /api/auth/register  → Create admin user
Step 2: POST /api/auth/login     → Get JWT token
Step 3: POST /api/subnets/calculate  → Test subnet calculator (no auth needed for this)
Step 4: POST /api/departments    → Create "IT" dept with requiredHosts=50
         → Should auto-create subnet + VLAN + pre-populate IPs
Step 5: GET /api/departments/1/ip-summary → See IP pool stats
Step 6: POST /api/devices        → Register PC-IT-001 with ipAllocationMode=AUTO
         → Should auto-allocate first available IP
Step 7: GET /api/devices/search?departmentId=1 → See all IT devices
Step 8: POST /api/subnets/vlsm-plan → Test VLSM planner
Step 9: GET /api/ip-allocations/scan-duplicates → Should show 0 duplicates
Step 10: GET /api/dashboard/metrics → See live statistics
```

### Sample Subnet Calculations to Verify

| Input            | Expected Network | Expected Broadcast | Expected Usable Range       |
|------------------|------------------|--------------------|-----------------------------|
| 10.10.20.0/27    | 10.10.20.0       | 10.10.20.31        | 10.10.20.1 – 10.10.20.30   |
| 192.168.1.0/24   | 192.168.1.0      | 192.168.1.255      | 192.168.1.1 – 192.168.1.254|
| 172.16.0.0/26    | 172.16.0.0       | 172.16.0.63        | 172.16.0.1 – 172.16.0.62   |
| 10.0.0.0/25      | 10.0.0.0         | 10.0.0.127         | 10.0.0.1 – 10.0.0.126      |

---

## Quick Reference: IP Networking Formulas

```
Subnet Mask      = (0xFFFFFFFF << (32 - cidr)) & 0xFFFFFFFF
Network Address  = IP & SubnetMask
Broadcast        = NetworkAddress | ~SubnetMask
First Usable     = NetworkAddress + 1  (or NetworkAddress if cidr ≥ 31)
Last Usable      = Broadcast - 1       (or Broadcast if cidr ≥ 31)
Total Hosts      = 2^(32 - cidr)
Usable Hosts     = Total Hosts - 2     (0 if cidr ≥ 31)
VLSM CIDR        = 32 - ceil(log2(requiredHosts + 2))
Utilization %    = (Allocated IPs / Usable IPs) * 100
```

---

*Documentation version: 1.0 | Project: ENMAP | Stack: Spring Boot 3.5 + MySQL | Author: Antigravity for Yashas Krishna*
