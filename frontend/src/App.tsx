import React, { useState } from 'react';
import { TranslateView } from './components/TranslateView';
import { TrainingView } from './components/TrainingView';
import { DashboardView } from './components/DashboardView';
import { SettingsView } from './components/SettingsView';

function App() {
  const [activeTab, setActiveTab] = useState<string>("translate");
  
  // Global configured variables passed down to children modules
  const [language, setLanguage] = useState<string>("ISL");
  const [voiceId, setVoiceId] = useState<string>("V1");
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [speechPitch, setSpeechPitch] = useState<number>(1.0);
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(0.60);
  const [theme, setTheme] = useState<string>("dark");

  const renderTabContent = () => {
    switch (activeTab) {
      case "translate":
        return (
          <TranslateView 
            language={language}
            voiceId={voiceId}
            speechRate={speechRate}
            speechPitch={speechPitch}
            confidenceThreshold={confidenceThreshold}
          />
        );
      case "training":
        return <TrainingView />;
      case "dashboard":
        return <DashboardView />;
      case "settings":
        return (
          <SettingsView 
            language={language}
            setLanguage={setLanguage}
            voiceId={voiceId}
            setVoiceId={setVoiceId}
            speechRate={speechRate}
            setSpeechRate={setSpeechRate}
            speechPitch={speechPitch}
            setSpeechPitch={setSpeechPitch}
            confidenceThreshold={confidenceThreshold}
            setConfidenceThreshold={setConfidenceThreshold}
            theme={theme}
            setTheme={setTheme}
          />
        );
      default:
        return <TranslateView language={language} voiceId={voiceId} speechRate={speechRate} speechPitch={speechPitch} confidenceThreshold={confidenceThreshold} />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Premium Glass Header Navigation */}
      <header className="nav-container">
        <div className="brand-logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
            <line x1="12" y1="19" x2="12" y2="22" />
          </svg>
          <span style={{ fontFamily: 'Outfit, sans-serif' }}>Antigravity Sign Translator</span>
        </div>
        
        <nav className="tabs-wrapper">
          <button 
            className={`nav-tab ${activeTab === 'translate' ? 'active' : ''}`}
            onClick={() => setActiveTab('translate')}
          >
            🎥 Translate Feed
          </button>
          <button 
            className={`nav-tab ${activeTab === 'training' ? 'active' : ''}`}
            onClick={() => setActiveTab('training')}
          >
            📖 ISL Flashcards
          </button>
          <button 
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Diagnostics Telemetry
          </button>
          <button 
            className={`nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            ⚙️ Settings
          </button>
        </nav>
      </header>

      {/* Main Workspace Wrapper */}
      <main style={{ flex: '1', padding: '40px', maxWidth: '1440px', width: '100%', margin: '0 auto' }}>
        {renderTabContent()}
      </main>

      {/* Footer Branding */}
      <footer style={{ 
        padding: '24px 40px', 
        textAlign: 'center', 
        borderTop: '1px solid var(--color-glass-border)',
        fontSize: '0.85rem',
        color: 'var(--color-text-muted)',
        marginTop: 'auto'
      }}>
        <p>© 2026 Antigravity Research Lab. Generated in accordance with peer-reviewed publication accessibility standards.</p>
      </footer>
    </div>
  );
}

export default App;
