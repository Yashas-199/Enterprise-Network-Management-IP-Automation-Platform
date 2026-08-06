import { useEffect, useRef } from 'react';

interface Dot {
  x: number;
  y: number;
  baseOpacity: number;
  phase: number;
  speed: number;
  size: number;
}

interface CanvasRevealEffectProps {
  dotColor?: string;
  dotDensity?: number;
  className?: string;
}

export default function CanvasRevealEffect({
  dotColor = '59,130,246',
  dotDensity = 45,
  className = ''
}: CanvasRevealEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    let animationFrameId = 0;
    let dots: Dot[] = [];
    let columns = 0;
    let rows = 0;
    let cellWidth = 0;
    let cellHeight = 0;

    const buildGrid = () => {
      const pixelRatio = window.devicePixelRatio || 1;
      canvas.width = Math.floor(window.innerWidth * pixelRatio);
      canvas.height = Math.floor(window.innerHeight * pixelRatio);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      columns = dotDensity;
      cellWidth = window.innerWidth / columns;
      rows = Math.ceil(window.innerHeight / cellWidth);
      cellHeight = cellWidth;

      dots = [];
      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const verticalFade = 1 - (row / rows) * 0.9;
          dots.push({
            x: column * cellWidth + cellWidth / 2,
            y: row * cellHeight + cellHeight / 2,
            baseOpacity: verticalFade * (0.18 + Math.random() * 0.55),
            phase: Math.random() * Math.PI * 2,
            speed: 0.006 + Math.random() * 0.015,
            size: 1 + Math.random() * 1.4
          });
        }
      }
    };

    const draw = () => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const background = context.createLinearGradient(0, 0, 0, window.innerHeight);
      background.addColorStop(0, 'rgba(4,14,40,1)');
      background.addColorStop(0.55, 'rgba(3,8,24,1)');
      background.addColorStop(1, 'rgba(5,5,5,1)');
      context.fillStyle = background;
      context.fillRect(0, 0, window.innerWidth, window.innerHeight);

      dots.forEach((dot) => {
        dot.phase += dot.speed;
        const pulse = 0.45 + 0.55 * Math.sin(dot.phase);
        const opacity = dot.baseOpacity * (0.45 + 0.55 * pulse);

        context.beginPath();
        context.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
        context.fillStyle = `rgba(${dotColor},${opacity})`;
        context.fill();
      });

      animationFrameId = window.requestAnimationFrame(draw);
    };

    buildGrid();
    draw();

    const handleResize = () => buildGrid();
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [dotColor, dotDensity]);

  return <canvas ref={canvasRef} className={`canvas-reveal ${className}`.trim()} aria-hidden="true" />;
}