# Report Template Design Document: Proof of Failure

This design document serves as the template for the **"Proof of Failure" PDF Generator**, the core auditing feature of your API "Uptime" Insurance Micro SaaS. The report is designed to be a professional, data-dense document that technical support teams at providers like OpenAI or Anthropic can use to verify SLA breaches.

---

## 1. Visual Identity & Layout
* **Theme:** "Technical Audit".
* **Typography:** Monospace (e.g., Courier or JetBrains Mono) for all technical data, logs, and IDs to ensure readability and a "system-generated" feel.
* **Format:** Standard A4 PDF, generated asynchronously using libraries like **PDFKit or Puppeteer**.
* **Branding:** Minimalist header with your platform logo, a unique **Report Hash** for authenticity, and the label: `OFFICIAL SLA INCIDENT AUDIT REPORT`.

---

## 2. Header & Metadata Section
This section provides high-level context for the provider’s support team.

* **Provider Name:** (e.g., OpenAI, Anthropic, Stripe).
* **Monitored Endpoint:** The specific URL that experienced the failure.
* **Total Incident Duration:** Calculated downtime in minutes/seconds.
* **Overall Availability (MTD):** The calculated uptime percentage for the current month against the provider's legal SLA (e.g., 99.9%).

---

## 3. Incident Summary
A clear table summarizing the "Proof of Failure" event.

* **Status Code:** The specific HTTP error received (e.g., `503 Service Unavailable` or `429 Too Many Requests`).
* **Failure Type:** Categorized as a "Hard Outage" (API unreachable) or a "Deep Assertion Failure" (200 OK but malformed/empty JSON).
* **Start/End Timestamps:** Precise ISO 8601 timestamps of the detected outage.

---

## 4. Technical Evidence (The "Evidence Cabinet")
This is the most critical section for securing refunds. It pulls raw data directly from your PostgreSQL logs.

* **Request/Trace IDs:** Bounded list of unique identifiers (e.g., `x-request-id`, `openai-organization`, or `cf-ray` IDs) required for providers to find the log in their systems.
* **Raw Response Payload:** The exact JSON error body returned by the API.
* **Assertion Failure Log:** A descriptive line explaining why the "Insurance" was triggered (e.g., *"Expected key 'choices' missing from JSON response"*).

---

## 5. Global Verification Proof
Documentation to prove the failure was not localized to the user's network.

* **Multi-Region Confirmation:** A list of at least three global regions (e.g., `us-east-1`, `eu-central-1`, `ap-southeast-1`) that simultaneously detected the failure.
* **Official Status Cross-Reference:** (Optional) A snippet confirming the incident was also acknowledged on the provider’s official status page during the same window.

---

## 6. Footer & Claim Instructions
* **System Integrity Statement:** A brief note explaining your "Non-Intrusive Observer" methodology to ensure the provider knows the data is unbiased.
* **Automated Claim Text:** A pre-written template the user can copy/paste into their support ticket, referencing the attached PDF report.

---

**Implementation Note:** To win the AI niche specifically, ensure this report includes the **Prompt-Response Simulation** results, showing that the API failed to return a mathematically correct answer to a test prompt (e.g., "2+2") despite returning a 200 OK status.
