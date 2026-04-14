import { useState, useCallback } from "react";
import { analyzeText } from "./detection";
import "./index.css";

function CircularProgress({ score, color, label }) {
  const radius = 70;
  const stroke = 8;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="circular-progress-container">
      <svg height={radius * 2} width={radius * 2} className="circular-progress">
        <circle
          stroke="#1e293b"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          style={{ strokeDashoffset, transition: "stroke-dashoffset 0.6s ease" }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className="progress-text">
        <span className="progress-score" style={{ color }}>{score}%</span>
        <span className="progress-label">{label}</span>
      </div>
    </div>
  );
}

function DetailBar({ label, value }) {
  return (
    <div className="detail-bar">
      <div className="detail-bar-header">
        <span className="detail-bar-label">{label}</span>
        <span className="detail-bar-value">{value}%</span>
      </div>
      <div className="detail-bar-track">
        <div
          className="detail-bar-fill"
          style={{
            width: `${value}%`,
            background:
              value < 25
                ? "#22c55e"
                : value < 50
                ? "#eab308"
                : value < 75
                ? "#f97316"
                : "#ef4444",
            transition: "width 0.5s ease",
          }}
        />
      </div>
    </div>
  );
}

function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const handleAnalyze = useCallback(() => {
    if (!text.trim()) return;
    setAnalyzing(true);
    setTimeout(() => {
      setResult(analyzeText(text));
      setAnalyzing(false);
    }, 800);
  }, [text]);

  const handleClear = () => {
    setText("");
    setResult(null);
  };

  const handlePaste = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      setText(clipText);
    } catch {
      // clipboard access denied
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="#6366f1" />
              <path
                d="M8 12h16M8 16h12M8 20h14"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="24" cy="20" r="4" fill="#a5b4fc" />
            </svg>
            <h1>AI Text Detector</h1>
          </div>
          <p className="subtitle">
            Analyze text to determine if it was written by AI or a human
          </p>
        </div>
      </header>

      <main className="main">
        <div className="input-section">
          <div className="textarea-header">
            <span className="textarea-title">Enter text to analyze</span>
            <div className="textarea-actions">
              <button className="btn-secondary" onClick={handlePaste}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
                Paste
              </button>
              <button className="btn-secondary" onClick={handleClear}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
                Clear
              </button>
            </div>
          </div>
          <textarea
            className="text-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type the text you want to analyze here... (minimum 50 characters for accurate results)"
            rows={10}
          />
          <div className="input-footer">
            <span className="word-count">
              {text.trim() ? text.trim().split(/\s+/).length : 0} words
            </span>
            <button
              className="btn-primary"
              onClick={handleAnalyze}
              disabled={!text.trim() || analyzing}
            >
              {analyzing ? (
                <>
                  <span className="spinner" />
                  Analyzing...
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  Detect AI
                </>
              )}
            </button>
          </div>
        </div>

        {result && (
          <div className="results-section">
            <div className="results-header">
              <h2>Analysis Results</h2>
              <span className="word-count-badge">{result.wordCount} words analyzed</span>
            </div>

            <div className="results-grid">
              <div className="score-card">
                <CircularProgress
                  score={result.score}
                  color={result.color}
                  label={result.label}
                />
                <div className="score-card-info">
                  <span className="verdict" style={{ color: result.color }}>
                    {result.label}
                  </span>
                  <span className="confidence">
                    {result.score}% probability of AI-generated content
                  </span>
                </div>
              </div>

              <div className="details-card">
                <h3>Detection Breakdown</h3>
                <div className="detail-bars">
                  <DetailBar label="AI Phrase Matches" value={result.details.phraseMatch} />
                  <DetailBar label="Sentence Uniformity" value={result.details.sentenceComplexity} />
                  <DetailBar label="Vocabulary Pattern" value={result.details.vocabularyRichness} />
                  <DetailBar label="Transition Density" value={result.details.transitionDensity} />
                  <DetailBar label="Word Length Avg" value={result.details.averageWordLength} />
                  <DetailBar label="Paragraph Uniformity" value={result.details.paragraphStructure} />
                  <DetailBar label="Repetition Pattern" value={result.details.repetitionPattern} />
                </div>

                {result.matchedPhrases.length > 0 && (
                  <div className="matched-phrases">
                    <h4>AI-like phrases detected</h4>
                    <div className="phrase-tags">
                      {result.matchedPhrases.map((phrase, i) => (
                        <span key={i} className="phrase-tag">
                          {phrase}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="disclaimer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>
                This tool uses heuristic analysis and is not 100% accurate. Results should be
                used as a guide, not as definitive proof.
              </span>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <span>AI Text Detector &mdash; Built with React</span>
      </footer>
    </div>
  );
}

export default App;
