import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown, AlertTriangle, Shield, Activity } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useRef } from 'react';

export const HeroSection = () => {
  const { riskLevel, riskMessage, isAuthenticated, user } = useStore();
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, -100]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.9]);

  const isStormTheme = isAuthenticated && (riskLevel === 'HIGH' || riskLevel === 'CRITICAL');
  
  const getRiskColor = () => {
    switch (riskLevel) {
      case 'LOW': return 'text-risk-low';
      case 'MEDIUM': return 'text-risk-medium';
      case 'HIGH': return 'text-risk-high';
      case 'CRITICAL': return 'text-risk-critical';
      default: return 'text-primary';
    }
  };

  const getRiskIcon = () => {
    switch (riskLevel) {
      case 'HIGH':
      case 'CRITICAL':
        return <AlertTriangle className="w-6 h-6" />;
      case 'MEDIUM':
        return <Activity className="w-6 h-6" />;
      default:
        return <Shield className="w-6 h-6" />;
    }
  };

  return (
    <div ref={containerRef} className="relative min-h-screen flex items-center justify-center">
      <motion.div
        className="text-center px-6 max-w-4xl mx-auto"
        style={{ opacity, y, scale }}
      >
        {/* Status Badge */}
        <motion.div
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel mb-8 ${getRiskColor()}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {getRiskIcon()}
          <span className="font-medium">
            {isAuthenticated ? `${user?.region} Status: ${riskLevel}` : 'Guest Mode'}
          </span>
        </motion.div>

        {/* Main Heading */}
        <motion.h1
          className={`font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6 ${
            isStormTheme ? 'text-glow-storm' : 'text-glow'
          }`}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
        {isStormTheme ? (
            <>
              <span className="text-storm-primary">AEGIS</span>
              <br />
              <span className="text-foreground">ALERT</span>
            </>
          ) : (
            <>
              <span className="text-foreground">AEGIS</span>
              <br />
              <span className="text-primary">SHIELD</span>
            </>
          )}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          {riskMessage}
        </motion.p>

        {/* Stats Grid */}
        {isAuthenticated && (
          <motion.div
            className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            {[
              { label: 'Alerts', value: '2', active: riskLevel !== 'LOW' },
              { label: 'Safe Zones', value: '5', active: true },
              { label: 'Response', value: '2m', active: true },
            ].map((stat, i) => (
              <div key={i} className="glass-panel rounded-xl p-4">
                <p className={`font-display text-2xl font-bold ${stat.active ? 'text-primary' : 'text-muted-foreground'}`}>
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        )}

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <span className="text-sm text-muted-foreground uppercase tracking-widest">
            Explore Map
          </span>
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="w-6 h-6 text-primary" />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Radar animation */}
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 pointer-events-none">
        <motion.div
          className={`w-64 h-64 rounded-full border ${isStormTheme ? 'border-storm-primary/30' : 'border-primary/30'}`}
          animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeOut' }}
        />
        <motion.div
          className={`absolute inset-0 w-64 h-64 rounded-full border ${isStormTheme ? 'border-storm-primary/30' : 'border-primary/30'}`}
          animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeOut', delay: 1 }}
        />
        <motion.div
          className={`absolute inset-0 w-64 h-64 rounded-full border ${isStormTheme ? 'border-storm-primary/30' : 'border-primary/30'}`}
          animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeOut', delay: 2 }}
        />
      </div>
    </div>
  );
};
