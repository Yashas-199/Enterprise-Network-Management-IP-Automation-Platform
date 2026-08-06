# Enterprise Network Management and Planning (ENMAP)
## Internship Project Report

---

### 7. Abstract

**Internship Company:** [Insert Company Name]
**Role:** [Insert Your Role, e.g., Network Engineering Intern / Full Stack Developer]
**Project Title:** Enterprise Network Management and Planning (ENMAP)
**Technologies Used:** Spring Boot, React, MySQL, Cisco Packet Tracer, REST APIs, Git, VS Code.

**Objectives:** 
The primary objective of this project was to design a scalable enterprise network infrastructure and develop a comprehensive web application for centralized network management. The project aims to bridge the gap between physical network configuration and digital administration.

**Outcome:** 
The project successfully delivered a two-part solution. First, a robust Cisco Packet Tracer simulation representing a physical enterprise network infrastructure, featuring VLAN segmentation, DHCP, Router-on-a-Stick inter-VLAN routing, and RIPv2 dynamic routing across multiple branch offices. Second, the ENMAP web application was developed to manage this infrastructure, featuring modules for VLANs, subnets, devices, IP allocations, alerts, and audit logs. 

**Learning:** 
Through this project, practical experience was gained in enterprise network design, deployment of routing and switching protocols, full-stack web development, REST API design, and relational database management.

---

### Table of Contents
*(Note: Please use Microsoft Word's auto-generate feature for the final Table of Contents)*

1. Introduction
2. Company Profile
3. Internship Project Details
4. Project Design and Implementation
5. Results and Learning Outcomes
6. Conclusion
7. References
8. List of Tables

---

### Chapter 1: Introduction

**1.1 Internship Overview**
This internship provided hands-on experience in enterprise networking and software development. The project, ENMAP (Enterprise Network Management and Planning), consists of two core components: a web application developed using Spring Boot, React, and MySQL, and a Cisco Packet Tracer simulation representing the physical enterprise network infrastructure. While the web application manages the network configurations and records, the Packet Tracer simulation demonstrates how the network physically operates and routes traffic.

**1.2 Importance of Enterprise Networking**
Enterprise networks are the backbone of modern business operations, enabling communication, data sharing, and resource management across various departments and geographical locations. A well-designed network ensures security, high availability, and scalability as an organization grows.

**1.3 Need for Network Management**
As networks expand, manual configuration and tracking of IP addresses, VLANs, and device statuses become inefficient and prone to errors. A centralized network management system is essential to provide visibility, automate allocations, and maintain an audit trail of network changes.

**1.4 Objectives of Internship**
- To design and simulate a realistic enterprise network.
- To understand and implement VLANs, Inter-VLAN routing, DHCP, and dynamic routing protocols.
- To develop a full-stack application that acts as a management platform for the network.

**1.5 Scope of Internship**
The scope covers network design and simulation using Cisco Packet Tracer and the development of a web-based dashboard for network administrators to track and manage network resources systematically.

---

### Chapter 2: Company Profile
*(Please insert company information here)*
- **Company Name:** [Company Name]
- **Industry:** [Industry]
- **Mission & Vision:** [Mission/Vision]
- **Services Offered:** [Services]

---

### Chapter 3: Internship Project Details

**3.1 Project Title**
Enterprise Network Management and Planning (ENMAP)

**3.2 Background**
ENMAP was developed to address the complexities of managing growing enterprise networks. Traditional methods using spreadsheets for IP address management (IPAM) and VLAN tracking are inadequate for dynamic environments. 

**3.3 Problem Statement**
Managing enterprise networks manually leads to IP conflicts, unoptimized subnets, and lack of visibility into device status and VLAN assignments. Furthermore, demonstrating complex network topologies requires a simulated environment to validate configurations safely.

**3.4 Objectives**
- Create a realistic network topology with a Head Office and remote branches.
- Implement security and traffic isolation using VLANs.
- Develop a secure web platform (JWT authenticated) to manage network entities.
- Ensure seamless data flow via REST APIs between the frontend dashboard and backend database.

**3.5 Scope**
The simulation covers the Head Office, Research branch, and Testing branch. The web application covers CRUD operations for Departments, VLANs, Subnets, Devices, and IP Allocations.

**3.6 Roles and Responsibilities**
- Designing the network topology in Cisco Packet Tracer.
- Configuring Switches, Routers, and End Devices.
- Designing the relational database schema in MySQL.
- Developing RESTful APIs using Spring Boot.
- Building a responsive User Interface using React.

**3.7 Technologies Used**
- **Spring Boot:** Backend framework for REST APIs.
- **React:** Frontend library for building the user interface.
- **MySQL:** Relational database for storing network data.
- **Cisco Packet Tracer:** Network simulation tool.
- **REST APIs:** For client-server communication.
- **Git & VS Code:** Version control and Integrated Development Environment.

---

### Chapter 4: Project Design and Implementation

This chapter details the core of the ENMAP project, dividing it into the Web Application architecture and the Network Simulation.

#### 4.1 System Architecture
The system follows a standard three-tier architecture:
1.  **Presentation Layer (Frontend):** Built with React, providing a dynamic dashboard for administrators.
2.  **Application Layer (Backend):** Built with Spring Boot, handling business logic, IP allocation algorithms, and secure authentication.
3.  **Data Layer (Database):** MySQL database ensuring data persistence and relational integrity.

#### 4.2 Frontend Design
The frontend uses React with a component-based architecture. It includes a navigation sidebar and dedicated modules for Dashboard Metrics, VLAN management, Subnet planning, and Device tracking. State management and API integration ensure the UI reflects real-time database changes.

#### 4.3 Backend Design
The backend is a Spring Boot application utilizing Spring Data JPA for ORM (Object-Relational Mapping). It exposes RESTful endpoints (`/api/auth`, `/api/vlans`, `/api/subnets`, etc.) and uses standard DTOs (Data Transfer Objects) for request and response payloads.

#### 4.4 Database Design
The MySQL database consists of several interconnected tables. Below is a breakdown of the primary tables and their relationships:

- **User:** Stores administrator credentials (ID, username, password, role).
- **Department:** Stores department details (ID, name).
- **Vlan:** Stores VLAN tags and names (ID, vlanId, name).
- **Subnet:** Stores network addresses and CIDR notations (ID, networkAddress, cidr, totalIps, usableIps).
- **Device:** Stores network devices (Switches, Routers, PCs). 
  - *Foreign Keys:* `department_id` references Department(ID), `vlan_id` references Vlan(ID).
- **InterfaceConfiguration:** Stores port configurations.
  - *Foreign Key:* `device_id` references Device(ID).
- **IpAllocation:** Tracks assigned IP addresses.
  - *Foreign Key:* `subnet_id` references Subnet(ID).
- **Alert & AuditLog:** For system monitoring and history tracking.

**Code Snippet (Entity Relationship in Spring Boot):**
```java
@Entity
public class Device {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    // Many devices belong to one Department
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id")
    private Department department;

    // Many devices can belong to one VLAN
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "vlan_id")
    private Vlan vlan;
}
```

#### 4.5 API Flow and Authentication
The API flow begins with the Login Module. The application uses **JWT (JSON Web Token)** for authentication.
1.  User submits credentials to `/api/auth/login`.
2.  Backend validates against the `User` table and generates a JWT.
3.  Frontend stores the JWT and includes it in the `Authorization: Bearer <token>` header for subsequent requests.
4.  Spring Security filters intercept requests, validate the JWT, and permit access to endpoints like `/api/devices`.

#### 4.6 Module Explanation
- **VLAN Module:** Allows creation and mapping of VLAN IDs (e.g., VLAN 10 for Finance).
- **Subnet Module:** Features a VLSM (Variable Length Subnet Mask) calculator to optimize IP address space allocation.
- **Device Module:** Tracks physical hardware and associates them with VLANs and Departments.

#### 4.7 Packet Tracer Simulation
The simulation is the major implementation of the physical network logic. 

**Head Office Topology:**
The Head Office contains four distinct departments: Finance, Networking, Quality, and Project. Each department has its own access switch connected to a central Core Switch (`ENMAP-CORE-SW`), which connects to the Core Router (`ENMAP-CORE-R`). 

**VLANs and Trunking:**
To improve security and reduce broadcast traffic, the departments are logically separated using VLANs on the same physical infrastructure:
- VLAN 10: Finance
- VLAN 20: Networking
- VLAN 30: Quality
- VLAN 40: Project

A trunk link, utilizing IEEE 802.1Q tagging, connects the Core Switch to the department switches, carrying traffic for multiple VLANs over a single physical cable. Verification was done using `show vlan brief` and `show interfaces trunk`.

**DHCP & Router-on-a-Stick:**
Instead of manual static IP configurations, DHCP is configured on the Core Router to automatically assign IP addresses to end devices. 
To enable Inter-VLAN routing, a **Router-on-a-Stick** architecture is implemented. Rather than using separate physical interfaces for every VLAN, router subinterfaces (e.g., `G0/0.10`, `G0/0.20`) are configured. Each subinterface acts as the default gateway (e.g., `192.168.10.1`) for its respective VLAN. When a Finance PC pings a Networking PC, the packet is routed through the Core Router, which performs Layer 3 routing between the VLANs.

**Routing and Branch Expansion:**
To demonstrate scalability, the enterprise was expanded with two remote branch offices: Research (`192.168.50.0/24`) and Testing (`192.168.60.0/24`). 
Instead of configuring static routes, **RIP Version 2 (Routing Information Protocol)**, a dynamic routing protocol, was implemented. This allows the routers to automatically exchange routing information. The routing table (`show ip route`) confirms routes learned via RIP, marked with an 'R'. 
When a PC in Research pings a PC in Testing, ARP resolves the MAC addresses, and the routers forward the traffic seamlessly across the enterprise backbone.

#### 4.8 Working Flow & Testing
The physical network validates the logical configurations managed by the web app. API endpoints were tested using Postman, ensuring JSON payloads correctly interacted with the MySQL database. Network connectivity was tested using ICMP `ping` requests between cross-VLAN PCs and remote branch PCs in Packet Tracer.

---

### Chapter 5: Results and Learning Outcomes

#### 5.1 Results
- **Simulation Results:** Successful Inter-VLAN routing and dynamic branch routing. Ping tests from Research to Testing branches were successful after initial ARP resolution.
- **Database Output:** Tables successfully stored normalized data with enforced referential integrity.
- **Frontend Screens:** The dashboard displayed real-time network metrics and allowed seamless CRUD operations.
*(Note: Insert screenshots of Packet Tracer topology, Web App Dashboard, and Database Tables here)*

#### 5.2 Challenges and Solutions
During implementation, a significant DHCP issue occurred where devices received APIPA addresses (169.254.x.x) instead of proper IPs. 
**Solution:** Upon troubleshooting, it was identified that both the router and a Layer 3 switch were conflicting with gateway addresses. The network was redesigned using a strict Router-on-a-Stick architecture where the router exclusively handled DHCP and Inter-VLAN routing, successfully resolving the DHCP starvation/conflict issue.

#### 5.3 Skills Learned
- **Networking:** VLAN segmentation, 802.1Q Trunking, Router-on-a-Stick, DHCP pools, RIPv2 Dynamic Routing, ARP process.
- **Spring Boot:** Building robust RESTful architectures and handling exceptions globally.
- **React:** State management, component lifecycle, and integrating APIs.
- **MySQL:** Designing normalized relational databases and utilizing foreign key constraints.

---

### Chapter 6: Conclusion

**6.1 Project Summary**
The ENMAP project successfully demonstrates a realistic enterprise network infrastructure paired with a modern management platform. The Head Office is segmented using VLANs, DHCP automates IP allocation, Router-on-a-Stick enables inter-VLAN communication, and RIPv2 provides dynamic routing between branch offices. The ENMAP web application complements this by centrally managing network metadata.

**6.2 Achievements**
- Bridged physical network configuration with software management.
- Successfully implemented a multi-branch routing topology.
- Developed a fully functional, secured full-stack application.

**6.3 Limitations**
- The Packet Tracer simulation is disconnected from the web app in real-time (the web app manages the data, but does not push live configs via SSH/Netconf to the simulation).
- RIPv2 was used, whereas enterprise networks often use OSPF or EIGRP.

**6.4 Future Scope**
- Implement an automation script (using Python/Netmiko) to push configurations from the web app directly to live network devices.
- Upgrade the routing protocol in the simulation to OSPF for faster convergence.
- Add real-time network monitoring using SNMP.

---

### References

[1] Cisco Networking Academy - Routing and Switching Guidelines.
[2] Spring Boot Documentation - spring.io/projects/spring-boot
[3] React Documentation - react.dev
[4] MySQL Documentation - dev.mysql.com/doc/
[5] Packet Tracer Documentation - netacad.com

---

### List of Tables

*(Note: Use Word's auto-generate feature for the List of Tables)*
- Table 2.1 Company Information
- Table 3.1 Software Used
- Table 3.2 Hardware Used
- Table 4.1 Database Tables
- Table 5.1 Testing Results
