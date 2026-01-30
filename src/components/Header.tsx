import { motion } from 'framer-motion';
import { User, Shield, LogOut } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export const Header = () => {
  const { user, isAuthenticated, setAuthModalOpen, logout, riskLevel } = useStore();

  const isStormTheme = isAuthenticated && (riskLevel === 'HIGH' || riskLevel === 'CRITICAL');

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        {/* Logo */}
        <motion.div 
          className="flex items-center gap-3"
          whileHover={{ scale: 1.02 }}
        >
          <div className={`relative p-2 rounded-xl ${isStormTheme ? 'glow-storm' : 'glow-calm'}`}>
            <Shield className={`w-8 h-8 ${isStormTheme ? 'text-storm-primary' : 'text-primary'}`} />
            <motion.div
              className={`absolute inset-0 rounded-xl ${isStormTheme ? 'bg-storm-primary/20' : 'bg-primary/20'}`}
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
          <span className="font-display text-2xl font-bold tracking-wider text-foreground">
            AEGIS
          </span>
        </motion.div>

        {/* Profile / Auth */}
        {isAuthenticated ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="glass-panel rounded-full p-2 h-auto hover:bg-white/10"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium text-foreground">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">{user?.region}</p>
                  </div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="glass-panel border-white/10 w-48">
              <div className="px-3 py-2">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.phone}</p>
                <p className="text-xs text-muted-foreground">PIN: {user?.pincode}</p>
              </div>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem 
                onClick={logout}
                className="text-destructive focus:text-destructive cursor-pointer"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button
            onClick={() => setAuthModalOpen(true)}
            className="glass-panel border-primary/30 hover:bg-primary/20 text-foreground gap-2"
            variant="outline"
          >
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">Register</span>
          </Button>
        )}
      </div>
    </motion.header>
  );
};
