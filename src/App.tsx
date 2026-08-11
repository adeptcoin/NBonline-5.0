import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ScreenId, TransitionType } from './types';
import { LandingScreen } from './components/LandingScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { LabsScreen } from './components/LabsScreen';
import { MonacoIDE } from './components/MonacoIDE';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('landing');
  const [transition, setTransition] = useState<TransitionType>('push');

  const handleNavigate = (screen: ScreenId, transType: TransitionType = 'push') => {
    setTransition(transType);
    setCurrentScreen(screen);
  };

  const getVariants = () => {
    switch (transition) {
      case 'push':
        return {
          initial: { x: '100%', opacity: 1 },
          animate: { x: '0%', opacity: 1 },
          exit: { x: '-30%', opacity: 0.8 },
        };
      case 'push_back':
        return {
          initial: { x: '-100%', opacity: 1 },
          animate: { x: '0%', opacity: 1 },
          exit: { x: '30%', opacity: 0.8 },
        };
      case 'slide_up':
        return {
          initial: { y: '100%', opacity: 1 },
          animate: { y: '0%', opacity: 1 },
          exit: { y: '-100%', opacity: 0.8 },
        };
      default:
        return {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          exit: { opacity: 0 },
        };
    }
  };

  const variants = getVariants();

  return (
    <div className="relative w-full h-screen overflow-x-hidden bg-[#0b1326]">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial={variants.initial}
          animate={variants.animate}
          exit={variants.exit}
          transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
          className="w-full min-h-screen"
        >
          {currentScreen === 'landing' && <LandingScreen onNavigate={handleNavigate} />}
          {currentScreen === 'settings' && <SettingsScreen onNavigate={handleNavigate} />}
          {currentScreen === 'loading' && <LoadingScreen onNavigate={handleNavigate} />}
          {currentScreen === 'labs' && <LabsScreen onNavigate={handleNavigate} />}
          {currentScreen === 'ide' && <MonacoIDE onNavigate={handleNavigate} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
