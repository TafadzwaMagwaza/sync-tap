import React, { useEffect, useRef } from 'react';
import '../styles/profile-3d.css';

const ParticleBackground: React.FC = () => {
  const particlesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Create additional dynamic particles
    const container = particlesRef.current;
    if (!container) return;

    const createParticle = () => {
      const particle = document.createElement('div');
      particle.className = 'particle';
      const size = Math.random() * 4 + 2;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.bottom = '0';
      particle.style.animationDuration = `${Math.random() * 10 + 15}s`;
      particle.style.animationDelay = `${Math.random() * 5}s`;
      container.appendChild(particle);

      setTimeout(() => {
        particle.remove();
      }, 25000);
    };

    const interval = setInterval(createParticle, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Animated Gradient Background */}
      <div className="animated-gradient-bg" />
      
      {/* Particle Container */}
      <div ref={particlesRef} className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Static particles */}
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              width: `${Math.random() * 4 + 2}px`,
              height: `${Math.random() * 4 + 2}px`,
            }}
          />
        ))}
      </div>
    </>
  );
};

export default ParticleBackground;