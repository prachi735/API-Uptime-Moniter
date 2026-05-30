# UI/UX Specification: InsurAI

This UI/UX specification moves away from the "cockpit for a Boeing 747" and focuses on a lean, high-utility **Audit Log** design. The goal is to provide a "non-intrusive" observer interface that prioritizes **financial recovery** and **technical evidence**.

---

## 1. Visual Identity & Design Principles
* **Theme:** "Technical Trust." High-contrast dark mode (preferred by developers) with clean, monospace typography for logs and headers.
* **The "Audit" Feel:** The interface should look like a ledger or a security log rather than a consumer app.
* **Tech Stack:** A snappy, responsive frontend using **Next.js and Tailwind CSS** to ensure real-time monitoring updates feel instantaneous.

---

## 2. Core Dashboard: The "Audit Log" View
Instead of just a green/red status light, the main view provides an overview of reliability and "money at risk".

| Element | UX Function | Technical Requirement |
| --- | --- | --- |
| **SLA Health Bar** | Visualizes current uptime % against the provider's legal SLA (e.g., 99.9%). | Color shifts to yellow/red as the "breach zone" approaches. |
| **p99 Latency Sparkline** | Shows performance trends; identifies "slow-down" outages. | Tracks response times over 24h/7d windows. |
| **"Evidence Cabinet" Counter** | Displays the number of captured incidents with full technical proof. | Summarizes logs containing Trace IDs and JSON bodies. |
| **Global Status Map** | Small heatmap showing status across us-east-1, eu-central-1, and ap-southeast-1. | Differentiates between local network issues and global provider outages. |

---

## 3. The "Evidence Cabinet" (Detail Page)
When a user clicks a specific API (e.g., "OpenAI Production"), they enter the deep-audit view.

### **A. Incident Timeline**
* A chronological list of every failed request.
* **Expansion Panel:** Clicking an incident reveals the "Raw JSON Payload" (request/response) and full **Response Headers**.
* **Trace ID Highlighting:** Automatically bolds headers like `x-request-id` or `openai-organization`, as these are critical for refund verification.

### **B. The Deep Assertion Log**
* Displays *why* a failure was triggered: "Status 200 OK, but JSON missing `choices` array" or "Response took 45s (Target < 30s)".

---

## 4. Refund Center: The "Killer Feature"
This section handles the financial recovery aspect of the "Insurance" model.

* **Breach Summary Table:** Lists months where the provider's uptime dropped below the SLA.
* **"Generate Proof of Failure" Button:** A prominent action that triggers the **PDF Generator**.
* **The Report Preview:** A modal showing the generated PDF containing:
  * Precise timestamps and duration of outages.
  * Raw JSON error bodies as "Technical Evidence".
  * Verification that the failure was detected across all 3 global regions.

---

## 5. Reliability & Failover Settings
Where users configure their "Active Defense".

* **Failover Webhook Config:** Fields to input a Webhook URL and a "Backup API Key".
* **Logic Toggle:** "If GPT-4o fails Deep Assertion, immediately notify [Webhook] to switch to Claude 3.5 Sonnet".
* **Auth Monitor:** A notification center alerting the user if API keys are nearing expiration or throwing 401 errors.

---

## 6. Public Transparency
* **Public Status Page:** A minimalist, branded URL (e.g., `status.your-app.com`) that users can share with *their* customers to prove their reliability despite third-party failures.

> **Expert Tip:** To win the AI niche, ensure the UI explicitly supports **Long-Running Generations**. Add a "Loading" or "Stream" state to the latency tracker to show users that your monitor understands AI doesn't always respond in 2 seconds.
