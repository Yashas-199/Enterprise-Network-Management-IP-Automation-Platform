# ENMAP — Project Usage Guide

## The Right Order · Sample Data · How Everything Connects

> \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\*Read this first before touching the UI.\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\*
> Every feature in ENMAP depends on something else existing first.
> Doing them out of order causes empty dropdowns and failed saves.

\---

## THE GOLDEN RULE — DEPENDENCY CHAIN

```
  Step 1        Step 2        Step 3        Step 4
┌─────────┐   ┌─────────┐   ┌────────────┐   ┌────────┐
│  LOGIN  │ → │  VLANs  │ → │  SUBNETS   │ → │  DEPT  │
└─────────┘   └─────────┘   └────────────┘   └────────┘
                                                  │
                         ┌────────────────────────┘
                         ▼
                  Step 5       Step 6        Step 7
              ┌─────────┐   ┌──────────┐   ┌────────────┐
              │ DEVICES │ → │INTERFACES│   │ IP ALLOC   │
              └─────────┘   └──────────┘   └────────────┘
                                                  │
                         ┌────────────────────────┘
                         ▼
                  Step 8       Step 9       Step 10
              ┌─────────┐   ┌────────┐   ┌──────────┐
              │DASHBOARD│   │ALERTS  │   │AUDIT LOGS│
              └─────────┘   └────────┘   └──────────┘
```

**Why this order?**

* Devices need a Department, VLAN, and Subnet to link to → those must exist first
* IP Allocations need a Subnet to pick IPs from → Subnet must exist first
* Interfaces need a Device to attach to → Device must exist first
* Dashboard, Alerts, and Audit Logs are **read-only** — they just show data from everything else

\---

## STEP 0 — LOGIN / REGISTER

### What it does

Creates your account and gives you a security token (JWT). Every API call after this carries that token automatically — you never have to think about it.

### Which role to pick

|Role|Can do|
|-|-|
|**ADMIN**|Create + Delete everything|
|**ENGINEER**|Create everything, but cannot delete|

> \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\*For full testing, register as ADMIN.\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\*

### Sample Data

```
Username : enmaptest
Email    : test@enmap.local
Password : Test@1234
Role     : ADMIN
```

### What happens behind the scenes

1. Your password is encrypted with BCrypt and stored in MySQL
2. On login, backend generates a JWT token valid for **24 hours**
3. Token stored in `localStorage` under key `enmap-auth`
4. Every page you visit sends this token in the `Authorization: Bearer ...` header
5. If the token expires, you get redirected to login automatically

\---

## STEP 1 — VLANs (Do this FIRST before Subnets or Devices)

### What is a VLAN? (Plain English)

Imagine you have 100 people in one office building but you want the Finance team and the IT team to be on completely separate networks — they should not be able to see each other's computers. A **VLAN (Virtual LAN)** does this by tagging network packets with a number (the VLAN ID). Even though everyone shares the same physical cables and switches, VLAN 10 traffic never mixes with VLAN 20 traffic.

In ENMAP, VLANs are **labels** that group your devices logically.

### How it connects to other features

* Devices can be tagged with a VLAN → "This laptop belongs to VLAN 10"
* Subnets can be associated with a VLAN → "VLAN 10 uses the 10.20.10.0/24 network"
* Departments are linked to VLANs → "Finance dept = VLAN 10"

### How to create a VLAN

1. Go to sidebar → **VLANs**
2. Fill the "Create VLAN" form on the left
3. Click **Create VLAN**
4. Verify it appears in the VLAN inventory table on the right

### Sample Data — Create 3 VLANs in order

**VLAN 1:**

```
VLAN Number : 10
Name        : Users
Description : End user devices — laptops and workstations
Subnet      : (leave as None for now — link after creating subnet)
```

**VLAN 2:**

```
VLAN Number : 20
Name        : Servers
Description : Server rack — application and database hosts
Subnet      : (leave as None for now)
```

**VLAN 3:**

```
VLAN Number : 30
Name        : Security
Description : NOC, SOC, and security monitoring devices
Subnet      : (leave as None for now)
```

### What you'll see after

* VLAN inventory table shows 3 rows
* VLAN Number | Name | Gateway | Subnet | Actions
* Gateway shows N/A (filled when subnet is linked)
* These VLANs now appear in every device form dropdown

\---

## STEP 2 — SUBNETS (Do this after VLANs)

### What is a Subnet? (Plain English)

A **subnet** is a block of IP addresses reserved for a specific group of devices. Think of it like a street with house numbers — `10.20.10.0/24` means "this street has 254 houses numbered 10.20.10.1 through 10.20.10.254."

The `/24` at the end is the **CIDR** — it tells you how many addresses the subnet has:

* `/24` → 256 addresses, 254 usable (biggest for teams)
* `/28` → 16 addresses, 14 usable (for small groups)
* `/30` → 4 addresses, 2 usable (point-to-point links)

ENMAP **automatically calculates** the subnet mask, gateway, broadcast address, first/last usable IPs when you save a subnet. You only enter the network address and CIDR.

### How it connects to other features

* Devices pick a subnet to get their IP from
* IP Allocations live inside a subnet
* Departments link to a subnet for their network range
* VLANs can be linked to a subnet

### How to create a Subnet

1. Go to sidebar → **Subnets**
2. Fill the "Create subnet" form on the left
3. Click **Save subnet**
4. It appears in the subnet list at the bottom

### Sample Data — Create 3 Subnets

**Subnet 1:**

```
Network address : 10.20.10.0
CIDR            : 24
Description     : Users LAN
```

**Subnet 2:**

```
Network address : 10.20.20.0
CIDR            : 24
Description     : Server LAN
```

**Subnet 3:**

```
Network address : 10.20.30.0
CIDR            : 24
Description     : Security LAN
```

### What ENMAP auto-calculates for 10.20.10.0/24

|Field|Value|
|-|-|
|Subnet Mask|255.255.255.0|
|Broadcast|10.20.10.255|
|Gateway|10.20.10.1|
|First Usable|10.20.10.2|
|Last Usable|10.20.10.254|
|Total Hosts|256|
|Usable Hosts|254|

### Bonus Feature — Subnet Calculator

You can test any subnet math without saving it:

1. Scroll to "Subnet calculator" card
2. Enter `10.20.10.0` and CIDR `24`
3. Click Calculate
4. All the networking values appear instantly

> This is \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\*read-only\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\*\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\* — doesn't save anything, just calculates.

### Bonus Feature — VLSM Planner

VLSM (Variable Length Subnet Masking) lets you plan the most efficient subnetting for multiple departments from one master block:

1. Master pool: `10.20.0.0/16`
2. Departments (one per line):

```
Finance:50
Networking:25
Quality:10
Project:15
```

3. Click "Generate plan"
4. ENMAP picks the smallest subnet that fits each department's host count

\---

## STEP 3 — DEPARTMENTS (Do this after VLANs and Subnets)

### What is a Department? (Plain English)

A **Department** in ENMAP represents a business unit (Finance, IT, HR, etc.). Each department gets:

* Its own **subnet** (network range)
* Its own **VLAN** (traffic isolation)

Departments act as the organizing bucket — when you add a device, you assign it to a department so ENMAP knows which subnet to pull IPs from.

### How it connects to other features

* Devices select a department → ENMAP knows which network rules apply
* Dashboard shows "X departments" in the infrastructure card
* The "Inspect" button on a department shows its IP usage summary (how many IPs allocated vs. available)

### How to create a Department

1. Go to sidebar → **Departments**
2. Fill the form on the left
3. Click **Create department**
4. It appears in the department list on the right

### Sample Data — Create 3 Departments

**Department 1:**

```
Name          : IT Operations
Description   : Core network team
Required Hosts: (leave blank)
Master Pool   : (leave blank)
VLAN Number   : (leave blank)
Subnet        : 10.20.10.0/24  ← pick from dropdown
VLAN          : VLAN 10 - Users  ← pick from dropdown
```

**Department 2:**

```
Name          : Finance Systems
Description   : Accounting and ERP devices
Subnet        : 10.20.20.0/24
VLAN          : VLAN 20 - Servers
```

**Department 3:**

```
Name          : Security Ops
Description   : NOC and SOC devices
Subnet        : 10.20.30.0/24
VLAN          : VLAN 30 - Security
```

### What you'll see after

* Department list shows 3 rows
* Each row shows Name, Subnet, VLAN
* Click **Inspect** on any department to see its IP usage summary:

```
  Subnet    : 10.20.10.0/24
  Allocated : 0
  Reserved  : 0
  Available : 254
  Utilization: 0%
  ```

\---

## STEP 4 — DEVICES (Do this after Departments, VLANs, Subnets)

### What is a Device? (Plain English)

A **Device** is any physical or virtual machine on your network — a laptop, server, router, switch, firewall, access point, etc. When you register a device in ENMAP:

* It gets a **unique MAC address** (hardware fingerprint)
* It gets an **IP address** (either automatically or manually assigned)
* It gets linked to a **Department**, **VLAN**, and **Subnet**
* It gets a **status** (ACTIVE / OFFLINE / MAINTENANCE)

This is the core of ENMAP — the device inventory.

### How it connects to other features

* Interfaces attach to a device (a device can have multiple interfaces)
* IP Allocations link to a device (the device owns an IP)
* Dashboard counts total/active/offline devices
* Audit logs record when devices are created or status-changed
* Alerts fire when a device has no interfaces configured

### Allocation Modes Explained

|Mode|What it does|
|-|-|
|**AUTO**|ENMAP automatically picks the next available IP from the subnet|
|**MANUAL**|You specify exactly which IP to assign (must be inside the subnet range)|

### How to create a Device

1. Go to sidebar → **Devices**
2. Fill the "Create device" form on the left
3. Click **Create device**
4. Device appears in the inventory table on the right with its assigned IP

### Sample Data — Create 3 Devices

**Device 1 — Core Switch:**

```
Hostname        : Core Switch 01
MAC address     : AA:BB:CC:DD:EE:01
Device type     : SWITCH
Vendor          : Cisco
Location        : Data Center 1
Status          : ACTIVE
Department      : IT Operations     ← dropdown
VLAN            : VLAN 10 - Users   ← dropdown
Subnet          : 10.20.10.0/24     ← dropdown
Allocation mode : AUTO              ← ENMAP picks IP automatically
Specific IP     : (leave blank — AUTO mode)
```

> Expected: Assigned IP will be something like `10.20.10.2` (first available)

**Device 2 — Edge Router:**

```
Hostname        : Edge Router 01
MAC address     : AA:BB:CC:DD:EE:02
Device type     : ROUTER
Vendor          : Juniper
Location        : HQ MDF
Status          : ACTIVE
Department      : Security Ops
VLAN            : VLAN 30 - Security
Subnet          : 10.20.30.0/24
Allocation mode : MANUAL
Specific IP     : 10.20.30.25
```

> Expected: Assigned IP is exactly `10.20.30.25`

**Device 3 — App Server:**

```
Hostname        : App Server 01
MAC address     : AA:BB:CC:DD:EE:03
Device type     : SERVER
Vendor          : Dell
Location        : Rack B2
Status          : MAINTENANCE
Department      : Finance Systems
VLAN            : VLAN 20 - Servers
Subnet          : 10.20.20.0/24
Allocation mode : AUTO
Specific IP     : (leave blank)
```

### What you'll see after

Device inventory table shows:

|Hostname|Status|Department|VLAN|IP|Actions|
|-|-|-|-|-|-|
|Core Switch 01|🟢 ACTIVE|IT Operations|VLAN 10|10.20.10.2|\[dropdown] \[🗑]|
|Edge Router 01|🟢 ACTIVE|Security Ops|VLAN 30|10.20.30.25|\[dropdown] \[🗑]|
|App Server 01|🟡 MAINTENANCE|Finance Systems|VLAN 20|10.20.20.2|\[dropdown] \[🗑]|

### Changing a Device Status

In the Actions column: use the small dropdown to switch between ACTIVE / OFFLINE / MAINTENANCE. The change saves immediately — no need to click Save.

### Search / Filter Devices

Use the Search card at the top:

* Filter by Hostname (partial match)
* Filter by MAC address
* Filter by Department
* Filter by VLAN
* Filter by Status

\---

## STEP 5 — INTERFACES (Do this after Devices)

### What is an Interface? (Plain English)

A **network interface** is a physical or virtual port on a device. A router might have `GigabitEthernet0/0`, `GigabitEthernet0/1`, `Serial0/0`. A server might have `eth0`, `eth1`. Each interface has:

* Its own **IP address** (can be different from the device's main IP)
* A **subnet mask**
* A **status** (UP = working, DOWN = not working, ADMIN\_DOWN = manually shut off)

This is the feature that makes ENMAP feel like a real network management tool — it mirrors exactly what you'd see when you run `show ip interface brief` on a Cisco router.

### How it connects to other features

* Each interface belongs to one Device
* Dashboard counts total interfaces, how many are UP vs DOWN
* Alerts can warn you if an interface goes DOWN
* Audit logs record interface status changes

### How to create an Interface

1. Go to sidebar → **Interfaces**
2. Select a Device from the dropdown
3. Enter the interface name exactly as it appears on the device
4. Optionally add an IP and subnet mask
5. Set status
6. Click **Create interface**

### Sample Data — Create 3 Interfaces

**Interface 1 — Switch uplink:**

```
Device          : Core Switch 01   ← dropdown
Interface name  : GigabitEthernet0/1
IP address      : 10.20.10.1
Subnet mask     : 255.255.255.0
Status          : UP
Description     : Uplink to core router
```

**Interface 2 — Router WAN port:**

```
Device          : Edge Router 01
Interface name  : GigabitEthernet0/0
IP address      : 10.20.30.1
Subnet mask     : 255.255.255.0
Status          : UP
Description     : WAN-facing interface
```

**Interface 3 — Server NIC (down):**

```
Device          : App Server 01
Interface name  : eth0
IP address      : 10.20.20.2
Subnet mask     : 255.255.255.0
Status          : DOWN
Description     : Primary NIC - awaiting reconfiguration
```

### What you'll see after

Interface inventory shows:

|Device|Interface|IP|Status|Actions|
|-|-|-|-|-|
|Core Switch 01|GigabitEthernet0/1|10.20.10.1|🟢 UP|\[dropdown] \[🗑]|
|Edge Router 01|GigabitEthernet0/0|10.20.30.1|🟢 UP|\[dropdown] \[🗑]|
|App Server 01|eth0|10.20.20.2|🔴 DOWN|\[dropdown] \[🗑]|

### Changing Interface Status

Use the status dropdown in Actions — changes immediately. This is how you simulate a cable being unplugged (set to DOWN) or a port being shut (ADMIN\_DOWN).

\---

## STEP 6 — IP ALLOCATIONS (After Subnets and Devices exist)

### What is an IP Allocation? (Plain English)

When ENMAP creates a subnet (say `10.20.10.0/24`), it pre-creates records for all 254 usable IP addresses. Each record starts as `AVAILABLE`. When you assign a device to that subnet, one IP changes to `ALLOCATED`. You can also `RESERVE` an IP so no device gets it (e.g., reserved for a gateway or future server).

Think of it like hotel room booking:

* `AVAILABLE` = room is free
* `ALLOCATED` = room is booked by a guest (device)
* `RESERVED` = room is held but not yet confirmed

### The 3 Ways to Allocate an IP

**1. AUTO Allocate** — "Give me the next free IP"

* Pick a subnet from the dropdown
* Click "Allocate next IP"
* ENMAP finds the lowest available IP and marks it ALLOCATED
* Used when you don't care which exact IP a device gets

**2. MANUAL Allocate** — "Give this specific IP to this device"

* Enter an IP address (must be inside the subnet)
* Pick the subnet
* Pick the device (optional)
* Click "Manual allocate"
* IP is marked ALLOCATED and linked to that device

**3. RESERVE** — "Hold this IP, don't give it to anyone"

* Enter an IP address
* Pick the subnet
* Optionally add notes (e.g., "Reserved for DB migration")
* Click "Reserve"
* IP is marked RESERVED — won't be given out by auto-allocate

### Sample Data

**Auto Allocate:**

```
Subnet : 10.20.10.0/24
→ Click "Allocate next IP"
→ First available IP gets ALLOCATED
```

**Manual Allocate:**

```
IP address : 10.20.10.25
Subnet     : 10.20.10.0/24
Device     : Core Switch 01
Notes      : (leave blank)
→ Click "Manual allocate"
```

**Reserve:**

```
IP address : 10.20.20.50
Subnet     : 10.20.20.0/24
Device     : (leave blank)
Notes      : Reserved for DB migration
→ Click "Reserve"
```

**Release:**

* Find any ALLOCATED or RESERVED IP in the table
* Click the **Release** button in its row
* Status changes back to AVAILABLE

### Duplicate IP Scan

Click **"Scan duplicates"** button → ENMAP checks if any IP is allocated to more than one device (this should never happen but is a safety check).

\---

## STEP 7 — DASHBOARD (Best viewed after adding all data)

### What it shows

The dashboard is a **live read-only overview** of your entire ENMAP system. It automatically pulls data from the backend every time you load it or click Refresh.

### The 4 metric cards

|Card|What it counts|
|-|-|
|**Total Devices**|All devices. Sub-text: X active / Y offline|
|**IP Allocations**|Total IPs that are ALLOCATED. Sub-text: available / reserved|
|**Infrastructure**|Total subnets. Sub-text: X VLANs / Y departments|
|**Alerts**|Unresolved alerts. Sub-text: devices with no interfaces|

### Subnet Utilization Table

Below the cards, a table shows every subnet with:

* How many IPs are allocated vs. total
* Usage % (shown as a green badge if < 80%, orange/warning if > 80%)

**Example after your test data:**

|Subnet|Department|Allocated|Total|Usage|
|-|-|-|-|-|
|10.20.10.0/24|IT Operations|2|254|0.8%|
|10.20.20.0/24|Finance Systems|1|254|0.4%|
|10.20.30.0/24|Security Ops|1|254|0.4%|

\---

## STEP 8 — ALERTS (Auto-generated — no input needed)

### What it shows

Alerts are **automatically created by the backend** when something unusual is detected. You don't create alerts manually.

### Types of alerts ENMAP generates

* Device added with no interfaces configured
* IP nearing subnet capacity (> 80% utilized)
* Duplicate IP detected
* Interface went from UP to DOWN

### How to use the Alerts page

1. Go to sidebar → **Alerts**
2. Toggle between **Unresolved** (open issues) and **All alerts**
3. Read the alert message to understand the issue
4. Click **Resolve** when you've fixed the issue
5. Badge changes from 🟡 Open → 🟢 Resolved

### Generate an alert for testing

1. Create a device **without** configuring any interfaces
2. Go to Alerts — a warning should appear: "Device X has no interfaces"

\---

## STEP 9 — AUDIT LOGS (Auto-generated — no input needed)

### What it shows

Every action taken in ENMAP is recorded as an audit log entry. You can see exactly **who did what and when**.

### Examples of audit log entries

|Action|Details|
|-|-|
|`DEVICE\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\_CREATED`|Device "Core Switch 01" created by enmaptest|
|`IP\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\_ALLOCATED`|IP 10.20.10.2 allocated to Core Switch 01|
|`DEVICE\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\_STATUS\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\_UPDATED`|Core Switch 01 status changed to OFFLINE|
|`VLAN\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\_CREATED`|VLAN 10 (Users) created|
|`SUBNET\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\_CREATED`|Subnet 10.20.10.0/24 created|

### How to use it

1. Go to sidebar → **Audit Logs**
2. Scroll to see all entries (newest first)
3. Click **Refresh** to reload

> This page is read-only. You cannot delete audit logs — they're a permanent record.

\---

## STEP 10 — SETTINGS (Session info — no data to enter)

### What it shows

A quick reference panel showing your current session:

* **Username** — your logged-in account name
* **Role** — ADMIN or ENGINEER
* **Backend API** — the URL being used (e.g., `/api` through Vite proxy)
* **Session storage** — where your token is kept (localStorage)

### Sign Out

Click the Sign Out button in the sidebar at the bottom. This:

1. Removes your JWT token from localStorage
2. Redirects you to `/login`
3. Any protected route you try to open will redirect back to login

\---

## HOW ALL FEATURES CONNECT — DATA FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────┐
│                        ENMAP DATA FLOW                       │
└─────────────────────────────────────────────────────────────┘

You Create:
  VLAN 10 ──────────────────────────────────┐
  Subnet 10.20.10.0/24 ────────────────────┐│
                                            ││
  Department "IT Operations" ──────uses────┘│
      └── links to Subnet 10.20.10.0/24     │
      └── links to VLAN 10 ─────────────────┘

  Device "Core Switch 01" ──────────────────┐
      └── belongs to: IT Operations Dept    │
      └── tagged with: VLAN 10              │
      └── IP pulled from: 10.20.10.0/24     │
      └── AUTO mode → IP: 10.20.10.2 ───────┤
                                            │
  Interface "GigabitEthernet0/1" ───────────┤
      └── attached to: Core Switch 01       │
      └── IP: 10.20.10.1                    │
      └── Status: UP                        │
                                            │
ENMAP Then Automatically:                   │
  ├── Audit Log: "Device Created" ◄─────────┤
  ├── Alert: (none — interfaces exist) ◄────┤
  └── Dashboard updates: ◄─────────────────┘
        Total Devices: 1 (Active: 1)
        IP Allocations: 1 (available: 253)
        Infrastructure: 1 subnet, 1 VLAN, 1 dept
```

\---

## QUICK REFERENCE — WHAT EACH FIELD MEANS

### Device Fields

|Field|What to enter|
|-|-|
|Hostname|Device name (e.g., `Core-SW-01`)|
|MAC Address|Hardware address format `AA:BB:CC:DD:EE:FF` — must be unique per device|
|Device Type|SWITCH / ROUTER / SERVER / LAPTOP / FIREWALL / ACCESS\_POINT / OTHER|
|Vendor|Brand name (Cisco, Juniper, Dell, HP, etc.)|
|Location|Physical location (Rack A3, Data Center 1, etc.)|
|Status|ACTIVE (working), OFFLINE (down), MAINTENANCE (being serviced)|
|Department|Which team this device belongs to|
|VLAN|Which network segment this device is in|
|Subnet|Which IP range this device should get its IP from|
|Allocation Mode|AUTO = ENMAP picks IP, MANUAL = you pick IP|
|Specific IP|Only fill if Allocation Mode = MANUAL|

### Interface Fields

|Field|What to enter|
|-|-|
|Device|Which device has this interface|
|Interface Name|Exact port name: `GigabitEthernet0/0`, `Fa0/1`, `eth0`, `Serial0/0`|
|IP Address|IP of this specific port (optional)|
|Subnet Mask|e.g., `255.255.255.0` for /24|
|Status|UP (working), DOWN (link down), ADMIN\_DOWN (manually disabled)|
|Description|Free text note about this interface's purpose|

### Subnet Fields

|Field|What to enter|
|-|-|
|Network Address|First IP of the block: `10.20.10.0` (NOT `10.20.10.1`)|
|CIDR|Prefix length: `24` (not `/24` — no slash)|
|Description|Human-readable name for this subnet|

\---

## COMMON MISTAKES TO AVOID

|Mistake|What breaks|Fix|
|-|-|-|
|Creating Device before Subnet exists|Subnet dropdown is empty|Create subnets first|
|Creating Device before Department exists|Department dropdown is empty|Create departments first|
|Entering a Manual IP outside the subnet range|Backend returns 400 error|IP must be inside the subnet (e.g., 10.20.10.x for 10.20.10.0/24)|
|Using the same MAC for two devices|Backend returns duplicate error|Each device needs a unique MAC|
|Entering CIDR with slash (e.g., `/24`)|Backend rejects it|Enter just the number: `24`|
|Deleting a subnet that has devices|May fail or orphan devices|Delete devices first, then subnet|
|Trying to create/delete as ENGINEER role|403 error on delete|Use ADMIN role for delete operations|

\---

## THE COMPLETE TEST RUN — COPY-PASTE ORDER

Follow this exact sequence for a complete end-to-end test:

```
STEP 1 — REGISTER \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\& LOGIN
  POST /api/auth/register
  Username: enmaptest | Email: test@enmap.local | Password: Test@1234 | Role: ADMIN
  → Then Sign in

STEP 2 — CREATE 3 VLANs
  VLAN 10 → "Users"
  VLAN 20 → "Servers"
  VLAN 30 → "Security"

STEP 3 — CREATE 3 SUBNETS
  10.20.10.0/24 → "Users LAN"
  10.20.20.0/24 → "Server LAN"
  10.20.30.0/24 → "Security LAN"

STEP 4 — CREATE 3 DEPARTMENTS
  "IT Operations"  → Subnet: 10.20.10.0/24  | VLAN: 10
  "Finance Systems"→ Subnet: 10.20.20.0/24  | VLAN: 20
  "Security Ops"   → Subnet: 10.20.30.0/24  | VLAN: 30

STEP 5 — CREATE 3 DEVICES
  "Core Switch 01" → SWITCH | Cisco | IT Operations | VLAN 10 | 10.20.10.0/24 | AUTO
  "Edge Router 01" → ROUTER | Juniper | Security Ops | VLAN 30 | 10.20.30.0/24 | MANUAL: 10.20.30.25
  "App Server 01"  → SERVER | Dell | Finance Systems | VLAN 20 | 10.20.20.0/24 | AUTO

STEP 6 — CREATE 3 INTERFACES
  GigabitEthernet0/1 → Core Switch 01 | IP: 10.20.10.1 | UP
  GigabitEthernet0/0 → Edge Router 01 | IP: 10.20.30.1 | UP
  eth0               → App Server 01  | IP: 10.20.20.2 | DOWN

STEP 7 — IP ALLOCATIONS
  Manual: 10.20.10.25 → Subnet 10.20.10.0/24 → Device: Core Switch 01
  Reserve: 10.20.20.50 → Subnet 10.20.20.0/24 → Notes: Reserved for DB migration
  Release: find any allocated IP → click Release

STEP 8 — CHECK DASHBOARD
  → Should show: 3 devices, 3 VLANs, 3 subnets, 3 departments
  → Subnet utilization table shows 3 rows

STEP 9 — CHECK ALERTS
  → Should show alerts for any auto-detected issues

STEP 10 — CHECK AUDIT LOGS
  → Should show entries for every action taken above

STEP 11 — SETTINGS
  → Shows your username "enmaptest" and role "ADMIN"

STEP 12 — SIGN OUT → try to open /dashboard directly → redirected to login ✅
```

\---

## NETWORKING CONCEPTS USED IN THIS PROJECT

|Concept|What ENMAP does with it|
|-|-|
|**IP Address**|Stored per device, per interface, per allocation record|
|**Subnet Mask**|Auto-calculated from CIDR; stored on subnet and interface|
|**CIDR Notation**|You enter `/24`, ENMAP stores `24` and calculates everything|
|**Gateway**|Auto-calculated as first host in subnet (e.g., 10.20.10.1)|
|**Broadcast**|Auto-calculated as last address (e.g., 10.20.10.255)|
|**VLAN**|Tagged on devices and subnets for traffic segmentation|
|**MAC Address**|Unique hardware identifier, stored per device|
|**VLSM**|Planner tool — efficient subnetting for different-sized departments|
|**Interface**|Physical/virtual port — like Cisco `show ip interface brief`|
|**DHCP-like**|AUTO allocation mode works like DHCP — picks next available IP|
|**IP Reservation**|Like DHCP reservation — holds an IP without assigning to a device|

\---

*ENMAP Project Usage Guide
ENMAP — Enterprise Network Mapper | Full-Stack Spring Boot + React*

