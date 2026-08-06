<div align="center">
  <h1>🌐 ENMAP </h1>
  <p>A comprehensive, full-stack network management and IPAM (IP Address Management) solution designed to streamline the administration of enterprise networks.</p>
</div>

<br />

## 
**ENMAP** is a robust centralized platform that empowers network administrators to effortlessly manage Subnets, VLANs, IP Allocations, and Network Devices. Built with a modern tech stack, it provides real-time alerts, comprehensive audit logging, and a beautiful dashboard to maintain complete visibility over your organization's network topology and IP utilization.

---

##  Features & Use Cases

- **IP Address Management (IPAM):** Efficiently allocate, track, and manage IP addresses across different departments and subnets to eliminate IP conflicts.
- **Subnet & VLAN Management:** Seamlessly create and monitor subnets and VLAN configurations to maintain network segmentation, performance, and security.
- **Device & Interface Tracking:** Keep an accurate inventory of all network devices (routers, switches, endpoints) and their specific interface configurations.
- **Secure Authentication & RBAC:** Robust role-based access control using Spring Security and JWT to ensure only authorized personnel can make changes.
- **Alerts & Monitoring:** Stay informed with automated system alerts for network capacity thresholds, anomalies, or IP exhaustion.
- **Audit Logging:** Maintain compliance and facilitate troubleshooting by tracking all administrative actions and system modifications.

---

##  Scope

The scope of ENMAP encompasses the complete lifecycle of network asset and IP management:
- Providing centralized, real-time visibility into network infrastructure.
- Replacing error-prone manual tracking (e.g., spreadsheets) with an automated, database-driven approach.
- Improving network planning and capacity forecasting through detailed reporting and intuitive dashboard analytics.
- Delivering an integration-ready REST API architecture for future extensibility and third-party integrations.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19 (TypeScript)
- **Build Tool:** Vite
- **Styling & UI:** Tailwind CSS, Framer Motion, Lucide React
- **Routing:** React Router DOM

### Backend
- **Framework:** Java 25 & Spring Boot 3.5
- **Security:** Spring Security & JWT (JSON Web Tokens)
- **Data Access:** Spring Data JPA / Hibernate

### Database & Tools
- **Database:** MySQL
- **Build & Dependency Management:** Maven / npm
- **Network Simulation:** Cisco Packet Tracer (Referenced in `packet-tracer/` directory)

---

## ⚙️ How to Use (Local Setup)

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites
- [Java Development Kit (JDK) 25+](https://jdk.java.net/)
- [Node.js & npm](https://nodejs.org/)
- [MySQL Server](https://dev.mysql.com/downloads/mysql/)

### 1. Database Configuration
1. Open your MySQL client and create a new database:
   ```sql
   CREATE DATABASE enmap;
   ```
2. Navigate to `enmap-backend/src/main/resources/application.properties` (or `.yml`).
3. Update the database URL, username, and password to match your local MySQL configuration.

### 2. Backend Setup
Open a terminal and navigate to the backend directory:
```bash
cd enmap-backend
# Clean and build the project
mvn clean install
# Run the Spring Boot application
mvn spring-boot:run
```
The backend API will start running on `http://localhost:8080`.

### 3. Frontend Setup
Open a new terminal and navigate to the frontend directory:
```bash
cd enmap-frontend
# Install the required dependencies
npm install
# Start the Vite development server
npm run dev
```
The frontend application will be available at `http://localhost:5173`.

---
