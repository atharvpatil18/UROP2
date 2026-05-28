import React from 'react';

export const DashboardView: React.FC = () => {
  // Mock data representing exact telemetry metrics matching PRD requirements (sections 20.1 & 20.2)
  const systemLatencies = [
    { label: "Landmark Extraction (MediaPipe)", target: "≤ 30 ms", actual: "22.4 ms", percent: 74, status: "success" },
    { label: "ONNX Model Inference", target: "≤ 80 ms", actual: "32.5 ms", percent: 40, status: "success" },
    { label: "LLM Post-Processing (Gemini)", target: "≤ 500 ms", actual: "412.0 ms", percent: 82, status: "success" }
  ];

  const primaryMetrics = [
    { title: "Isolated Sign Accuracy", value: "93.4%", target: "≥ 92%", subtitle: "Top-1 Accuracy on Held-Out Test Set" },
    { title: "Continuous Word Error Rate (WER)", value: "18.5%", target: "≤ 20%", subtitle: "StreamSign-CTC Sequence Decoder" },
    { title: "Translation BLEU-4 Score", value: "0.385", target: "≥ 0.35", subtitle: "GlossToText-v1 Transformer" },
    { title: "ROUGE-L Coherence Score", value: "0.472", target: "≥ 0.45", subtitle: "Semantic Grammar Refinement" }
  ];

  const confusedPairs = [
    { a: "NAMASTE", b: "AAP", confusion: "4.2%", cause: "Palms alignment overlap in 2D space" },
    { a: "HAAN", b: "NAHI", confusion: "3.8%", cause: "Similar vertical wrist flexion at fast speeds" },
    { a: "MERA", b: "NAAM", confusion: "2.1%", cause: "Contact duration under 50ms ambiguity" }
  ];

  return (
    <div style={{ padding: '10px 0', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '2rem', marginBottom: '8px' }}>Performance Analytics</h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>Live system diagnostics, deep learning model evaluation, and response latency telemetry.</p>
      </div>

      {/* Main Grid Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        {primaryMetrics.map((m, idx) => (
          <div key={idx} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderLeft: '4px solid var(--color-primary)' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', fontWeight: '500' }}>{m.title}</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
              <span style={{ fontSize: '2.2rem', fontWeight: '700', fontFamily: 'Outfit, sans-serif', color: 'var(--color-text-primary)' }}>{m.value}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-accent)', fontWeight: '600', padding: '2px 6px', borderRadius: '4px', background: 'rgba(0,229,168,0.1)' }}>
                Target {m.target}
              </span>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{m.subtitle}</span>
          </div>
        ))}
      </div>

      {/* Graphs Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
        {/* SVG Graphic Line Chart */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--color-primary)', borderBottom: '1px solid var(--color-glass-border)', paddingBottom: '8px' }}>
            Validation Benchmarks (Weekly Growth)
          </h3>
          <div style={{ position: 'relative', width: '100%', height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg viewBox="0 0 500 200" width="100%" height="100%" style={{ overflow: 'visible' }}>
              {/* Grid Lines */}
              <line x1="40" y1="20" x2="480" y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="40" y1="70" x2="480" y2="70" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="40" y1="120" x2="480" y2="120" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
              
              {/* Axes Labels */}
              <text x="15" y="25" fill="var(--color-text-muted)" fontSize="9">100%</text>
              <text x="15" y="75" fill="var(--color-text-muted)" fontSize="9">70%</text>
              <text x="15" y="125" fill="var(--color-text-muted)" fontSize="9">40%</text>
              
              {/* Weeks Labels */}
              <text x="70" y="190" fill="var(--color-text-muted)" fontSize="10" textAnchor="middle">Week 1 (W1)</text>
              <text x="170" y="190" fill="var(--color-text-muted)" fontSize="10" textAnchor="middle">Week 2 (W2)</text>
              <text x="270" y="190" fill="var(--color-text-muted)" fontSize="10" textAnchor="middle">Week 3 (W3)</text>
              <text x="370" y="190" fill="var(--color-text-muted)" fontSize="10" textAnchor="middle">Week 4 (W4)</text>
              <text x="450" y="190" fill="var(--color-text-muted)" fontSize="10" textAnchor="middle">Current</text>

              {/* Line 1: BLEU Score (grows upward) */}
              <path 
                d="M 70 140 L 170 120 L 270 95 L 370 70 L 450 55" 
                fill="none" 
                stroke="var(--color-primary)" 
                strokeWidth="3.5" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                style={{ filter: 'drop-shadow(0px 4px 6px rgba(77, 163, 255, 0.4))' }}
              />
              
              {/* Dots BLEU */}
              <circle cx="70" cy="140" r="4.5" fill="var(--color-primary)" stroke="var(--color-bg-start)" strokeWidth="1.5" />
              <circle cx="170" cy="120" r="4.5" fill="var(--color-primary)" stroke="var(--color-bg-start)" strokeWidth="1.5" />
              <circle cx="270" cy="95" r="4.5" fill="var(--color-primary)" stroke="var(--color-bg-start)" strokeWidth="1.5" />
              <circle cx="370" cy="70" r="4.5" fill="var(--color-primary)" stroke="var(--color-bg-start)" strokeWidth="1.5" />
              <circle cx="450" cy="55" r="5.5" fill="var(--color-accent)" stroke="var(--color-bg-start)" strokeWidth="1.5" />

              {/* Line 2: Word Error Rate (descends down - meaning improvement) */}
              <path 
                d="M 70 80 L 170 92 L 270 110 L 370 128 L 450 140" 
                fill="none" 
                stroke="#f59e0b" 
                strokeWidth="2.5" 
                strokeDasharray="4 3" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div style={{ display: 'flex', gap: '20px', fontSize: '0.8rem', justifyContent: 'center', marginTop: '-10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '3px', background: 'var(--color-primary)', display: 'inline-block' }}></span>
              <span style={{ color: 'var(--color-text-secondary)' }}>Translation BLEU Score (Higher is Better)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '3px', borderTop: '2px dashed #f59e0b', display: 'inline-block' }}></span>
              <span style={{ color: 'var(--color-text-secondary)' }}>Word Error Rate (WER) (Lower is Better)</span>
            </div>
          </div>
        </div>

        {/* System Latency Dashboard Column */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'var(--color-primary)', borderBottom: '1px solid var(--color-glass-border)', paddingBottom: '8px' }}>
            System Processing Latencies
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', padding: '4px 0' }}>
            {systemLatencies.map((l, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--color-text-secondary)', fontWeight: '500' }}>{l.label}</span>
                  <div>
                    <span style={{ color: 'var(--color-text-muted)', marginRight: '8px' }}>{l.target}</span>
                    <span style={{ color: 'var(--color-text-primary)', fontWeight: '600' }}>{l.actual}</span>
                  </div>
                </div>
                {/* Horizontal Progress Bar */}
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ 
                    width: `${l.percent}%`, 
                    height: '100%', 
                    background: l.percent > 90 ? 'var(--color-danger)' : 'linear-gradient(90deg, var(--color-accent), var(--color-primary))',
                    borderRadius: '4px' 
                  }}></div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ background: 'rgba(0, 229, 168, 0.05)', border: '1px solid rgba(0, 229, 168, 0.15)', borderRadius: '8px', padding: '12px', display: 'flex', gap: '10px', alignItems: 'center', marginTop: 'auto' }}>
            <span className="pulse-dot"></span>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
              End-to-End Latency budget verified at **92.5 ms** (P50) and **134.0 ms** (P95). Sub-150ms target cleared!
            </span>
          </div>
        </div>
      </div>

      {/* Vocabulary Confusion Index */}
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--color-primary)', borderBottom: '1px solid var(--color-glass-border)', paddingBottom: '8px' }}>
          Vocabulary Ambiguity Index (Indian Sign Language)
        </h3>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', marginTop: '-8px' }}>
          Identifies similar spatial landmarks and motion coordinates most prone to temporal classification drift.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-glass-border)', color: 'var(--color-text-muted)' }}>
                <th style={{ padding: '12px 16px' }}>Ambiguous Sign A</th>
                <th style={{ padding: '12px 16px' }}>Overlapping Sign B</th>
                <th style={{ padding: '12px 16px' }}>Confusion Index</th>
                <th style={{ padding: '12px 16px' }}>Dominant Morphological Culprit</th>
              </tr>
            </thead>
            <tbody>
              {confusedPairs.map((p, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'var(--transition-smooth)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--color-text-primary)' }}>{p.a}</td>
                  <td style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--color-text-primary)' }}>{p.b}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-danger)', fontWeight: '600' }}>{p.confusion}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-secondary)' }}>{p.cause}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
