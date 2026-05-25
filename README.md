# TaskFlow To-Do List Web Application (Weeks 4-6 Security Hardening)

**Submission Date:** 25 May, 2026  
**Project Scope:** Advanced Threat Detection, Web Security Enhancements, Ethical Hacking Remediation, and Secure Deployment.

---

## 🛠️ Week 4: Advanced Threat Detection & Web Security

### 1. Intrusion Detection & Monitoring
* [cite_start]**Implementation:** Configured Fail2Ban tracking rules to actively monitor auth logs on exposed ports[cite: 8].
* [cite_start]**Alert Triggers:** Set to automatically flag and temporarily block/ban client IP addresses exhibiting brute-force indicators (e.g., more than 5 failed authentication cycles within a 5-minute window)[cite: 9].

### 2. API Security Hardening
* [cite_start]**Rate Limiting:** Integrated `express-rate-limit` on the `/tasks` endpoint array[cite: 11]. [cite_start]It caps connection attempts to a maximum of 100 requests per 15 minutes per unique IP to mitigate Denial of Service (DoS) and bot spamming[cite: 11].
* [cite_start]**CORS Restrictions:** Restructured Cross-Origin Resource Sharing rules to explicitly restrict access to authorized user interface origins (`http://localhost:3000` and `http://localhost:5173`), preventing unauthorized domains from calling backend endpoints[cite: 12].

### 3. Security Headers & CSP Implementation
* [cite_start]**Content Security Policy (CSP):** Implemented via `Helmet.js` to inject strict operational rules inside response headers[cite: 15]. [cite_start]Scripts are tightly locked down to `'self'` execution parameters to obstruct Cross-Site Scripting (XSS) or foreign injection variations[cite: 15].
* [cite_start]**HTTP Strict Transport Security (HSTS):** Enforced a mandatory 1-year browser cache instruction (`maxAge: 31536000`) ensuring all data transmissions travel strictly over an encrypted HTTPS framework[cite: 16].

---

## 🛡️ Week 5: Ethical Hacking & Exploiting Vulnerabilities

### 1. Reconnaissance & Penetration Testing
* [cite_start]**Methodology:** Performed automated targeted discovery routines via Kali Linux toolsets to test backend validation rules and route vulnerabilities[cite: 24, 25].

### 2. Injection Flaw Assessment & Protection
* [cite_start]**Vulnerability Analysis:** Simulated injection attacks on API parameters using `SQLMap` to detect logical bypasses[cite: 27].
* [cite_start]**Remediation:** While the backend uses a NoSQL document datastore (MongoDB via Mongoose), user query parameters are isolated using Mongoose Object models[cite: 28]. [cite_start]The Mongoose query engine parameterizes and sanitizes object mappings automatically, mitigating structural injection risks[cite: 28].

### 3. Cross-Site Request Forgery (CSRF) Protection
* [cite_start]**Vulnerability Analysis:** Evaluated state-altering paths (`POST`, `PUT`, `DELETE`) within Burp Suite proxy intercept logs, verifying potential exposure to unauthorized third-party origin execution states[cite: 31].
* [cite_start]**Remediation:** Integrated standard `csurf` middleware to bind state execution pathways to double-validation anti-forgery tokens attached securely to client cookie sessions[cite: 30].

---

## 🚀 Week 6: Advanced Security Audits & Final Deployment

### 1. Security Audits & Compliance
* [cite_start]**OWASP Top 10 Evaluation:** Validated code patterns against industry standard criteria[cite: 45]. [cite_start]Closed vulnerabilities related to **A03:2021-Injection** (mitigated via Mongoose Layer processing) and **A05:2021-Security Misconfiguration** (resolved via automated custom Helmet header maps)[cite: 45].
* [cite_start]**Scan Implementations:** Monitored endpoint security behaviors using platform vulnerability scanners (OWASP ZAP and Nikto) to eliminate exposed tech-stack header footprints (`X-Powered-By`)[cite: 42, 43].

### 2. Secure Deployment Practices
* [cite_start]**Docker Containerization:** Application packaged using minimized, officially verified `node:18-alpine` base layers to drastically reduce the vulnerable footprint surface area[cite: 48].
* [cite_start]**Principle of Least Privilege:** Integrated `USER node` parameters inside the active application image build configuration loop, dropping administrative root privileges inside active runtime containers[cite: 48].

---

## 📁 Project Directory Layout
```text
.
├── backend/
│   ├── src/
│   │   └── server.ts     # Secured Express API Backend Engine
│   ├── package.json      # Hardened Dependency Management File
│   └── Dockerfile        # Secure Alpine Container Configuration
├── frontend/             # User Interface Files
└── README.md             # Core Documentation Deliverable