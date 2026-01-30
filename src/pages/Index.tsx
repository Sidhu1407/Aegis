import { useEffect } from 'react';
import { AnimatedBackground } from '@/components/AnimatedBackground';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { MapSection } from '@/components/MapSection';
import { Dashboard } from '@/components/Dashboard';
import { AuthModal } from '@/components/AuthModal';
import { useStore } from '@/store/useStore';

const Index = () => {
  const { isMapExpanded, riskLevel, isAuthenticated } = useStore();
  
  // Lock scroll when map is expanded
  useEffect(() => {
    if (isMapExpanded) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMapExpanded]);

  // Apply storm theme class
  const isStormTheme = isAuthenticated && (riskLevel === 'HIGH' || riskLevel === 'CRITICAL');

  return (
    <div className={`relative min-h-screen ${isStormTheme ? 'theme-storm' : ''}`}>
      {/* Animated Background */}
      <AnimatedBackground />
      
      {/* Header */}
      <Header />
      
      {/* Main Content */}
      <main className="relative">
        {/* Hero Section with parallax */}
        <HeroSection />
        
        {/* Map Section with scroll-lock expansion */}
        <MapSection />
      </main>
      
      {/* Dashboard Overlay (appears when map expands) */}
      <Dashboard />
      
      {/* Auth Modal */}
      <AuthModal />
    </div>
  );
};

export default Index;
