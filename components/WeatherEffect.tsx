
import React, { useMemo } from 'react';
import { WeatherType } from '../hooks/useWeather';

interface WeatherEffectProps {
  weather: WeatherType;
}

export const WeatherEffect: React.FC<WeatherEffectProps> = ({ weather }) => {
  // REDUCED PARTICLE COUNT TO 25 (from 60)
  const particles = useMemo(() => {
    return Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      animationDuration: Math.random() * 3 + 2, // 2-5s
      animationDelay: Math.random() * 5,
      opacity: Math.random() * 0.5 + 0.3,
      size: Math.random() * 4 + 2,
    }));
  }, []);

  if (weather === 'normal') return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[40] overflow-hidden">
      
      {/* SNOW EFFECT */}
      {weather === 'snow' && particles.map(p => (
        <div
          key={`snow-${p.id}`}
          className="snowflake rounded-full bg-slate-300 dark:bg-white blur-[0.5px] shadow-sm"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDuration: `${p.animationDuration}s`,
            animationDelay: `-${p.animationDelay}s`,
            opacity: p.opacity
          }}
        />
      ))}

      {/* RAIN EFFECT */}
      {weather === 'rain' && particles.map(p => (
        <div
          key={`rain-${p.id}`}
          className="raindrop"
          style={{
            left: `${p.left}%`,
            height: `${p.size * 3}px`, // Elongate for rain
            animationDuration: `${Math.max(0.5, p.animationDuration - 2)}s`, // Faster
            animationDelay: `-${p.animationDelay}s`,
            opacity: 0.6
          }}
        />
      ))}

      {/* SUNNY EFFECT (Warm Overlay) */}
      {weather === 'sunny' && (
        <div className="absolute inset-0 bg-gradient-to-tr from-yellow-500/20 via-orange-500/10 to-transparent mix-blend-overlay pointer-events-none animate-pulse">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-yellow-400/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
        </div>
      )}

      {/* COLD EFFECT (Blue Vignette) */}
      {weather === 'cold' && (
         <div className="absolute inset-0 bg-cyan-900/20 mix-blend-overlay pointer-events-none backdrop-brightness-95">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(173,216,230,0.3)_100%)]"></div>
         </div>
      )}

    </div>
  );
};
