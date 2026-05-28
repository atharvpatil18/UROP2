import React from 'react';

interface SettingsProps {
  language: string;
  setLanguage: (lang: string) => void;
  voiceId: string;
  setVoiceId: (id: string) => void;
  speechRate: number;
  setSpeechRate: (rate: number) => void;
  speechPitch: number;
  setSpeechPitch: (pitch: number) => void;
  confidenceThreshold: number;
  setConfidenceThreshold: (val: number) => void;
  theme: string;
  setTheme: (theme: string) => void;
}

const VOICES = [
  { id: "V1", name: "Aria (Google Female)", provider: "Google TTS", style: "Neutral" },
  { id: "V2", name: "Marcus (Google Male)", provider: "Google TTS", style: "Confident" },
  { id: "V3", name: "Priya (ElevenLabs Warm Female)", provider: "ElevenLabs", style: "Warm" },
  { id: "V4", name: "James (ElevenLabs Male)", provider: "ElevenLabs", style: "Professional" },
  { id: "V5", name: "Nova (Piper Offline)", provider: "Piper TTS", style: "Offline" }
];

export const SettingsView: React.FC<SettingsProps> = ({
  language,
  setLanguage,
  voiceId,
  setVoiceId,
  speechRate,
  setSpeechRate,
  speechPitch,
  setSpeechPitch,
  confidenceThreshold,
  setConfidenceThreshold,
  theme,
  setTheme
}) => {

  const handleThemeChange = (selectedTheme: string) => {
    setTheme(selectedTheme);
    const body = document.body;
    if (selectedTheme === 'light') {
      body.classList.add('light-theme');
    } else {
      body.classList.remove('light-theme');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px', maxWidth: '800px', margin: '0 auto', padding: '20px 0' }}>
      <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '2rem', marginBottom: '8px' }}>System Configuration</h2>
      <p style={{ color: 'var(--color-text-secondary)', marginTop: '-12px', marginBottom: '16px' }}>Configure translation modes, speech parameters, and workspace aesthetics.</p>
      
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h3 style={{ borderBottom: '1px solid var(--color-glass-border)', paddingBottom: '10px', fontSize: '1.2rem', color: 'var(--color-primary)' }}>Translation Engine</h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontWeight: '500', fontSize: '0.95rem' }}>Active Sign Language Mode</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            {["ISL", "ASL", "BSL"].map((lang) => (
              <button 
                key={lang}
                className={language === lang ? "btn-premium" : "btn-secondary"}
                onClick={() => setLanguage(lang)}
                style={{ padding: '14px', borderRadius: 'var(--border-radius-btn)', fontSize: '1rem' }}
              >
                {lang === "ISL" ? "🇮🇳 Indian Sign (ISL)" : lang === "ASL" ? "🇺🇸 American Sign (ASL)" : "🇬🇧 British Sign (BSL)"}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ fontWeight: '500', fontSize: '0.95rem' }}>Confidence Flagging Threshold</label>
            <span style={{ color: 'var(--color-primary)', fontWeight: '600' }}>{Math.round(confidenceThreshold * 100)}%</span>
          </div>
          <input 
            type="range"
            min="0.30"
            max="0.95"
            step="0.05"
            value={confidenceThreshold}
            onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--color-primary)' }}
          />
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Predictions scoring below this confidence will flag a warning to alert user.</span>
        </div>
      </div>

      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h3 style={{ borderBottom: '1px solid var(--color-glass-border)', paddingBottom: '10px', fontSize: '1.2rem', color: 'var(--color-primary)' }}>Text-to-Speech Settings</h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontWeight: '500', fontSize: '0.95rem' }}>Preferred TTS Voice</label>
          <select 
            value={voiceId}
            onChange={(e) => setVoiceId(e.target.value)}
            style={{
              padding: '12px',
              borderRadius: 'var(--border-radius-btn)',
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--color-text-primary)',
              border: '1px solid var(--color-glass-border)',
              outline: 'none',
              fontSize: '0.95rem'
            }}
          >
            {VOICES.map(v => (
              <option key={v.id} value={v.id} style={{ background: '#1e293b', color: '#fff' }}>
                {v.name} - [{v.provider}]
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <label style={{ fontWeight: '500', fontSize: '0.95rem' }}>Speech Rate</label>
              <span style={{ color: 'var(--color-primary)', fontWeight: '600' }}>{speechRate}x</span>
            </div>
            <input 
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={speechRate}
              onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--color-primary)' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <label style={{ fontWeight: '500', fontSize: '0.95rem' }}>Pitch Scale</label>
              <span style={{ color: 'var(--color-primary)', fontWeight: '600' }}>{speechPitch}x</span>
            </div>
            <input 
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={speechPitch}
              onChange={(e) => setSpeechPitch(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--color-primary)' }}
            />
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h3 style={{ borderBottom: '1px solid var(--color-glass-border)', paddingBottom: '10px', fontSize: '1.2rem', color: 'var(--color-primary)' }}>Interface Aesthetics</h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontWeight: '500', fontSize: '0.95rem' }}>Aesthetic Style Theme</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <button 
              className={theme === "dark" ? "btn-premium" : "btn-secondary"}
              onClick={() => handleThemeChange("dark")}
              style={{ padding: '14px', borderRadius: 'var(--border-radius-btn)' }}
            >
              🌙 Premium Dark (Glassmorphism)
            </button>
            <button 
              className={theme === "light" ? "btn-premium" : "btn-secondary"}
              onClick={() => handleThemeChange("light")}
              style={{ padding: '14px', borderRadius: 'var(--border-radius-btn)' }}
            >
              ☀️ Clean Light (Adaptive Gloss)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
