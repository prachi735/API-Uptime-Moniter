# InsurAI - API Uptime & Insurance Platform

This high-level design document outlines the architecture for an API "Uptime" Insurance platform, specifically optimized for AI API reliability and the automated generation of Proof of Failure reports.

## 1. System Architecture: The "Non-Intrusive" Observer
The system is designed to be a "zero-trust" auditor, meaning it monitors API health from the outside without requiring users to route production traffic through a proxy.

- **The "Brain" (Central Backend)**
  - **Technology**: Built with Node.js or Go to efficiently manage high-frequency concurrent requests.
  - **Role**: Manages user configurations, triggers the scheduler, processes worker results, and handles the reporting logic.

- **Distributed "Workers" (The Global Pinger)**
  - **Technology**: Serverless functions (AWS Lambda or Google Cloud Functions).
  - **Geography**: Deployed across at least three global regions (e.g., `us-east-1`, `eu-central-1`, and `ap-southeast-1`) to ensure localized network issues do not cause "false positives".
  - **Role**: Executes the actual API calls, performs deep assertions, and captures full response payloads.

- **The "Evidence Cabinet" (Data Layer)**
  - **Technology**: PostgreSQL (Supabase).
  - **Role**: Stores not just status codes, but full JSON response headers, trace IDs, and error bodies as immutable evidence for SLA claims.

## 2. The Monitoring & Audit Lifecycle
The core workflow transitions from real-time monitoring to asynchronous financial recovery.

- **Step A: High-Frequency Monitoring**
  - **Scheduler**: A CRON job triggers workers at defined intervals (1 to 15 minutes).
  - **Deep Assertions**: The workers verify that the API response contains valid AI-specific keys (e.g., `choices`, `content`, or `usage`) rather than just a `200 OK`.
  - **Latency Tracking**: The system records p99 response time percentiles to detect when an API is performing too slowly to be usable.

- **Step B: Incident Detection & Logging**
  - **Failure Trigger**: If an assertion fails (e.g., an empty string or a "Safety Filter" block is returned), the system sets an incident flag in the database.
  - **Global Verification**: The Brain cross-references results from multiple regions to confirm a provider-wide outage.
  - **Evidence Capture**: The system logs the exact Trace IDs and Request IDs from the provider's headers, which are critical for support teams to verify logs.

## 3. The Proof of Failure Engine (PDF Generator)
This is the "killer feature" that transforms technical logs into a professional financial recovery document.

- **SLA Cross-Referencing**: The system optionally checks the provider’s official status page (e.g., OpenAI’s status API) to confirm if they acknowledged an incident during the user's downtime.
- **Automated Generation**: Using libraries like PDFKit or Puppeteer, the system injects the collected data into a clean "Audit Report" template.
- **Report Contents**:
  - **Precise Timestamps**: Start and end times of the detected outage.
  - **Technical Evidence**: Raw JSON error bodies and status codes (e.g., `503 Service Unavailable`).
  - **Geographic Proof**: Documentation that the failure was detected globally, ruling out user-side network issues.
  - **Delivery**: Users can download the PDF from their dashboard or receive it via email automatically once the outage concludes.

## 4. User Interface & Alerting Layer
- **Dashboard**: A responsive Next.js and Tailwind CSS (or Vanilla CSS) interface showing an "Audit Log" view rather than just a status light.
- **Public Status Page**: A shareable URL for users to display system transparency to their own customers.
- **Multi-Channel Alerts**: Immediate notifications via Resend (Email), Twilio (SMS), or Slack/Discord webhooks.

> **Strategic Value**: This design positions the product as an SLA Automation tool that capitalizes on the 2026 trend of ensuring businesses "don't leave money on the table" due to provider instability.
