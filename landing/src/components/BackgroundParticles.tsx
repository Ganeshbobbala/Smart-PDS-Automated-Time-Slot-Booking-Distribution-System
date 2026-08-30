import React, { useEffect, useRef } from 'react';

export const BackgroundParticles: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Disable background particles on mobile/tablet viewports to improve performance
    const isMobile = width < 768;
    if (isMobile) return;

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      alpha: number;
    }> = [];

    // Initialize nodes
    const particleCount = 45;
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 2 + 1,
        alpha: Math.random() * 0.5 + 0.2,
      });
    }

    // Static GovTech hubs to represent supply chain
    const hubs = [
      { name: 'Warehouse', x: width * 0.15, y: height * 0.2, label: '🌾 Warehouse Hub' },
      { name: 'DistCenter', x: width * 0.45, y: height * 0.6, label: '🚚 Dist. Center' },
      { name: 'FPS', x: width * 0.75, y: height * 0.35, label: '🏪 Fair Price Shop' },
    ];

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw background network paths
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.05)';
      ctx.lineWidth = 1;
      
      // Draw connection links between hub locations
      ctx.beginPath();
      ctx.moveTo(hubs[0].x, hubs[0].y);
      ctx.quadraticCurveTo(width * 0.3, height * 0.4, hubs[1].x, hubs[1].y);
      ctx.quadraticCurveTo(width * 0.6, height * 0.4, hubs[2].x, hubs[2].y);
      ctx.stroke();

      // Update and draw particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce boundaries
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.fillStyle = `rgba(34, 211, 238, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw connections between close particles
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.06)';
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw PDS supply chain hub rings (glowing pulse nodes)
      hubs.forEach((hub) => {
        const time = Date.now() * 0.001;
        const pulse = Math.sin(time + hub.x) * 4 + 8;
        
        ctx.fillStyle = 'rgba(37, 99, 235, 0.1)';
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, pulse + 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(34, 211, 238, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, pulse + 5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-0"
    />
  );
};

