import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { useMemo } from 'react';

export const AnimatedBackground = () => {
  const { riskLevel, isAuthenticated } = useStore();
  
  const isStormTheme = isAuthenticated && (riskLevel === 'HIGH' || riskLevel === 'CRITICAL');
  
  // Generate particles
  const particles = useMemo(() => 
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: Math.random() * 15,
      duration: 15 + Math.random() * 10,
      size: Math.random() * 4 + 2,
    })), []
  );

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Base gradient */}
      <motion.div
        className="absolute inset-0"
        animate={{
          background: isStormTheme
            ? 'linear-gradient(135deg, hsl(0 40% 10%) 0%, hsl(220 20% 6%) 50%, hsl(15 50% 8%) 100%)'
            : 'linear-gradient(135deg, hsl(199 89% 15%) 0%, hsl(220 20% 6%) 50%, hsl(174 50% 10%) 100%)',
        }}
        transition={{ duration: 1.5, ease: 'easeInOut' }}
      />
      
      {/* Animated gradient orbs */}
      <motion.div
        className="absolute top-0 left-0 w-[800px] h-[800px] rounded-full blur-[150px] opacity-30"
        animate={{
          background: isStormTheme
            ? 'radial-gradient(circle, hsl(0 84% 40%) 0%, transparent 70%)'
            : 'radial-gradient(circle, hsl(174 72% 40%) 0%, transparent 70%)',
          x: [0, 100, 0],
          y: [0, 50, 0],
        }}
        transition={{
          background: { duration: 1.5, ease: 'easeInOut' },
          x: { duration: 20, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 15, repeat: Infinity, ease: 'easeInOut' },
        }}
      />
      
      <motion.div
        className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full blur-[120px] opacity-20"
        animate={{
          background: isStormTheme
            ? 'radial-gradient(circle, hsl(15 90% 45%) 0%, transparent 70%)'
            : 'radial-gradient(circle, hsl(199 89% 48%) 0%, transparent 70%)',
          x: [0, -80, 0],
          y: [0, -60, 0],
        }}
        transition={{
          background: { duration: 1.5, ease: 'easeInOut' },
          x: { duration: 25, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 20, repeat: Infinity, ease: 'easeInOut' },
        }}
      />
      
      {/* Floating particles */}
      <div className="particles">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full"
            style={{
              left: particle.left,
              width: particle.size,
              height: particle.size,
              background: isStormTheme 
                ? 'hsl(0 84% 60% / 0.4)' 
                : 'hsl(174 72% 56% / 0.4)',
            }}
            animate={{
              y: [window.innerHeight, -100],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay,
              ease: 'linear',
            }}
          />
        ))}
      </div>
      
      {/* Noise texture overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
      
      {/* Vignette */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, hsl(220 20% 6% / 0.4) 100%)',
        }}
      />
    </div>
  );
};
