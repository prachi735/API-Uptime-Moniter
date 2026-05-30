import { NextResponse } from 'next/server';
import { executePing, MonitorTask, validateBearerToken } from '@/workers/monitor';
import { supabase } from '@/lib/supabase';
import { sendSlackAlert } from '@/lib/alerts';

// This API route acts as the Cron Scheduler
export async function GET(request: Request) {
  // 1. Secure the Endpoint (Bearer Token Authentication)
  const authHeader = request.headers.get('Authorization');
  const cronSecret = process.env.CRON_SECRET_KEY || 'my-super-secret-cron-token';
  
  // In development mode, we can bypass for easy testing, but in prod we require it.
  const isDev = process.env.NODE_ENV === 'development';
  if (!isDev && !validateBearerToken(authHeader, cronSecret)) {
    return NextResponse.json({ error: 'Unauthorized Access' }, { status: 401 });
  }

  try {
    console.log("CRON: Starting Uptime & Deep Assertion Monitoring...");

    // 2. Fetch monitors from Supabase Registry
    const { data: dbMonitors } = await supabase
      .from('monitors')
      .select('*')
      .eq('is_active', true);

    const tasks: MonitorTask[] = [];

    if (dbMonitors && dbMonitors.length > 0) {
      dbMonitors.forEach((m) => {
        tasks.push({
          monitorId: m.id,
          endpoint: m.endpoint,
          method: m.method as any,
          headers: typeof m.headers === 'string' ? JSON.parse(m.headers) : m.headers,
          payload: typeof m.payload === 'string' ? JSON.parse(m.payload) : m.payload,
          assertions: {
            maxLatencyMs: m.max_latency_ms,
            expectedStatus: m.expected_status,
            requiredJsonPath: m.required_json_path,
            mathSimulation: m.math_expected_output ? {
              expectedOutput: m.math_expected_output
            } : undefined
          },
          region: m.region || 'us-east-1'
        });
      });
    } else {
      // Seeded fallback in case DB registry hasn't been migrated yet
      tasks.push({
        monitorId: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
        endpoint: "https://api.openai.com/v1/chat/completions",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer sk-invalid-key-for-simulated-failure"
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
      });
    }

    const results: any[] = [];

    // Execute monitoring tasks in parallel using Promise.allSettled
    const executionPromises = tasks.map(async (task) => {
      const result = await executePing(task);

      if (!result.success && result.evidence) {
        console.log(`CRON: SLA Breach Detected! Logging Incident ${result.evidence.incidentId}`);

        // Insert Core Ledger
        const { error: incidentError } = await supabase.from('incident_logs').insert({
          id: result.evidence.incidentId,
          monitor_id: result.evidence.monitorId,
          status_code: result.evidence.statusCode,
          failure_type: result.evidence.failureType,
          total_duration: Math.floor(result.evidence.latencyMs / 1000), // convert ms to s
          is_verified: true,
        });

        if (incidentError) throw incidentError;

        // Insert Evidence Cabinet Payload
        const { error: evidenceError } = await supabase.from('evidence_cabinet').insert({
          id: result.evidence.incidentId,
          trace_id: result.evidence.traceId,
          request_headers: result.evidence.requestHeaders,
          response_headers: result.evidence.responseHeaders,
          error_payload: result.evidence.errorPayload,
          worker_region: result.evidence.region,
          assertion_log: result.evidence.assertionLog,
        });

        if (evidenceError) throw evidenceError;

        // Insert AI Simulation Data if present
        if (result.evidence.aiSimulation) {
          const { error: aiError } = await supabase.from('ai_simulation_results').insert({
            id: result.evidence.incidentId,
            test_prompt: result.evidence.aiSimulation.testPrompt,
            expected_ans: result.evidence.aiSimulation.expectedAns,
            actual_ans: result.evidence.aiSimulation.actualAns,
          });
          
          if (aiError) throw aiError;
        }

        // Trigger Slack real-time DevOps alert notification
        await sendSlackAlert({
          incidentId: result.evidence.incidentId,
          monitorId: result.evidence.monitorId,
          failureType: result.evidence.failureType,
          statusCode: result.evidence.statusCode,
          assertionLog: result.evidence.assertionLog,
          region: result.evidence.region,
          traceId: result.evidence.traceId
        });

        return { monitorId: task.monitorId, status: 'breach_recorded', incidentId: result.evidence.incidentId };
      } else {
        return { monitorId: task.monitorId, status: 'healthy' };
      }
    });

    const executionResults = await Promise.allSettled(executionPromises);
    
    executionResults.forEach((res) => {
      if (res.status === 'fulfilled') {
        results.push(res.value);
      } else {
        console.error("Task execution failed:", res.reason);
      }
    });

    return NextResponse.json({ success: true, results });

  } catch (error: any) {
    console.error("CRON Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
