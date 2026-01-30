import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Shield, Phone, MapPin, Users, Droplets } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export const Dashboard = () => {
  const { 
    isMapExpanded, 
    isAuthenticated, 
    riskLevel, 
    safetyStatus, 
    setSafetyStatus, 
    triggerSOS,
    isLoading,
    alerts,
    user,
  } = useStore();

  const handleSOS = async () => {
    await triggerSOS();
    toast.error('SOS Signal Sent!', {
      description: 'Emergency services have been notified. Help is on the way.',
    });
  };

  const handleSafetyToggle = (status: 'SAFE' | 'NEED_HELP') => {
    setSafetyStatus(status);
    if (status === 'SAFE') {
      toast.success('Status Updated', {
        description: 'You have marked yourself as safe.',
      });
    }
  };

  const getRiskBadgeClass = () => {
    switch (riskLevel) {
      case 'LOW': return 'bg-risk-low/20 text-risk-low border-risk-low/30';
      case 'MEDIUM': return 'bg-risk-medium/20 text-risk-medium border-risk-medium/30';
      case 'HIGH': return 'bg-risk-high/20 text-risk-high border-risk-high/30';
      case 'CRITICAL': return 'bg-risk-critical/20 text-risk-critical border-risk-critical/30';
      default: return 'bg-primary/20 text-primary border-primary/30';
    }
  };

  return (
    <AnimatePresence>
      {isMapExpanded && (
        <>
          {/* Bottom Control Panel */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-40 p-4 md:p-6"
            initial={{ y: 200, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 200, opacity: 0 }}
            transition={{ delay: 0.3, duration: 0.5, ease: 'easeOut' }}
          >
            <div className="max-w-5xl mx-auto glass-panel rounded-2xl p-4 md:p-6">
              <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-stretch md:items-center justify-between">
                
                {/* Risk Cards */}
                <div className="flex gap-3 overflow-x-auto no-scrollbar">
                  {/* Current Risk */}
                  <div className={`flex-shrink-0 px-4 py-3 rounded-xl border ${getRiskBadgeClass()}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-xs uppercase tracking-wider">Risk Level</span>
                    </div>
                    <p className="font-display font-bold text-lg">{riskLevel}</p>
                  </div>

                  {/* Active Alerts */}
                  <div className="flex-shrink-0 px-4 py-3 rounded-xl border border-white/10 bg-white/5">
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs uppercase tracking-wider text-muted-foreground">Alerts</span>
                    </div>
                    <p className="font-display font-bold text-lg text-foreground">{alerts.length}</p>
                  </div>

                  {/* Weather */}
                  <div className="flex-shrink-0 px-4 py-3 rounded-xl border border-white/10 bg-white/5">
                    <div className="flex items-center gap-2 mb-1">
                      <Droplets className="w-4 h-4 text-calm-secondary" />
                      <span className="text-xs uppercase tracking-wider text-muted-foreground">Rainfall</span>
                    </div>
                    <p className="font-display font-bold text-lg text-foreground">12mm</p>
                  </div>
                </div>

                {/* Safety Status Toggle */}
                {isAuthenticated && (
                  <div className="flex gap-2">
                    <Button
                      variant={safetyStatus === 'SAFE' ? 'default' : 'outline'}
                      className={`gap-2 ${
                        safetyStatus === 'SAFE' 
                          ? 'bg-risk-low hover:bg-risk-low/90 text-background' 
                          : 'border-risk-low/30 text-risk-low hover:bg-risk-low/10'
                      }`}
                      onClick={() => handleSafetyToggle('SAFE')}
                    >
                      <Shield className="w-4 h-4" />
                      I'm Safe
                    </Button>
                    <Button
                      variant={safetyStatus === 'NEED_HELP' ? 'default' : 'outline'}
                      className={`gap-2 ${
                        safetyStatus === 'NEED_HELP' 
                          ? 'bg-risk-medium hover:bg-risk-medium/90 text-background' 
                          : 'border-risk-medium/30 text-risk-medium hover:bg-risk-medium/10'
                      }`}
                      onClick={() => handleSafetyToggle('NEED_HELP')}
                    >
                      <Users className="w-4 h-4" />
                      Need Help
                    </Button>
                  </div>
                )}

                {/* Location Info */}
                {isAuthenticated && user && (
                  <div className="hidden lg:flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{user.region} • PIN {user.pincode}</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Floating SOS Button */}
          <motion.div
            className="fixed bottom-32 md:bottom-28 right-4 md:right-8 z-50"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
          >
            <Button
              onClick={handleSOS}
              disabled={isLoading}
              className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-destructive hover:bg-destructive/90 sos-pulse flex flex-col items-center justify-center gap-1 p-0"
            >
              <Phone className="w-6 h-6 md:w-8 md:h-8" />
              <span className="text-xs font-bold">SOS</span>
            </Button>
          </motion.div>

          {/* Legend */}
          <motion.div
            className="fixed top-24 left-4 md:left-8 z-40"
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -100, opacity: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="glass-panel rounded-xl p-4 space-y-3">
              <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Legend</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-sm">Your Location</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-risk-high" />
                  <span className="text-sm">Alert Zone</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-emerald-500" />
                  <span className="text-sm">Safe Zone</span>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
