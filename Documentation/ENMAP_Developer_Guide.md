# ENMAP Developer Guide
## Codebase Deep-Dive and Architecture Walkthrough

This document provides a comprehensive technical overview of the **Enterprise Network Management and Planning (ENMAP)** project. It is intended for developers to understand the inner workings of the frontend, backend, database layer, authentication mechanism, and API communications.

---

### 1. Overall System Architecture

ENMAP is a full-stack web application built on a standard three-tier architecture:
- **Presentation Layer (Frontend):** A Single Page Application (SPA) built with React, TypeScript, and Vite.
- **Application Layer (Backend):** A RESTful API server built with Java and Spring Boot.
- **Data Layer (Database):** A MySQL relational database accessed via Spring Data JPA (Hibernate).

---

### 2. Database & Hibernate ORM

The backend uses **Hibernate** as the JPA provider to map Java objects directly to MySQL tables. This eliminates the need for manual SQL queries for standard CRUD operations and handles relationships (Primary/Foreign keys) automatically.

#### Key Entities and Relationships
- **User:** Stores admin credentials.
- **Department:** Defines business units (Finance, Networking, etc.).
- **Vlan:** Defines network segments.
- **Device:** Represents physical hardware (Routers, Switches, PCs).
  - *Relationships:* A Device has a `@ManyToOne` relationship with both `Department` and `Vlan`.
- **Subnet:** Defines network blocks.
- **IpAllocation:** Represents a specific IP address given to a device.
  - *Relationship:* `@ManyToOne` with `Subnet`.

#### Code Snippet: Hibernate Entity Mapping
Here is how Hibernate maps the `Device` table and establishes Foreign Keys to `Department` and `Vlan`:

```java
package com.enmap.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "devices")
@Data // Lombok generates Getters/Setters automatically
public class Device {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String hostname;

    @Column(nullable = false, unique = true)
    private String macAddress;

    // Establishing the Foreign Key to the Department table
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id")
    private Department department;

    // Establishing the Foreign Key to the VLAN table
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "vlan_id")
    private Vlan vlan;
}
```

---

### 3. Backend Architecture (Spring Boot)

The backend follows the standard Spring Boot layered architecture pattern to separate concerns:
1.  **Controllers (`com.enmap.controller`):** Exposes HTTP REST endpoints, receives JSON payloads, and validates requests.
2.  **Services (`com.enmap.service`):** Contains the core business logic. E.g., IP allocation logic, subnet VLSM calculation.
3.  **Repositories (`com.enmap.repository`):** Extends `JpaRepository` to provide built-in database methods (e.g., `save()`, `findAll()`, `findById()`).

#### Code Snippet: API Controller Flow
Here is how the `DeviceController` is structured:

```java
@RestController
@RequestMapping("/api/devices")
@RequiredArgsConstructor
public class DeviceController {
    
    // Dependency Injection of the Service layer
    private final DeviceService deviceService;

    // GET Request to fetch all devices
    @GetMapping
    public ResponseEntity<List<Device>> getAll() { 
        return ResponseEntity.ok(deviceService.getAllDevices()); 
    }

    // POST Request to create a new device
    @PostMapping
    public ResponseEntity<Device> create(@RequestBody @Valid DeviceRequest request) { 
        return ResponseEntity.status(HttpStatus.CREATED).body(deviceService.createDevice(request)); 
    }
}
```

---

### 4. Security & JWT Authentication

Security is implemented using **Spring Security** combined with **JSON Web Tokens (JWT)**. The system is stateless; no session is stored on the server.

#### How it works:
1.  **Login:** The user sends a POST request to `/api/auth/login` with their username and password.
2.  **Token Generation:** If valid, `JwtUtil.java` uses a secret key (`jwt.secret`) and HMAC-SHA algorithm to generate a signed JWT containing the username and roles.
3.  **Token Storage:** The frontend receives the JWT and stores it in `localStorage` as `enmap-auth`.
4.  **Token Validation:** For all subsequent requests, the frontend sends the token in the `Authorization: Bearer <token>` header. The backend `JwtAuthFilter.java` intercepts every request, validates the signature and expiration, and sets the Security Context.

#### Code Snippet: Token Generation (`JwtUtil.java`)
```java
public String generateToken(String username, String role) {
    SecretKey key = Keys.hmacShaKeyFor(jwtSecret.getBytes());
    return Jwts.builder()
        .subject(username)
        .claim("role", role)
        .issuedAt(Date.from(Instant.now()))
        .expiration(Date.from(Instant.now().plusMillis(jwtExpirationMs)))
        .signWith(key)
        .compact();
}
```

---

### 5. Frontend Architecture (React)

The frontend uses React and TypeScript. State management is handled primarily via React hooks, and HTTP requests are abstracted using **Axios**.

#### API Integration (`src/lib/api.ts`)
To prevent repetitive code, the frontend defines an Axios instance with an **interceptor**. This interceptor automatically attaches the JWT to every outgoing request. If a `401 Unauthorized` is returned by the server, it automatically logs the user out.

#### Code Snippet: Axios Interceptor
```typescript
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Intercept outgoing requests to attach the JWT Token
api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('enmap-auth');
  if (raw) {
    try {
      const auth = JSON.parse(raw);
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${auth.token}`;
    } catch {
      localStorage.removeItem('enmap-auth');
    }
  }
  return config;
});
```

All API calls are neatly organized into exported objects. For example:
```typescript
export const deviceApi = {
  list: () => api.get('/devices').then(res => res.data),
  create: (payload) => api.post('/devices', payload).then(res => res.data),
};
```

---

### 6. Complete End-to-End Working Flow

Let's trace what happens when an administrator clicks "Add Device" on the React Dashboard:

1.  **User Interaction (Frontend):** The user fills out the Add Device form and clicks Submit.
2.  **API Call (Frontend):** The React component calls `deviceApi.create(payload)`. The Axios interceptor grabs the JWT from LocalStorage and attaches it to the headers.
3.  **Security Filter (Backend):** The request reaches the Spring Boot server. `JwtAuthFilter` reads the `Bearer` token, verifies it using `JwtUtil`, and grants access.
4.  **Controller (Backend):** `DeviceController.create()` receives the JSON payload, validates the `@Valid` annotations, and passes it to `DeviceService`.
5.  **Service (Backend):** `DeviceService` applies business rules (e.g., checks if the MAC address already exists). It fetches the referenced `Department` and `Vlan` from the database.
6.  **Repository/Hibernate (Backend):** `DeviceService` creates a new `Device` entity object and calls `deviceRepository.save()`. Hibernate translates this into an SQL `INSERT INTO devices...` query.
7.  **Response:** The newly created Device object (with its generated database ID) is converted back to JSON and returned with an `HTTP 201 Created` status to the frontend.
8.  **UI Update:** The React application receives the new device, updates its local state, and the new device appears in the UI table instantly.

---

### 7. API Summary

ENMAP exposes comprehensive REST APIs across multiple controllers:

- **AuthController:** `/api/auth/login`, `/api/auth/register`
- **DeviceController:** `/api/devices` (GET, POST, PUT status, DELETE, SEARCH)
- **SubnetController:** `/api/subnets` (VLSM planning, IP lists, Subnet CRUD)
- **IpAllocationController:** `/api/ip-allocations` (Auto-allocate, manual reserve, release)
- **VlanController:** `/api/vlans` (CRUD for VLANs)
- **DepartmentController:** `/api/departments` (CRUD and IP summaries)
- **AlertController / AuditLogController:** For system monitoring and tracking changes.
