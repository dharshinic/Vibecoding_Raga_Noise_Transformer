import { useState, useEffect, useRef } from 'react';
import { Play, Square, Mic, Clock, Activity } from 'lucide-react';
import { AudioEngine } from './audio/audioEngine';
import { Visualizer } from './components/Visualizer';

function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [noiseLevel, setNoiseLevel] = useState(0);
  const audioEngineRef = useRef<AudioEngine | null>(null);

  useEffect(() => {
    // Initialize AudioEngine on mount
    if (!audioEngineRef.current) {
      audioEngineRef.current = new AudioEngine();
      audioEngineRef.current.setOnNoiseUpdate(setNoiseLevel);
    }

    return () => {
      // Cleanup on unmount
      if (audioEngineRef.current) {
        audioEngineRef.current.stop();
      }
    };
  }, []);

  const handleStartStop = async () => {
    if (!audioEngineRef.current) return;

    if (isPlaying) {
      audioEngineRef.current.stop();
      setIsPlaying(false);
      setNoiseLevel(0);
    } else {
      await audioEngineRef.current.start();
      // Audio engine sets isPlaying to true internally if successful, we just reflect it
      setIsPlaying(audioEngineRef.current.getIsPlaying());
    }
  };

  const currentRaga = audioEngineRef.current?.getCurrentRaga();

  return (
    <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      <header style={{ padding: '2rem 0', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3.5rem', fontWeight: 600, letterSpacing: '-1px', marginBottom: '0.5rem', background: 'var(--accent-color)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Nada
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
          Transforming surrounding noise into meditative Indian Classical Ragas in real-time.
        </p>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyItems: 'center', gap: '2rem' }}>
        
        <div className="glass-panel" style={{ width: '100%', maxWidth: '800px', padding: '2.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', margin: 'auto' }}>
          
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
            <div className="flex-center" style={{ gap: '8px' }}>
              <Clock size={20} />
              <span>{currentRaga?.timeOfDay} Raga</span>
            </div>
            <div className="flex-center" style={{ gap: '8px' }}>
              <Activity size={20} />
              <span>Noise: {Math.round(noiseLevel * 100)}%</span>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--text-primary)', marginBottom: '0.5rem', fontWeight: 500 }}>
              Raga {currentRaga?.name}
            </h2>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', fontStyle: 'italic', maxWidth: '400px' }}>
              "{currentRaga?.description}"
            </p>
          </div>

          <div style={{ width: '100%', maxWidth: '450px', position: 'relative', marginBottom: '2rem' }}>
            <Visualizer noiseLevel={noiseLevel} isPlaying={isPlaying} />
          </div>

          <button 
            className="btn-primary" 
            onClick={handleStartStop}
            style={{ minWidth: '220px', padding: '16px 32px', fontSize: '1.2rem' }}
          >
            {isPlaying ? (
              <>
                <Square size={24} fill="currentColor" />
                Stop Journey
              </>
            ) : (
              <>
                <Play size={24} fill="currentColor" />
                Start Journey
              </>
            )}
          </button>
          
          {!isPlaying && (
            <p style={{ marginTop: '1.5rem', fontSize: '0.95rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Mic size={18} /> Microphone permission required
            </p>
          )}
          {isPlaying && (
            <p style={{ marginTop: '1.5rem', fontSize: '0.95rem', color: 'var(--accent-color)', display: 'flex', alignItems: 'center', gap: '6px' }} className="animate-pulse">
              <Mic size={18} /> Listening to surroundings...
            </p>
          )}

        </div>
      </main>
      
      <footer style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-secondary)', opacity: 0.6 }}>
        <p>Built with React & Tone.js</p>
      </footer>

    </div>
  );
}

export default App;
