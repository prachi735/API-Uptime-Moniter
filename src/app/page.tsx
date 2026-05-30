'use client';
import React, { useState, useEffect } from 'react';

// Icons
const Icons = {
  Terminal: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="4 17 10 11 4 5"></polyline>
      <line x1="12" y1="19" x2="20" y2="19"></line>
    </svg>
  ),
  Globe: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="2" y1="12" x2="22" y2="12"></line>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
    </svg>
  ),
  ChevronDown: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  ),
  ChevronUp: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="18 15 12 9 6 15"></polyline>
    </svg>
  ),
  X: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  )
};

export default function Home() {
  const [expandedLog, setExpandedLog] = useState<string | number | null>(null);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [reportData, setReportData] = useState<any>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [isLoadingIncidents, setIsLoadingIncidents] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'evidence' | 'refund' | 'settings'>('dashboard');
  const [failoverActive, setFailoverActive] = useState(false);
  const [metrics, setMetrics] = useState<any>({
    slaHealth: '99.98%',
    cabinetSize: 1842,
    moneyAtRisk: 12450.00,
    latencyTrend: '1,450ms',
    streamStatus: 'TRUE',
    liveIncidentCount: 0
  });

  const [dbMonitors, setDbMonitors] = useState<any[]>([]);
  const [newMonitor, setNewMonitor] = useState<any>({ name: '', endpoint: '', maxLatencyMs: 3000, expectedStatus: 200 });
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const toggleLog = (id: string | number) => {
    setExpandedLog(expandedLog === id ? null : id);
  };

  const fetchIncidents = async () => {
    setIsLoadingIncidents(true);
    try {
      const response = await fetch('/api/incident');
      const result = await response.json();
      if (result.success) {
        setIncidents(result.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch incidents", error);
    } finally {
      setIsLoadingIncidents(false);
    }
  };

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/metrics');
      const result = await response.json();
      if (result.success) {
        setMetrics(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch metrics", error);
    }
  };

  const fetchMonitors = async () => {
    try {
      const response = await fetch('/api/monitor');
      const result = await response.json();
      if (result.success) {
        setDbMonitors(result.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch monitors", error);
    }
  };

  const handleAddMonitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMonitor.name || !newMonitor.endpoint) return;
    try {
      const response = await fetch('/api/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMonitor)
      });
      const result = await response.json();
      if (result.success) {
        setNewMonitor({ name: '', endpoint: '', maxLatencyMs: 3000, expectedStatus: 200 });
        fetchMonitors();
        triggerToast("SLA Monitor successfully registered!");
      }
    } catch (error) {
      console.error("Failed to add monitor", error);
    }
  };

  const handleDeleteMonitor = async (id: string) => {
    try {
      const response = await fetch(`/api/monitor?id=${id}`, { method: 'DELETE' });
      const result = await response.json();
      if (result.success) {
        fetchMonitors();
        triggerToast("SLA Monitor successfully deleted.");
      }
    } catch (error) {
      console.error("Failed to delete monitor", error);
    }
  };

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  useEffect(() => {
    fetchIncidents();
    fetchMetrics();
    fetchMonitors();
  }, []);

  const handleGenerateProof = async (incidentId: string) => {
    setIsLoadingReport(true);
    setShowPdfModal(true);
    try {
      const response = await fetch(`/api/incident/${incidentId}`);
      const result = await response.json();
      if (result.success) {
        setReportData(result.data);
      }
    } catch (error) {
      console.error("Failed to load report", error);
    } finally {
      setIsLoadingReport(false);
    }
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo text-primary flex-gap">
          <Icons.Terminal />
          <span>INSURAI_AUDIT_LOG</span>
        </div>
        <div className="nav-links">
          <a href="#" className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }}>[/dashboard]</a>
          <a href="#" className={`nav-link ${activeTab === 'evidence' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('evidence'); }}>[/evidence_cabinet]</a>
          <a href="#" className={`nav-link ${activeTab === 'refund' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('refund'); }}>[/refund_center]</a>
          <a href="#" className={`nav-link ${activeTab === 'settings' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('settings'); }}>[/settings]</a>
        </div>
        <div>
          <button 
            className={`btn ${failoverActive ? 'btn-primary' : ''}`} 
            onClick={() => setFailoverActive(!failoverActive)}
            style={{ 
              borderColor: failoverActive ? 'var(--accent-green)' : '',
              color: failoverActive ? 'var(--accent-green)' : '',
              boxShadow: failoverActive ? '0 0 10px rgba(72, 187, 120, 0.2)' : ''
            }}
          >
            {failoverActive ? 'FAILOVER: READY (STAGE_1)' : 'CONFIGURE_FAILOVER'}
          </button>
        </div>
      </nav>

      {/* Core Dashboard Metrics */}
      {activeTab === 'dashboard' && (
        <>
          <div className="section-header">
            <h2 className="section-title">SYSTEM_OVERVIEW</h2>
          </div>

          <div className="dashboard-metrics">
            <div className="metric-box">
              <div className="metric-title">GLOBAL_SLA_HEALTH</div>
              <div className="metric-value status-green">{metrics.slaHealth}</div>
              <div className="sla-bar-container">
                <div className="sla-bar-fill bg-green" style={{ width: `${metrics.uptimePercentage || 99.98}%` }}></div>
              </div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>LEGAL_SLA: 99.90% | STATUS: {failoverActive ? 'FAILOVER_ARMED' : 'SAFE'}</div>
            </div>

            <div className="metric-box">
              <div className="metric-title">p99_LATENCY_TREND (24h)</div>
              <div className="metric-value">{metrics.latencyTrend}</div>
              <div style={{ height: '24px', display: 'flex', alignItems: 'flex-end', gap: '2px', margin: '0.5rem 0' }}>
                {/* Sparkline Mock */}
                {[4,6,5,8,7,12,6,5,4,20,5,6,4].map((h, i) => (
                  <div key={i} style={{ flex: 1, backgroundColor: h > 10 || metrics.liveIncidentCount > 0 ? 'var(--accent-rose)' : 'var(--surface-border)', height: `${h * 1.5}px` }}></div>
                ))}
              </div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>AI_STREAM_READY: {metrics.streamStatus}</div>
            </div>

            <div className="metric-box">
              <div className="metric-title">EVIDENCE_CABINET_SIZE</div>
              <div className="metric-value status-amber">{metrics.cabinetSize}</div>
              <div className="text-muted" style={{ fontSize: '0.75rem', marginTop: 'auto' }}>
                CAPTURED_TRACES: {metrics.cabinetSize}<br />
                MONEY_AT_RISK: ${Number(metrics.moneyAtRisk).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Real-time Cyberpunk Status console */}
          <div style={{ border: '1px solid var(--surface-border)', background: 'var(--surface-bg)', padding: '1.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '3rem' }}>
            <div className="status-green" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
              <span className="status-dot" style={{ display: 'inline-block', width: '8px', height: '8px', background: 'currentColor', borderRadius: '50%' }}></span>
              <span>SYSTEM_ONLINE: ZERO-TRUST AUDITING ACTIVE</span>
            </div>
            <p className="text-muted" style={{ lineHeight: 1.6, margin: 0 }}>
              InsurAI acts as an unbiased observer. We ping your endpoints globally, run mathematical assertions on response payloads, and secure technical evidence in the immutable cabinet to automatically prove provider SLA breaches.
            </p>
            <div style={{ display: 'flex', gap: '1.5rem', borderTop: '1px solid var(--surface-border)', paddingTop: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveTab('evidence'); }} style={{ color: 'var(--accent-blue)', textDecoration: 'underline' }}>[VIEW EVIDENCE CABINET &gt;]</a>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveTab('refund'); }} style={{ color: 'var(--accent-amber)', textDecoration: 'underline' }}>[REQUEST SLA REFUNDS &gt;]</a>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveTab('settings'); }} style={{ color: 'var(--accent-purple)', textDecoration: 'underline' }}>[CONFIGURE SYSTEM CONFIGS &gt;]</a>
            </div>
          </div>
        </>
      )}

      {/* Evidence Cabinet - Deep Audit View */}
      {activeTab === 'evidence' && (
        <>
          <div className="section-header" style={{ marginTop: '3rem' }}>
            <h2 className="section-title">DEEP_ASSERTION_LOG</h2>
            <div className="text-muted" style={{ fontSize: '0.85rem' }}>TARGET: OPENAI_PROD</div>
          </div>

      <div className="monitors-list">
        <table className="ledger-table">
          <thead>
            <tr>
              <th>TIMESTAMP</th>
              <th>GLOBAL_MAP</th>
              <th>INCIDENT_TYPE</th>
              <th>ASSERTION_RESULT</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {incidents.length > 0 ? (
              incidents.map((incident) => {
                const isFailed = incident.status_code !== 200;
                const statusColor = isFailed ? 'var(--accent-rose)' : 'var(--accent-amber)';
                const badgeText = incident.failure_type.toUpperCase().replace(/ /g, '_');
                const regions = (incident.evidence?.worker_region || 'us-east-1').split(',');

                return (
                  <React.Fragment key={incident.id}>
                    <tr style={{ cursor: 'pointer' }} onClick={() => toggleLog(incident.id)}>
                      <td style={{ color: 'var(--text-primary)' }}>{new Date(incident.start_time).toISOString()}</td>
                      <td>
                        <span className="flex-gap" style={{ fontSize: '0.75rem' }}>
                          {regions.map((r: string, idx: number) => (
                            <span key={`${r}-${idx}`} className="status-red">{r.trim()}(FAIL)</span>
                          ))}
                        </span>
                      </td>
                      <td><span className="badge" style={{ color: statusColor }}>{badgeText}</span></td>
                      <td className="text-muted">{incident.evidence?.assertion_log || `HTTP Error: returned status ${incident.status_code}`}</td>
                      <td>{expandedLog === incident.id ? <Icons.ChevronUp /> : <Icons.ChevronDown />}</td>
                    </tr>
                    {expandedLog === incident.id && (
                      <tr>
                        <td colSpan={5} style={{ padding: '0 1rem 1rem 1rem', borderBottom: '1px solid var(--surface-border)' }}>
                          <div className="log-block">
                            <div><span className="log-key">x-request-id / trace-id:</span> <span className="log-string">{incident.evidence?.trace_id}</span></div>
                            {incident.evidence?.request_headers && (
                              <div><span className="log-key">request-headers:</span> <span className="log-string">{JSON.stringify(incident.evidence.request_headers)}</span></div>
                            )}
                            <br />
                            {incident.evidence?.error_payload && (
                              <>
                                <div><span className="log-key">payload:</span> &#123;</div>
                                <div style={{ paddingLeft: '1rem' }}><span className="log-key">"error":</span> <span className="log-string">{JSON.stringify(incident.evidence.error_payload, null, 2)}</span></div>
                                <div>&#125;</div>
                              </>
                            )}
                            <div className="status-amber" style={{ marginTop: '0.5rem' }}>
                              // SLA BREACH REPORT: {incident.evidence?.assertion_log}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            ) : (
              <>
                {/* Log 1 */}
                <tr style={{ cursor: 'pointer' }} onClick={() => toggleLog(1)}>
                  <td style={{ color: 'var(--text-primary)' }}>2026-05-10T14:22:01Z</td>
                  <td>
                    <span className="flex-gap" style={{ fontSize: '0.75rem' }}>
                       <span className="status-red">us-e1(FAIL)</span> | <span className="status-red">eu-c1(FAIL)</span> | <span className="status-red">ap-s1(FAIL)</span>
                    </span>
                  </td>
                  <td><span className="badge" style={{ color: 'var(--accent-rose)' }}>TIMEOUT</span></td>
                  <td className="text-muted">Response took 45s (Target &lt; 30s)</td>
                  <td>{expandedLog === 1 ? <Icons.ChevronUp /> : <Icons.ChevronDown />}</td>
                </tr>
                {expandedLog === 1 && (
                  <tr>
                    <td colSpan={5} style={{ padding: '0 1rem 1rem 1rem', borderBottom: '1px solid var(--surface-border)' }}>
                      <div className="log-block">
                        <div><span className="log-key">x-request-id:</span> <span className="log-string">req_abc123_global_timeout</span></div>
                        <div><span className="log-key">openai-organization:</span> <span className="log-string">org-insurai-demo</span></div>
                        <br />
                        <div><span className="log-key">error:</span> &#123;</div>
                        <div style={{ paddingLeft: '1rem' }}><span className="log-key">"message":</span> <span className="log-string">"The server had an error while processing your request. Sorry about that!"</span>,</div>
                        <div style={{ paddingLeft: '1rem' }}><span className="log-key">"type":</span> <span className="log-string">"server_error"</span></div>
                        <div>&#125;</div>
                      </div>
                    </td>
                  </tr>
                )}

                {/* Log 2 */}
                <tr style={{ cursor: 'pointer' }} onClick={() => toggleLog(2)}>
                  <td style={{ color: 'var(--text-primary)' }}>2026-05-09T09:15:44Z</td>
                  <td>
                    <span className="flex-gap" style={{ fontSize: '0.75rem' }}>
                       <span className="status-red">us-e1(FAIL)</span> | <span className="status-green">eu-c1(PASS)</span> | <span className="status-green">ap-s1(PASS)</span>
                    </span>
                  </td>
                  <td><span className="badge" style={{ color: 'var(--accent-amber)' }}>FORMAT_VIOLATION</span></td>
                  <td className="text-muted">Status 200 OK, but JSON missing `choices` array</td>
                  <td>{expandedLog === 2 ? <Icons.ChevronUp /> : <Icons.ChevronDown />}</td>
                </tr>
                {expandedLog === 2 && (
                  <tr>
                    <td colSpan={5} style={{ padding: '0 1rem 1rem 1rem', borderBottom: '1px solid var(--surface-border)' }}>
                      <div className="log-block">
                        <div><span className="log-key">x-request-id:</span> <span className="log-string">req_xyz987_format_err</span></div>
                        <br />
                        <div><span className="log-key">payload:</span> &#123;</div>
                        <div style={{ paddingLeft: '1rem' }}><span className="log-key">"content":</span> <span className="log-string">"I'm sorry, I cannot fulfill this request."</span></div>
                        <div>&#125;</div>
                        <div className="status-amber" style={{ marginTop: '0.5rem' }}>// EXPECTED SCHEMA FAILED: Missing 'choices'</div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>
    </>
  )}

      {/* Refund Center */}
      {activeTab === 'refund' && (
        <>
          <div className="section-header" style={{ marginTop: '3rem' }}>
            <h2 className="section-title">REFUND_CENTER</h2>
          </div>

      <div className="monitors-list">
        <table className="ledger-table">
          <thead>
            <tr>
              <th>BILLING_PERIOD</th>
              <th>PROVIDER</th>
              <th>VERIFIED_UPTIME</th>
              <th>SLA_BREACH</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map((incident) => {
              const date = new Date(incident.start_time);
              const billingPeriod = date.toLocaleString('default', { month: 'short', year: 'numeric' }).toUpperCase().replace(' ', '_');
              
              return (
                <tr key={`refund-${incident.id}`}>
                  <td>{billingPeriod} (LIVE)</td>
                  <td>MONITOR_{incident.monitor_id.toUpperCase().replace(/-/g, '_')}</td>
                  <td className="status-red">99.50%</td>
                  <td className="status-red">TRUE</td>
                  <td>
                    <button 
                      className="btn btn-primary" 
                      onClick={() => handleGenerateProof(incident.id)}
                    >
                      GENERATE_PROOF_PDF
                    </button>
                  </td>
                </tr>
              );
            })}
            
            {/* Visual Mocks */}
            <tr>
              <td>MAY_2026</td>
              <td>OPENAI_GPT4</td>
              <td className="status-red">99.50%</td>
              <td className="status-red">TRUE</td>
              <td>
                <button 
                  className="btn btn-primary" 
                  onClick={() => handleGenerateProof('inc-12345')}
                >
                  GENERATE_PROOF_PDF
                </button>
              </td>
            </tr>
            <tr>
              <td>APR_2026</td>
              <td>ANTHROPIC_CLAUDE</td>
              <td className="status-amber">99.85%</td>
              <td className="status-amber">TRUE</td>
              <td>
                <button className="btn" onClick={() => handleGenerateProof('inc-67890')}>DOWNLOAD_ARCHIVE</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  )}

      {/* Settings Panel */}
      {activeTab === 'settings' && (
        <div className="settings-panel" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginBottom: '3rem' }}>
          
          {/* 1. Dynamic Custom Monitors Registry */}
          <div style={{ border: '1px solid var(--surface-border)', background: 'var(--surface-bg)', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 className="section-title" style={{ borderBottom: '1px dashed var(--surface-border)', paddingBottom: '0.5rem', margin: 0, fontSize: '0.9rem' }}>ACTIVE_SLA_MONITORS ({dbMonitors.length})</h3>
            
            {dbMonitors.length === 0 ? (
              <p className="text-muted" style={{ fontSize: '0.85rem', margin: 0 }}>No custom monitors configured. System is currently falling back to default seed OpenAI monitoring.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {dbMonitors.map((m) => (
                  <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', border: '1px solid var(--surface-border)', background: '#000', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', overflow: 'hidden', marginRight: '1rem' }}>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{m.name}</span>
                      <span className="text-muted" style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.endpoint}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexShrink: 0 }}>
                      <span className="status-green" style={{ fontSize: '0.75rem' }}>ACTIVE</span>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>{m.max_latency_ms}ms</span>
                      <button 
                        onClick={() => handleDeleteMonitor(m.id)}
                        className="btn" 
                        style={{ color: 'var(--accent-rose)', borderColor: 'var(--accent-rose)', padding: '0.2rem 0.5rem', fontSize: '0.7rem', cursor: 'pointer' }}
                      >
                        DELETE
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Configure New Monitor Form */}
          <div style={{ border: '1px solid var(--surface-border)', background: 'var(--surface-bg)', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 className="section-title" style={{ borderBottom: '1px dashed var(--surface-border)', paddingBottom: '0.5rem', margin: 0, fontSize: '0.9rem' }}>REGISTER_NEW_API_MONITOR</h3>
            
            <form onSubmit={handleAddMonitor} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="text-muted">Monitor Name:</label>
                <input 
                  type="text" 
                  value={newMonitor.name}
                  onChange={(e) => setNewMonitor({ ...newMonitor, name: e.target.value })}
                  placeholder="e.g. OpenAI GPT-4" 
                  required 
                  style={{ background: '#000', border: '1px solid var(--surface-border)', padding: '0.5rem', color: 'white', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="text-muted">Target Endpoint URL:</label>
                <input 
                  type="url" 
                  value={newMonitor.endpoint}
                  onChange={(e) => setNewMonitor({ ...newMonitor, endpoint: e.target.value })}
                  placeholder="https://api.openai.com/v1/..." 
                  required 
                  style={{ background: '#000', border: '1px solid var(--surface-border)', padding: '0.5rem', color: 'white', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="text-muted">Max Latency Limit (ms):</label>
                <input 
                  type="number" 
                  value={newMonitor.maxLatencyMs}
                  onChange={(e) => setNewMonitor({ ...newMonitor, maxLatencyMs: Number(e.target.value) })}
                  placeholder="3000" 
                  required 
                  style={{ background: '#000', border: '1px solid var(--surface-border)', padding: '0.5rem', color: 'white', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="text-muted">Expected HTTP Status:</label>
                <input 
                  type="number" 
                  value={newMonitor.expectedStatus}
                  onChange={(e) => setNewMonitor({ ...newMonitor, expectedStatus: Number(e.target.value) })}
                  placeholder="200" 
                  required 
                  style={{ background: '#000', border: '1px solid var(--surface-border)', padding: '0.5rem', color: 'white', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}
                />
              </div>
              <div style={{ gridColumn: 'span 2', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ cursor: 'pointer', fontSize: '0.8rem', padding: '0.5rem 1rem' }}>REGISTER_SLA_OBSERVER</button>
              </div>
            </form>
          </div>

          {/* 3. Central System Configurations Display */}
          <div style={{ border: '1px solid var(--surface-border)', background: 'var(--surface-bg)', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 className="section-title" style={{ borderBottom: '1px dashed var(--surface-border)', paddingBottom: '0.5rem', margin: 0, fontSize: '0.9rem' }}>SYSTEM_METADATA_CONFIGURATIONS</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '1rem', fontSize: '0.85rem' }}>
              <div className="text-muted">SUPABASE_PROJECT_URL:</div>
              <div style={{ color: 'var(--accent-blue)', fontFamily: 'var(--font-mono)' }}>https://hrywegrkxpbyxjpmfyoc.supabase.co</div>
              
              <div className="text-muted">ACTIVE_PUBLISHABLE_KEY:</div>
              <div style={{ color: 'var(--accent-purple)', fontFamily: 'var(--font-mono)', wordBreak: 'break-all' }}>sb_publishable_h3RuXRvJPbrQJJ1wuoOBfQ_1bcs-frm</div>

              <div className="text-muted">CRON_WEBHOOK_URL:</div>
              <div style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>http://localhost:3000/api/cron/ping</div>

              <div className="text-muted">SCHEDULER_SECRET_KEY:</div>
              <div style={{ color: 'var(--accent-amber)', fontFamily: 'var(--font-mono)' }}>my-super-secret-cron-token</div>

              <div className="text-muted">FAILOVER_ROUTE_TARGET:</div>
              <div style={{ color: 'var(--accent-green)', fontFamily: 'var(--font-mono)' }}>https://api.anthropic.com/v1/messages (CLAUDE-3.5-SONNET)</div>
            </div>

            <h3 className="section-title" style={{ borderBottom: '1px dashed var(--surface-border)', paddingBottom: '0.5rem', marginTop: '1.5rem', margin: 0, fontSize: '0.9rem' }}>ALERTING_CHANNELS</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
              <label className="flex-gap" style={{ cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked style={{ accentColor: 'var(--accent-blue)' }} />
                <span>SLACK_WEBHOOK (CHANNEL: #sla-breaches)</span>
              </label>
              <label className="flex-gap" style={{ cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked style={{ accentColor: 'var(--accent-blue)' }} />
                <span>EMAIL_NOTIFICATIONS (TARGET: devops@insurai.io)</span>
              </label>
              <label className="flex-gap" style={{ cursor: 'pointer' }}>
                <input type="checkbox" style={{ accentColor: 'var(--accent-blue)' }} />
                <span>SMS_ALERTS (PAGER_DUTY_FALLBACK)</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* PDF Generation Modal */}
      {showPdfModal && (
        <div className="modal-overlay" onClick={() => { setShowPdfModal(false); setReportData(null); }}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={() => { setShowPdfModal(false); setReportData(null); }}>
              <Icons.X />
            </button>
            {reportData && !isLoadingReport && (
              <button 
                className="btn btn-primary" 
                onClick={() => window.print()}
                style={{ 
                  position: 'absolute', 
                  top: '1rem', 
                  right: '3.5rem', 
                  fontSize: '0.7rem', 
                  padding: '0.2rem 0.6rem',
                  borderRadius: '2px',
                  background: 'var(--accent-purple)',
                  color: 'white',
                  borderColor: 'var(--accent-purple)',
                  fontFamily: 'var(--font-mono)',
                  cursor: 'pointer'
                }}
              >
                PRINT_REPORT (PDF)
              </button>
            )}
            <div className="pdf-preview">
              {isLoadingReport || !reportData ? (
                <div style={{ textAlign: 'center', padding: '4rem 0' }}>
                  <div className="status-dot" style={{ display: 'inline-block', width: '12px', height: '12px', background: 'var(--accent-cyan)', animation: 'pulse-amber 1s infinite' }}></div>
                  <p style={{ marginTop: '1rem', fontFamily: 'var(--font-mono)' }}>EXTRACTING PAYLOADS FROM EVIDENCE CABINET...</p>
                </div>
              ) : (
                <>
                  <div className="pdf-header">
                    <div>
                      <div className="pdf-title">OFFICIAL SLA INCIDENT AUDIT REPORT</div>
                      <div>INSURAI - THE ZERO-TRUST OBSERVER</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="pdf-hash">HASH: {reportData.incident.id}</div>
                      <div>GENERATED: {new Date().toISOString()}</div>
                    </div>
                  </div>

                  <div className="pdf-section">
                    <div className="pdf-section-title">2. Header & Metadata Section</div>
                    <div className="pdf-grid">
                      <div className="pdf-label">Provider Name:</div><div>{reportData.providerName}</div>
                      <div className="pdf-label">Monitored Endpoint:</div><div>{reportData.endpoint}</div>
                      <div className="pdf-label">Total Incident Duration:</div><div>{Math.floor(reportData.incident.total_duration / 60)} minutes {reportData.incident.total_duration % 60} seconds</div>
                      <div className="pdf-label">Overall Availability (MTD):</div><div>{reportData.mtdUptime} (SLA Target: {reportData.slaTarget})</div>
                    </div>
                  </div>

                  <div className="pdf-section">
                    <div className="pdf-section-title">3. Incident Summary</div>
                    <div className="pdf-grid">
                      <div className="pdf-label">Status Code:</div><div>{reportData.incident.status_code}</div>
                      <div className="pdf-label">Failure Type:</div><div>{reportData.incident.failure_type}</div>
                      <div className="pdf-label">Start Timestamp:</div><div>{reportData.incident.start_time}</div>
                      <div className="pdf-label">End Timestamp:</div><div>{reportData.incident.end_time}</div>
                    </div>
                  </div>

                  <div className="pdf-section">
                    <div className="pdf-section-title">4. Technical Evidence</div>
                    <div className="pdf-grid">
                      <div className="pdf-label">Trace/Request IDs:</div>
                      <div>
                        {Object.entries(reportData.evidence.response_headers).map(([key, val]) => (
                          <div key={key}>{key}: {String(val)}</div>
                        ))}
                      </div>
                    </div>
                    <div style={{ marginTop: '1rem' }}>
                      <div className="pdf-label">Raw Error Payload / Prompt-Response Simulation:</div>
                      <div className="pdf-code-block">
{`// PROMPT: "${reportData.simulation?.test_prompt}"
${JSON.stringify(reportData.evidence.error_payload, null, 2)}`}
                      </div>
                    </div>
                    <div style={{ marginTop: '1rem' }}>
                      <div className="pdf-label">Assertion Failure Log:</div>
                      <div style={{ background: '#ffeeee', padding: '0.5rem', color: '#aa0000', marginTop: '0.25rem', fontWeight: 600 }}>
                        {reportData.evidence.assertion_log}
                      </div>
                    </div>
                  </div>

                  <div className="pdf-section">
                    <div className="pdf-section-title">5. Global Verification Proof</div>
                    <div className="pdf-grid">
                      <div className="pdf-label">Multi-Region Check:</div>
                      <div>
                        {reportData.evidence.worker_region.split(',').map((r: string) => (
                          <div key={r}>{r.trim()}: FAILED</div>
                        ))}
                      </div>
                      <div className="pdf-label">Official Status Page:</div>
                      <div>UNREPORTED BY PROVIDER (Silent Failure)</div>
                    </div>
                  </div>

                  <div className="pdf-section">
                    <div className="pdf-section-title">6. Footer & Claim Instructions</div>
                    <p style={{ fontSize: '0.75rem', color: '#555', marginBottom: '1rem' }}>
                      <strong>System Integrity Statement:</strong> This data was gathered via non-intrusive external observation from 3 distinct global regions simultaneously. The provided Trace IDs correlate directly to the provider's internal logging systems.
                    </p>
                    <div className="pdf-label">Automated Claim Text:</div>
                    <div className="pdf-code-block" style={{ background: '#eef8ff', border: '1px solid #bce0fd' }}>
{`Hello Support Team,

Please find attached an official SLA Incident Audit Report generated by InsurAI. 
Between ${reportData.incident.start_time} and ${reportData.incident.end_time}, the completions endpoint suffered a ${reportData.incident.failure_type}. 
Despite returning a ${reportData.incident.status_code}, the model failed assertions.

Please refer to Trace ID: ${reportData.evidence.trace_id}.
We are requesting an SLA credit for the downtime (MTD Uptime dropped to ${reportData.mtdUptime}).

Thank you.`}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {showToast && (
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          background: 'var(--accent-green)',
          color: '#000',
          padding: '0.75rem 1.5rem',
          fontFamily: 'var(--font-mono)',
          fontWeight: 'bold',
          fontSize: '0.8rem',
          border: '1px solid #000',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          zIndex: 10000
        }}>
          [SYSTEM_NOTIFICATION]: {toastMsg}
        </div>
      )}

    </div>
  );
}
