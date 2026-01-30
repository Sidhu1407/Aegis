import { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { useStore, getCoordinatesFromPincode } from '@/store/useStore';
import { supabase } from '@/integrations/supabase/client';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

export const MapSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapboxToken, setMapboxToken] = useState<string | null>(null);
  
  const { isAuthenticated, user, alerts, safeZones, isMapExpanded, setMapExpanded, riskLevel } = useStore();
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'start center'],
  });

  // Trigger expansion when map reaches center of viewport
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (latest >= 0.8 && !isMapExpanded) {
      setMapExpanded(true);
    }
  });

  // Map dimensions animation
  const width = useTransform(
    scrollYProgress,
    [0.3, 0.8],
    ['80%', '100%']
  );
  
  const height = useTransform(
    scrollYProgress,
    [0.3, 0.8],
    ['60vh', '100vh']
  );
  
  const borderRadius = useTransform(
    scrollYProgress,
    [0.3, 0.8],
    [24, 0]
  );

  const isStormTheme = isAuthenticated && (riskLevel === 'HIGH' || riskLevel === 'CRITICAL');

  // Fetch Mapbox token
  useEffect(() => {
    const fetchToken = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('get-mapbox-token');
        if (error) {
          console.error('Error fetching Mapbox token:', error);
          return;
        }
        if (data?.token) {
          setMapboxToken(data.token);
        }
      } catch (err) {
        console.error('Failed to fetch Mapbox token:', err);
      }
    };
    fetchToken();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current || !mapboxToken) return;

    mapboxgl.accessToken = mapboxToken;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [78.9629, 20.5937], // Center of India
      zoom: 4,
      pitch: 45,
      bearing: -10,
    });

    map.on('load', () => {
      setMapLoaded(true);
      
      // Add atmosphere
      map.setFog({
        color: isStormTheme ? 'rgb(40, 20, 20)' : 'rgb(20, 30, 40)',
        'high-color': isStormTheme ? 'rgb(80, 30, 30)' : 'rgb(30, 50, 70)',
        'horizon-blend': 0.1,
        'space-color': 'rgb(10, 10, 15)',
        'star-intensity': 0.5,
      });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [mapboxToken]);

  // Update map when user logs in
  useEffect(() => {
    if (!mapRef.current || !mapLoaded || !isAuthenticated || !user) return;

    const coords = getCoordinatesFromPincode(user.pincode);
    
    // Fly to user location
    mapRef.current.flyTo({
      center: [coords.lng, coords.lat],
      zoom: 12,
      pitch: 60,
      bearing: 20,
      duration: 2000,
      essential: true,
    });

    // Clear existing markers
    const existingMarkers = document.querySelectorAll('.mapboxgl-marker');
    existingMarkers.forEach(m => m.remove());

    // Add user location marker
    const userEl = document.createElement('div');
    userEl.className = 'relative';
    userEl.innerHTML = `
      <div class="w-6 h-6 bg-primary rounded-full border-2 border-white shadow-lg"></div>
      <div class="absolute inset-0 w-6 h-6 bg-primary/50 rounded-full animate-ping"></div>
    `;
    new mapboxgl.Marker(userEl)
      .setLngLat([coords.lng, coords.lat])
      .addTo(mapRef.current);

    // Add alert markers
    alerts.forEach((alert) => {
      const el = document.createElement('div');
      const color = alert.alertLevel === 'HIGH' ? '#ef4444' : 
                    alert.alertLevel === 'MEDIUM' ? '#eab308' : '#22c55e';
      el.innerHTML = `
        <div class="w-8 h-8 rounded-full flex items-center justify-center" style="background: ${color}">
          <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
      `;
      
      new mapboxgl.Marker(el)
        .setLngLat([alert.lng, alert.lat])
        .setPopup(new mapboxgl.Popup().setHTML(`
          <div class="p-2">
            <p class="font-semibold">${alert.alertLevel} Alert</p>
            <p class="text-sm">${alert.message}</p>
          </div>
        `))
        .addTo(mapRef.current!);
    });

    // Add safe zone markers
    safeZones.forEach((zone) => {
      const el = document.createElement('div');
      el.innerHTML = `
        <div class="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg">
          <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </div>
      `;
      
      new mapboxgl.Marker(el)
        .setLngLat([zone.lng, zone.lat])
        .setPopup(new mapboxgl.Popup().setHTML(`
          <div class="p-2">
            <p class="font-semibold">${zone.name}</p>
            <p class="text-sm">Capacity: ${zone.capacity}</p>
          </div>
        `))
        .addTo(mapRef.current!);
    });

  }, [mapLoaded, isAuthenticated, user, alerts, safeZones]);

  return (
    <div ref={containerRef} className="relative min-h-[150vh]">
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
        <motion.div
          className="relative overflow-hidden"
          style={{
            width: isMapExpanded ? '100vw' : width,
            height: isMapExpanded ? '100vh' : height,
            borderRadius: isMapExpanded ? 0 : borderRadius,
          }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
        >
          {/* Map container */}
          <div
            ref={mapContainerRef}
            className="absolute inset-0 w-full h-full"
          />
          
          {/* Glass overlay with map label (before expansion) */}
          {!isMapExpanded && (
            <motion.div
              className="absolute inset-0 glass-panel flex items-center justify-center pointer-events-none"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <div className="text-center">
                <h2 className="font-display text-3xl font-bold text-foreground mb-2">
                  TACTICAL MAP
                </h2>
                <p className="text-muted-foreground">
                  {isAuthenticated ? 'Personalized view loading...' : 'Global overview'}
                </p>
              </div>
            </motion.div>
          )}
          
          {/* Glow border */}
          {!isMapExpanded && (
            <div 
              className={`absolute inset-0 rounded-3xl pointer-events-none ${
                isStormTheme ? 'shadow-[inset_0_0_60px_hsl(0_84%_60%/0.2)]' : 'shadow-[inset_0_0_60px_hsl(174_72%_56%/0.2)]'
              }`}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};
