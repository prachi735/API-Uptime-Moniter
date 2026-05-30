# Evidence Cabinet: PostgreSQL (Supabase) Database Schema

To build a robust **"Evidence Cabinet"** for an API "Uptime" Insurance Micro SaaS, the data schema must prioritize the storage of immutable technical data required for SLA claims. The following schema is designed for **PostgreSQL (Supabase)** and focuses on capturing the full context of every failure.

### Core Table: `incident_logs`
This table serves as the primary "ledger" for all detected outages and assertion failures.

| Field Name | Data Type | Description |
| --- | --- | --- |
| `id` | `uuid` | Primary key for the incident. |
| `monitor_id` | `uuid` | Foreign key to the user's specific API monitor. |
| `status_code` | `integer` | The HTTP status code returned (e.g., 503, 429). |
| `failure_type` | `varchar` | Categorized as "Hard Outage" or "Deep Assertion Failure". |
| `start_time` | `timestamp` | Precise ISO 8601 timestamp when the failure began. |
| `end_time` | `timestamp` | Timestamp when the service was restored. |
| `total_duration` | `integer` | Total calculated downtime in seconds. |
| `is_verified` | `boolean` | True if confirmed by multiple global regions. |

### Metadata Table: `evidence_cabinet`
This table stores the heavy technical payloads required by providers like OpenAI or Anthropic to verify logs for refunds.

| Field Name | Data Type | Description |
| --- | --- | --- |
| `id` | `uuid` | Primary key linked to `incident_logs`. |
| `trace_id` | `varchar` | Unique provider IDs like `x-request-id` or `cf-ray`. |
| `request_headers` | `jsonb` | Full JSON of the request sent to the API. |
| `response_headers` | `jsonb` | Full JSON of the headers returned by the provider. |
| `error_payload` | `jsonb` | Raw JSON body of the error or malformed response. |
| `worker_region` | `varchar` | Geographic region that detected the failure (e.g., `us-east-1`). |
| `assertion_log` | `text` | Description of why the insurance triggered (e.g., "Missing key"). |

### Specialized Table: `ai_simulation_results`
For the AI niche, this table stores the results of mathematically verified "test prompts" to prove silent failures.

| Field Name | Data Type | Description |
| --- | --- | --- |
| `id` | `uuid` | Primary key. |
| `test_prompt` | `text` | The prompt used for verification (e.g., "What is 2+2?"). |
| `expected_ans` | `text` | The mathematically correct answer expected. |
| `actual_ans` | `text` | The response returned by the AI, even if status was 200 OK. |
| `token_usage` | `integer` | Total tokens consumed during the failed simulation. |

### Strategic Implementation Details
* **Immutable Logs**: Use database triggers to ensure that once an incident is closed and the **Proof of Failure PDF** is generated, the technical evidence cannot be altered.
* **JSONB Optimization**: Storing headers and bodies in `jsonb` format allows for efficient searching of specific **Trace IDs** without a rigid schema for different providers.
* **Global Context**: Ensure the `worker_region` field is populated from at least three different geographic workers to rule out local network issues in the final audit report.
