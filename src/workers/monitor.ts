import { v4 as uuidv4 } from 'uuid';

/**
 * InsurAI Worker: Deep Assertion Pinger
 * Designed to run in serverless environments (AWS Lambda / Vercel Edge).
 */

/**
 * Validates a Bearer token against an expected secret.
 * (Pattern from SaaS MVP / Observability & Monitoring Bundles)
 */
export function validateBearerToken(authHeader: string | null | undefined, expectedToken: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.substring(7); // Remove 'Bearer '
  return token === expectedToken;
}

// Configuration for an API Monitor Task
export interface MonitorTask {
  monitorId: string;
  endpoint: string;
  method: 'GET' | 'POST';
  headers: Record<string, string>;
  payload?: any;
  assertions: {
    maxLatencyMs: number;
    expectedStatus: number;
    requiredJsonPath?: string[]; // e.g., ['choices', 0, 'message']
    mathSimulation?: {
      expectedOutput: string;
    }
  };
  region: string;
}

// The resulting evidence captured if the API breaches the SLA
export interface CapturedEvidence {
  incidentId: string;
  monitorId: string;
  failureType: 'Hard Outage' | 'Deep Assertion Failure';
  statusCode: number;
  latencyMs: number;
  traceId: string;
  requestHeaders: any;
  responseHeaders: any;
  errorPayload: any;
  assertionLog: string;
  region: string;
  timestamp: string;
  aiSimulation?: {
    testPrompt: string;
    expectedAns: string;
    actualAns: string;
  };
}

/**
 * Extracts standard Trace IDs from provider headers.
 */
function extractTraceId(headers: Headers): string {
  return headers.get('x-request-id') || 
         headers.get('openai-organization') || 
         headers.get('cf-ray') || 
         headers.get('x-amzn-trace-id') || 
         'UNKNOWN_TRACE_ID';
}

/**
 * Checks if a nested JSON path exists in the response payload.
 */
function validateJsonPath(obj: any, path: string[]): boolean {
  let current = obj;
  for (const key of path) {
    if (current === undefined || current === null || !(key in current)) {
      return false;
    }
    current = current[key];
  }
  return true;
}

/**
 * Executes the API Call, measures latency, and performs Deep Assertions.
 */
export async function executePing(task: MonitorTask): Promise<{ success: boolean; evidence?: CapturedEvidence }> {
  const startTime = Date.now();
  let response;
  let responseText = '';
  let jsonPayload = null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), task.assertions.maxLatencyMs + 5000);

  try {
    response = await fetch(task.endpoint, {
      method: task.method,
      headers: task.headers,
      body: task.payload ? JSON.stringify(task.payload) : undefined,
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    const latencyMs = Date.now() - startTime;
    responseText = await response.text();
    
    const responseHeadersRaw: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeadersRaw[key] = value;
    });

    const traceId = extractTraceId(response.headers);
    
    // 1. Check Hard Outage (Status Code)
    if (response.status !== task.assertions.expectedStatus) {
      return {
        success: false,
        evidence: buildEvidence(task, 'Hard Outage', response.status, latencyMs, traceId, responseHeadersRaw, responseText, `Status code ${response.status} did not match expected ${task.assertions.expectedStatus}`)
      };
    }

    // 2. Check Latency Breach
    if (latencyMs > task.assertions.maxLatencyMs) {
      return {
        success: false,
        evidence: buildEvidence(task, 'Deep Assertion Failure', response.status, latencyMs, traceId, responseHeadersRaw, responseText, `Latency of ${latencyMs}ms exceeded target SLA of ${task.assertions.maxLatencyMs}ms`)
      };
    }

    // Attempt to parse JSON for Deep Assertions
    try {
      jsonPayload = JSON.parse(responseText);
    } catch (e) {
      return {
        success: false,
        evidence: buildEvidence(task, 'Deep Assertion Failure', response.status, latencyMs, traceId, responseHeadersRaw, responseText, `Failed to parse response as valid JSON.`)
      };
    }

    // 3. Deep Assertion: Required JSON Paths (e.g., did we get a 'choices' array?)
    if (task.assertions.requiredJsonPath) {
      const pathValid = validateJsonPath(jsonPayload, task.assertions.requiredJsonPath);
      if (!pathValid) {
        return {
          success: false,
          evidence: buildEvidence(task, 'Deep Assertion Failure', response.status, latencyMs, traceId, responseHeadersRaw, jsonPayload, `Expected JSON path '${task.assertions.requiredJsonPath.join('.')}' was missing.`)
        };
      }
    }

    // 4. AI Prompt-Response Simulation (e.g., verifying 2+2=4 to detect silent model degradation)
    if (task.assertions.mathSimulation && task.payload?.messages) {
      // Assuming a standard OpenAI/Anthropic structure for this demo
      const actualOutput = jsonPayload?.choices?.[0]?.message?.content?.trim() || "";
      if (!actualOutput.includes(task.assertions.mathSimulation.expectedOutput)) {
        
        const evidence = buildEvidence(task, 'Deep Assertion Failure', response.status, latencyMs, traceId, responseHeadersRaw, jsonPayload, `AI Math Simulation Failed. Expected '${task.assertions.mathSimulation.expectedOutput}', got '${actualOutput}'.`);
        
        // Attach simulation results for the ai_simulation_results table
        evidence.aiSimulation = {
          testPrompt: JSON.stringify(task.payload.messages),
          expectedAns: task.assertions.mathSimulation.expectedOutput,
          actualAns: actualOutput
        };

        return { success: false, evidence };
      }
    }

    // ALL ASSERTIONS PASSED -> Record Success Metric (Handled by Brain)
    return { success: true };

  } catch (error: any) {
    // 5. Hard Outage (Network Failure / Timeout)
    const latencyMs = Date.now() - startTime;
    return {
      success: false,
      evidence: buildEvidence(task, 'Hard Outage', 0, latencyMs, 'TIMEOUT_OR_NETWORK_ERR', {}, { error: error.message }, `Network Error or Timeout: ${error.message}`)
    };
  }
}

/**
 * Helper to construct the immutable Evidence Cabinet payload.
 */
function buildEvidence(
  task: MonitorTask, 
  failureType: 'Hard Outage' | 'Deep Assertion Failure', 
  statusCode: number, 
  latencyMs: number, 
  traceId: string, 
  responseHeaders: any, 
  errorPayload: any, 
  assertionLog: string
): CapturedEvidence {
  return {
    incidentId: uuidv4(),
    monitorId: task.monitorId,
    failureType,
    statusCode,
    latencyMs,
    traceId,
    requestHeaders: task.headers,
    responseHeaders,
    errorPayload,
    assertionLog,
    region: task.region,
    timestamp: new Date().toISOString()
  };
}

// ------------------------------------------------------------------
// Example Usage (Can be removed in production)
// ------------------------------------------------------------------
async function runDemo() {
  console.log("Starting InsurAI Worker: Deep Assertion Pinger...\n");

  const task: MonitorTask = {
    monitorId: "mon-gpt4-prod-123",
    endpoint: "https://api.openai.com/v1/chat/completions",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer sk-fake-key-for-demo"
    },
    payload: {
      model: "gpt-4",
      messages: [{ role: "user", content: "What is 2+2? Answer only with the number." }]
    },
    assertions: {
      maxLatencyMs: 3000,
      expectedStatus: 200,
      requiredJsonPath: ['choices', '0', 'message', 'content'],
      mathSimulation: {
        expectedOutput: "4"
      }
    },
    region: "us-east-1"
  };

  const result = await executePing(task);

  if (!result.success) {
    console.log("❌ SLA BREACH DETECTED!");
    console.log("--- SECURING PAYLOAD IN EVIDENCE CABINET ---");
    console.log(JSON.stringify(result.evidence, null, 2));
    // In production: supabase.from('evidence_cabinet').insert(result.evidence)
  } else {
    console.log("✅ API is Healthy and matching deep assertions.");
  }
}

// Uncomment to run locally
// runDemo();
