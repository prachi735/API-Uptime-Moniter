import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    // 1. Fetch total count of logged incidents
    const { count: liveIncidentCount, error: countErr } = await supabase
      .from('incident_logs')
      .select('*', { count: 'exact', head: true });

    if (countErr) throw countErr;

    // 2. Fetch sum of total incident durations (for real uptime SLA calculations)
    const { data: durations, error: sumErr } = await supabase
      .from('incident_logs')
      .select('total_duration');

    if (sumErr) throw sumErr;

    const totalDowntimeSec = (durations || []).reduce((acc, curr) => acc + (curr.total_duration || 0), 0);

    // 3. Compute dynamic SLA Health over a 30-day billing cycle (2,592,000 seconds)
    const secondsIn30Days = 2592000;
    const computedUptime = Math.max(0, ((secondsIn30Days - totalDowntimeSec) / secondsIn30Days) * 100);
    const slaHealthFormatted = computedUptime.toFixed(3) + '%';

    // 4. Calculate dynamic stats
    const baselineCabinetSize = 1842;
    const finalCabinetSize = baselineCabinetSize + (liveIncidentCount || 0);

    const baselineMoneyAtRisk = 12450.00;
    const finalMoneyAtRisk = baselineMoneyAtRisk + ((liveIncidentCount || 0) * 150.00);

    // 5. Gather sparkline height factors based on recent incident count
    // If there are failures, spike the sparkline latency to show an incident
    const hasBreach = (liveIncidentCount || 0) > 0;
    const latencyTrendValue = hasBreach ? '45,000ms' : '1,450ms';
    const streamStatus = hasBreach ? 'FALSE (BREACH)' : 'TRUE';

    return NextResponse.json({
      success: true,
      data: {
        slaHealth: slaHealthFormatted,
        uptimePercentage: computedUptime,
        cabinetSize: finalCabinetSize,
        moneyAtRisk: finalMoneyAtRisk,
        latencyTrend: latencyTrendValue,
        streamStatus,
        liveIncidentCount: liveIncidentCount || 0
      }
    });

  } catch (error: any) {
    console.error("Metrics Aggregation Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
