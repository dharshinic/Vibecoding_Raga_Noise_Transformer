import { useEffect, useRef } from 'react';

interface VisualizerProps {
  noiseLevel: number;
  isPlaying: boolean;
}

export const Visualizer: React.FC<VisualizerProps> = ({ noiseLevel, isPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let time = 0;

    const draw = () => {
      // Resize to match container
      canvas.width = canvas.parentElement?.clientWidth || 300;
      canvas.height = canvas.parentElement?.clientHeight || 300;

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const baseRadius = Math.min(centerX, centerY) * 0.3;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!isPlaying) {
        // Draw static beautiful circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 183, 3, 0.2)';
        ctx.lineWidth = 2;
        ctx.stroke();
        return;
      }

      time += 0.02 + (noiseLevel * 0.05);

      // Draw multiple pulsating rings based on noise level
      const numRings = 5;
      for (let i = 0; i < numRings; i++) {
        ctx.beginPath();
        
        // Calculate dynamic radius using sine waves and noise
        const noiseOffset = (noiseLevel * 50 * (i + 1));
        const waveOffset = Math.sin(time + (i * Math.PI / 2)) * 15;
        const radius = baseRadius + (i * 20) + noiseOffset + waveOffset;
        
        ctx.arc(centerX, centerY, Math.max(10, radius), 0, Math.PI * 2);
        
        // Color based on ring index and noise
        const alpha = Math.max(0.05, 0.6 - (i / numRings) - (noiseLevel * 0.2));
        ctx.strokeStyle = `rgba(255, 183, 3, ${alpha})`;
        ctx.lineWidth = 2 + (noiseLevel * 2);
        ctx.stroke();
      }

      // Draw inner core
      ctx.beginPath();
      const coreRadius = baseRadius * 0.8 + (Math.sin(time * 2) * 10 * noiseLevel);
      ctx.arc(centerX, centerY, coreRadius, 0, Math.PI * 2);
      
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, coreRadius);
      gradient.addColorStop(0, `rgba(255, 183, 3, ${0.4 + noiseLevel * 0.4})`);
      gradient.addColorStop(1, 'rgba(255, 183, 3, 0)');
      
      ctx.fillStyle = gradient;
      ctx.fill();

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [noiseLevel, isPlaying]);

  return (
    <div style={{ width: '100%', height: '100%', minHeight: '350px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
};
