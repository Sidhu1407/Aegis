import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type SafetyStatus = 'SAFE' | 'NEED_HELP' | 'UNKNOWN';

interface User {
  id: string;
  name: string;
  phone: string;
  pincode: string;
  region: string;
}

interface Alert {
  id: string;
  message: string;
  alertLevel: RiskLevel;
  lat: number;
  lng: number;
  timestamp: Date;
}

interface SafeZone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  capacity: number;
}

interface AegisState {
  // User
  user: User | null;
  isAuthenticated: boolean;
  
  // Risk Data
  riskLevel: RiskLevel;
  riskMessage: string;
  
  // Safety Status
  safetyStatus: SafetyStatus;
  
  // Alerts & Safe Zones
  alerts: Alert[];
  safeZones: SafeZone[];
  
  // UI State
  isMapExpanded: boolean;
  isAuthModalOpen: boolean;
  isLoading: boolean;
  
  // Actions
  login: (user: Omit<User, 'id' | 'region'>) => void;
  logout: () => void;
  setRiskLevel: (level: RiskLevel, message?: string) => void;
  setSafetyStatus: (status: SafetyStatus) => void;
  setAlerts: (alerts: Alert[]) => void;
  setSafeZones: (zones: SafeZone[]) => void;
  setMapExpanded: (expanded: boolean) => void;
  setAuthModalOpen: (open: boolean) => void;
  setLoading: (loading: boolean) => void;
  triggerSOS: () => Promise<void>;
}

// Generate region from pincode (mock)
const getRegionFromPincode = (pincode: string): string => {
  const firstDigit = pincode.charAt(0);
  const regions: Record<string, string> = {
    '1': 'Delhi NCR',
    '2': 'Haryana',
    '3': 'Punjab',
    '4': 'Maharashtra',
    '5': 'Karnataka',
    '6': 'Tamil Nadu',
    '7': 'West Bengal',
    '8': 'Rajasthan',
    '9': 'Gujarat',
    '0': 'Andhra Pradesh',
  };
  return regions[firstDigit] || 'Unknown Region';
};

// Mock coordinates based on pincode
export const getCoordinatesFromPincode = (pincode: string): { lat: number; lng: number } => {
  const firstDigit = pincode.charAt(0);
  const coords: Record<string, { lat: number; lng: number }> = {
    '1': { lat: 28.6139, lng: 77.2090 }, // Delhi
    '2': { lat: 29.0588, lng: 76.0856 }, // Haryana
    '3': { lat: 31.1471, lng: 75.3412 }, // Punjab
    '4': { lat: 19.0760, lng: 72.8777 }, // Maharashtra
    '5': { lat: 12.9716, lng: 77.5946 }, // Karnataka
    '6': { lat: 13.0827, lng: 80.2707 }, // Tamil Nadu
    '7': { lat: 22.5726, lng: 88.3639 }, // West Bengal
    '8': { lat: 26.9124, lng: 75.7873 }, // Rajasthan
    '9': { lat: 23.0225, lng: 72.5714 }, // Gujarat
    '0': { lat: 17.3850, lng: 78.4867 }, // Andhra Pradesh
  };
  return coords[firstDigit] || { lat: 20.5937, lng: 78.9629 }; // Center of India
};

export const useStore = create<AegisState>()(
  persist(
    (set, get) => ({
      // Initial State
      user: null,
      isAuthenticated: false,
      riskLevel: 'LOW',
      riskMessage: 'All systems normal. No immediate threats detected.',
      safetyStatus: 'UNKNOWN',
      alerts: [],
      safeZones: [],
      isMapExpanded: false,
      isAuthModalOpen: false,
      isLoading: false,

      // Actions
      login: (userData) => {
        const user: User = {
          id: `user_${Date.now()}`,
          name: userData.name,
          phone: userData.phone,
          pincode: userData.pincode,
          region: getRegionFromPincode(userData.pincode),
        };
        
        // Simulate fetching risk data for user's region
        const mockRiskLevels: RiskLevel[] = ['LOW', 'MEDIUM', 'HIGH'];
        const randomRisk = mockRiskLevels[Math.floor(Math.random() * mockRiskLevels.length)];
        
        const riskMessages: Record<RiskLevel, string> = {
          LOW: 'All systems normal. No immediate threats detected.',
          MEDIUM: 'Moderate weather conditions. Stay alert for updates.',
          HIGH: 'Severe weather warning. Take precautionary measures.',
          CRITICAL: 'EMERGENCY: Immediate evacuation recommended.',
        };
        
        // Generate mock alerts near user
        const userCoords = getCoordinatesFromPincode(userData.pincode);
        const mockAlerts: Alert[] = [
          {
            id: '1',
            message: 'Flash flood warning in low-lying areas',
            alertLevel: 'HIGH',
            lat: userCoords.lat + 0.02,
            lng: userCoords.lng - 0.01,
            timestamp: new Date(),
          },
          {
            id: '2',
            message: 'Road closure on Highway 7',
            alertLevel: 'MEDIUM',
            lat: userCoords.lat - 0.015,
            lng: userCoords.lng + 0.02,
            timestamp: new Date(),
          },
        ];
        
        const mockSafeZones: SafeZone[] = [
          {
            id: '1',
            name: 'Government Shelter A',
            lat: userCoords.lat + 0.01,
            lng: userCoords.lng + 0.01,
            capacity: 500,
          },
          {
            id: '2',
            name: 'Community Center',
            lat: userCoords.lat - 0.008,
            lng: userCoords.lng - 0.015,
            capacity: 200,
          },
        ];
        
        set({
          user,
          isAuthenticated: true,
          riskLevel: randomRisk,
          riskMessage: riskMessages[randomRisk],
          alerts: mockAlerts,
          safeZones: mockSafeZones,
          isAuthModalOpen: false,
        });
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          riskLevel: 'LOW',
          riskMessage: 'All systems normal. No immediate threats detected.',
          safetyStatus: 'UNKNOWN',
          alerts: [],
          safeZones: [],
        });
      },

      setRiskLevel: (level, message) => {
        const defaultMessages: Record<RiskLevel, string> = {
          LOW: 'All systems normal. No immediate threats detected.',
          MEDIUM: 'Moderate weather conditions. Stay alert for updates.',
          HIGH: 'Severe weather warning. Take precautionary measures.',
          CRITICAL: 'EMERGENCY: Immediate evacuation recommended.',
        };
        set({ riskLevel: level, riskMessage: message || defaultMessages[level] });
      },

      setSafetyStatus: (status) => set({ safetyStatus: status }),

      setAlerts: (alerts) => set({ alerts }),

      setSafeZones: (zones) => set({ safeZones: zones }),

      setMapExpanded: (expanded) => set({ isMapExpanded: expanded }),

      setAuthModalOpen: (open) => set({ isAuthModalOpen: open }),

      setLoading: (loading) => set({ isLoading: loading }),

      triggerSOS: async () => {
        const { user } = get();
        set({ isLoading: true });
        
        // Simulate SOS API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        
        console.log('SOS triggered for user:', user?.id || 'guest');
        
        set({ 
          isLoading: false,
          safetyStatus: 'NEED_HELP',
        });
        
        // In real app: POST /api/sos
      },
    }),
    {
      name: 'aegis-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
