import React, { useState } from 'react';

interface ISLSign {
  id: string;
  name: string;
  hindiName: string;
  category: "Greetings" | "Common" | "Numbers" | "Essentials";
  description: string;
  instructions: string;
  svgIcon: React.ReactNode;
}

// Pre-populate strictly with Indian Sign Language (ISL) classes and dynamic hand shapes
const ISL_DATASET: ISLSign[] = [
  {
    id: "isl_1",
    name: "Namaste",
    hindiName: "नमस्ते",
    category: "Greetings",
    description: "Standard formal Indian greeting meaning 'I bow to you'.",
    instructions: "Bring both palms together flat in front of the chest, fingers pointing upward, and bow your head slightly in reverence.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a4 4 0 0 0-4 4v2a4 4 0 0 0 8 0V6a4 4 0 0 0-4-4Z" />
        <path d="M6 18c0-3 3-4 6-4s6 1 6 4v2H6v-2Z" />
        <path d="M12 11v3" />
        <path d="M10 13h4" />
      </svg>
    )
  },
  {
    id: "isl_2",
    name: "Dhanyawaad",
    hindiName: "धन्यवाद",
    category: "Greetings",
    description: "Expression of gratitude meaning 'Thank you'.",
    instructions: "Start with your dominant flat hand fingers touching your lips, then move the hand downward and outward toward the listener in a graceful bowing gesture.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 11l2 2 4-4" />
      </svg>
    )
  },
  {
    id: "isl_3",
    name: "Kripya",
    hindiName: "कृपया",
    category: "Essentials",
    description: "Word used to make polite requests ('Please').",
    instructions: "Place your flat dominant hand flat against the center of your chest and move it in a circular clockwise motion twice.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 12h8" />
        <path d="M12 8v8" />
      </svg>
    )
  },
  {
    id: "isl_4",
    name: "Aap",
    hindiName: "आप",
    category: "Common",
    description: "Second-person respectful pronoun ('You').",
    instructions: "Point your dominant index finger directly forward toward the person you are communicating with, keeping your wrist relaxed.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 18l6-6-6-6" />
        <path d="M21 12H3" />
      </svg>
    )
  },
  {
    id: "isl_5",
    name: "Kaise",
    hindiName: "कैसे",
    category: "Common",
    description: "Question interrogative ('How').",
    instructions: "Bring both thumbs-up hands together at the knuckles, then roll them outward so that the palms end facing upward towards the sky.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    )
  },
  {
    id: "isl_6",
    name: "Acha",
    hindiName: "अच्छा",
    category: "Common",
    description: "Affirmative sign meaning 'Good' or 'Fine'.",
    instructions: "Form a thumbs-up gesture with your dominant hand and move it slightly forward in an asserting manner.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
      </svg>
    )
  },
  {
    id: "isl_7",
    name: "Haan",
    hindiName: "हाँ",
    category: "Essentials",
    description: "Affirmation meaning 'Yes'.",
    instructions: "Make an 'S' handshape with your fist and tilt it forward and backward from the wrist, mimicking a nodding head gesture.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    )
  },
  {
    id: "isl_8",
    name: "Nahi",
    hindiName: "नहीं",
    category: "Essentials",
    description: "Negative negation meaning 'No'.",
    instructions: "Extend your index, middle and thumb fingers outward, then pinch them together rapidly twice.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    )
  },
  {
    id: "isl_9",
    name: "Dost",
    hindiName: "दोस्त",
    category: "Common",
    description: "Social relationship representing 'Friend'.",
    instructions: "Interlock your dominant and non-dominant index fingers together twice, swapping which hand sits on top.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    )
  },
  {
    id: "isl_10",
    name: "Help",
    hindiName: "मदद",
    category: "Essentials",
    description: "Assistance request ('Help').",
    instructions: "Place your closed dominant fist with thumbs up resting on top of your flat open non-dominant palm, then lift both hands together up.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.5 16.5c-1.5 1.26-2 2.5-2 3.5 0 1 .5 1.5 1.5 1.5h16c1 0 1.5-.5 1.5-1.5 0-1-.5-2.24-2-3.5" />
        <path d="M12 2v10" />
        <path d="M8 6l4-4 4 4" />
      </svg>
    )
  },
  {
    id: "isl_11",
    name: "Ek (1)",
    hindiName: "एक (1)",
    category: "Numbers",
    description: "Indian Sign Language number 'One'.",
    instructions: "Raise your dominant hand, turn the palm facing towards you, and extend only your index finger upright.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 21h4" />
        <path d="M12 3v18" />
        <path d="M10 5l2-2" />
      </svg>
    )
  },
  {
    id: "isl_12",
    name: "Do (2)",
    hindiName: "दो (2)",
    category: "Numbers",
    description: "Indian Sign Language number 'Two'.",
    instructions: "Raise your dominant hand, turn the palm facing towards you, and extend your index and middle fingers upright in a V shape.",
    svgIcon: (
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 21h8" />
        <path d="M12 3v18" />
        <path d="M10 3v2" />
        <path d="M14 3v2" />
      </svg>
    )
  }
];

export const TrainingView: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [masteredList, setMasteredList] = useState<string[]>([]);
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);

  const toggleMastered = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid card flip when checking box
    if (masteredList.includes(id)) {
      setMasteredList(masteredList.filter(item => item !== id));
    } else {
      setMasteredList([...masteredList, id]);
    }
  };

  const handleCardClick = (id: string) => {
    setFlippedCardId(flippedCardId === id ? null : id);
  };

  const filteredSigns = ISL_DATASET.filter(sign => {
    const matchesCategory = activeCategory === "All" || sign.category === activeCategory;
    const matchesSearch = sign.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          sign.hindiName.includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  const categories = ["All", "Greetings", "Common", "Numbers", "Essentials"];
  const progressPercent = Math.round((masteredList.length / ISL_DATASET.length) * 100);

  return (
    <div style={{ padding: '10px 0' }}>
      {/* Hero Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '2rem', marginBottom: '8px' }}>ISL Vocabulary Flashcards</h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>Master Indian Sign Language gestures through interactive 3D flashcards.</p>
        </div>
        
        {/* Progress Card */}
        <div className="glass-panel" style={{ minWidth: '260px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--color-text-secondary)', fontWeight: '500' }}>Overall Mastery</span>
            <span style={{ color: 'var(--color-accent)', fontWeight: '600' }}>{masteredList.length} / {ISL_DATASET.length} Mastered</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))', borderRadius: '4px', transition: 'width 0.4s ease' }}></div>
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textAlign: 'right' }}>{progressPercent}% Complete</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', padding: '16px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px', maxWidth: '100%' }}>
          {categories.map(cat => (
            <button
              key={cat}
              className={activeCategory === cat ? "btn-premium" : "btn-secondary"}
              onClick={() => setActiveCategory(cat)}
              style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '0.85rem', whiteSpace: 'nowrap' }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: '250px', flex: '1', maxWidth: '400px' }}>
          <input
            type="text"
            placeholder="Search ISL vocabulary (English/Hindi)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 16px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--color-glass-border)',
              color: 'var(--color-text-primary)',
              outline: 'none',
              fontSize: '0.9rem'
            }}
          />
        </div>
      </div>

      {/* Grid of Flashcards */}
      {filteredSigns.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px' }}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.1rem' }}>No Indian Sign Language cards matched your filters.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
          {filteredSigns.map(sign => {
            const isFlipped = flippedCardId === sign.id;
            const isMastered = masteredList.includes(sign.id);

            return (
              <div 
                key={sign.id} 
                className={`flip-card ${isFlipped ? 'flipped' : ''}`}
                onClick={() => handleCardClick(sign.id)}
              >
                <div className="flip-card-inner">
                  {/* Card Front */}
                  <div className="flip-card-front">
                    <span style={{ 
                      alignSelf: 'flex-start',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid var(--color-glass-border)',
                      color: 'var(--color-primary)'
                    }}>
                      {sign.category}
                    </span>
                    
                    <div style={{ margin: '24px 0', color: 'var(--color-primary)' }}>
                      {sign.svgIcon}
                    </div>

                    <h3 style={{ fontSize: '1.5rem', marginBottom: '2px', fontFamily: 'Outfit, sans-serif' }}>
                      {sign.name}
                    </h3>
                    <span style={{ color: 'var(--color-text-secondary)', fontSize: '1.05rem', fontWeight: '500', marginBottom: '12px' }}>
                      ({sign.hindiName})
                    </span>

                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '0 8px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {sign.description}
                    </p>

                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>💡 Tap to view steps</span>
                      
                      <button 
                        onClick={(e) => toggleMastered(sign.id, e)}
                        style={{
                          background: isMastered ? 'rgba(16,185,129,0.15)' : 'transparent',
                          border: isMastered ? '1px solid var(--color-success)' : '1px solid var(--color-glass-border)',
                          color: isMastered ? 'var(--color-success)' : 'var(--color-text-secondary)',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          cursor: 'pointer',
                          fontWeight: '600',
                          transition: 'var(--transition-smooth)'
                        }}
                      >
                        {isMastered ? '✓ Mastered' : 'Mark Mastered'}
                      </button>
                    </div>
                  </div>

                  {/* Card Back */}
                  <div className="flip-card-back">
                    <span style={{ alignSelf: 'flex-start', fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-accent)' }}>
                      Execution Guide
                    </span>

                    <h4 style={{ fontSize: '1.3rem', margin: '14px 0 6px 0', fontFamily: 'Outfit, sans-serif' }}>
                      How to sign "{sign.name}"
                    </h4>
                    
                    <p style={{ 
                      color: 'var(--color-text-primary)', 
                      fontSize: '0.9rem', 
                      lineHeight: '1.6', 
                      textAlign: 'center', 
                      background: 'rgba(255,255,255,0.03)',
                      padding: '16px',
                      borderRadius: '8px',
                      border: '1px solid var(--color-glass-border)',
                      margin: '12px 0 20px 0'
                    }}>
                      {sign.instructions}
                    </p>

                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>↩ Tap to flip front</span>
                      
                      <button 
                        onClick={(e) => toggleMastered(sign.id, e)}
                        style={{
                          background: isMastered ? 'rgba(16,185,129,0.2)' : 'transparent',
                          border: isMastered ? '1px solid var(--color-success)' : '1px solid var(--color-glass-border)',
                          color: isMastered ? 'var(--color-success)' : 'var(--color-text-secondary)',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          cursor: 'pointer',
                          fontWeight: '600'
                        }}
                      >
                        {isMastered ? '✓ Mastered' : 'Mark Mastered'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
