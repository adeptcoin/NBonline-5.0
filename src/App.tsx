import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ScreenId, TransitionType } from './types';
import { LandingScreen } from './components/LandingScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { LabsScreen } from './components/LabsScreen';
import { MonacoIDE } from './components/MonacoIDE';
import { NotebookScreen } from './components/NotebookScreen';
import { PrivacyPolicyScreen } from './components/PrivacyPolicyScreen';
import { TermsOfServiceScreen } from './components/TermsOfServiceScreen';
import { HubScreen } from './components/HubScreen';
import { FilesScreen } from './components/FilesScreen';
import { TemplatesScreen } from './components/TemplatesScreen';
import { DataProfilerScreen } from './components/DataProfilerScreen';
import { PresentationScreen } from './components/PresentationScreen';
import { SnapshotHistoryScreen } from './components/SnapshotHistoryScreen';
import { PipHubScreen } from './components/PipHubScreen';
import { FaqScreen } from './components/FaqScreen';
import { TerminalShellScreen } from './components/TerminalShellScreen';
import { ChangelogScreen } from './components/ChangelogScreen';
import { DesktopScreen } from './components/desktop/DesktopScreen';
import { swManager } from './lib/swManager';
import { aiBackgroundPreloader } from './lib/aiBackgroundPreloader';
import { UpdateNotificationToast } from './components/UpdateNotificationToast';
import { StorageConsentBanner } from './components/StorageConsentBanner';

export default function App() {
  const [hasStorageConsent, setHasStorageConsent] = useState(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem('nbonline_storage_consent') === 'agreed';
    } catch {
      return false;
    }
  });

  const handleAgreeStorage = useCallback(() => {
    try {
      localStorage.setItem('nbonline_storage_consent', 'agreed');
    } catch (e) {
      console.error("Storage consent write error:", e);
    }
    setHasStorageConsent(true);
  }, []);

  // Convert URL pathname to ScreenId
  const getScreenFromPath = (path: string): ScreenId => {
    const cleanPath = path.toLowerCase().replace(/\/$/, '');
    if (cleanPath === '/notebook' || cleanPath === '/notebook.html') return 'notebook';
    if (cleanPath === '/files' || cleanPath === '/files.html') return 'files';
    if (cleanPath === '/templates' || cleanPath === '/templates.html') return 'templates';
    if (cleanPath === '/profiler' || cleanPath === '/profiler.html' || cleanPath === '/data') return 'profiler';
    if (cleanPath === '/presentation' || cleanPath === '/presentation.html' || cleanPath === '/slides') return 'presentation';
    if (cleanPath === '/history' || cleanPath === '/history.html' || cleanPath === '/snapshots') return 'history';
    if (cleanPath === '/pip' || cleanPath === '/pip.html' || cleanPath === '/packages') return 'pip';
    if (cleanPath === '/faq' || cleanPath === '/faq.html' || cleanPath === '/faqs' || cleanPath === '/qa' || cleanPath === '/questions' || cleanPath === '/help' || cleanPath === '/chatbot') return 'faq';
    if (cleanPath === '/privacy-policy' || cleanPath === '/privacy-policy.html' || cleanPath === '/privacy') return 'privacy';
    if (cleanPath === '/termsofservice' || cleanPath === '/termsofservice.html' || cleanPath === '/terms' || cleanPath === '/terms-of-service') return 'terms';
    if (cleanPath === '/hub' || cleanPath === '/index-1.html' || cleanPath === '/versions') return 'hub';
    if (cleanPath === '/editor' || cleanPath === '/ide' || cleanPath === '/workspace') return 'ide';
    if (cleanPath === '/desktop' || cleanPath === '/os' || cleanPath === '/windows' || cleanPath === '/desktop.html') return 'desktop';
    if (cleanPath === '/terminal' || cleanPath === '/shell' || cleanPath === '/cli' || cleanPath === '/terminal.html') return 'terminal';
    if (cleanPath === '/changelog' || cleanPath === '/whatsnew' || cleanPath === '/updates' || cleanPath === '/changelog.html' || cleanPath === '/v5.1' || cleanPath === '/v5.11') return 'changelog';
    if (cleanPath === '/docs' || cleanPath.startsWith('/docs')) {
      if (typeof window !== 'undefined') {
        window.location.href = '/docs/index.html';
      }
      return 'landing';
    }
    if (cleanPath === '/loading') return 'loading';
    if (cleanPath === '/settings') return 'settings';
    if (cleanPath === '/labs') return 'labs';
    if (cleanPath === '/home' || cleanPath === '' || cleanPath === '/' || cleanPath === '/index.html') return 'landing';
    return 'landing';
  };

  const getPathFromScreen = (screen: ScreenId, params?: Record<string, string>): string => {
    let base = '/home';
    switch (screen) {
      case 'landing':
        base = '/home';
        break;
      case 'notebook':
        base = '/notebook';
        break;
      case 'files':
        base = '/files';
        break;
      case 'templates':
        base = '/templates';
        break;
      case 'profiler':
        base = '/profiler';
        break;
      case 'presentation':
        base = '/presentation';
        break;
      case 'history':
        base = '/history';
        break;
      case 'pip':
        base = '/pip';
        break;
      case 'faq':
        base = '/faq';
        break;
      case 'privacy':
        base = '/privacy-policy';
        break;
      case 'terms':
        base = '/termsofservice';
        break;
      case 'hub':
        base = '/hub';
        break;
      case 'ide':
        base = '/editor';
        break;
      case 'desktop':
        base = '/desktop';
        break;
      case 'terminal':
        base = '/terminal';
        break;
      case 'changelog':
        base = '/changelog';
        break;
      case 'loading':
        base = '/loading';
        break;
      case 'settings':
        base = '/settings';
        break;
      case 'labs':
        base = '/labs';
        break;
      default:
        base = '/home';
        break;
    }

    if (params && Object.keys(params).length > 0) {
      const search = new URLSearchParams(params).toString();
      return `${base}?${search}`;
    }
    return base;
  };

  const [currentScreen, setCurrentScreen] = useState<ScreenId>(() => {
    if (typeof window !== 'undefined') {
      const initialScreen = getScreenFromPath(window.location.pathname);
      return initialScreen;
    }
    return 'landing';
  });

  const [screenParams, setScreenParams] = useState<Record<string, string>>(() => {
    if (typeof window !== 'undefined') {
      const paramsObj: Record<string, string> = {};
      new URLSearchParams(window.location.search).forEach((v, k) => {
        paramsObj[k] = v;
      });
      return paramsObj;
    }
    return {};
  });

  const [transition, setTransition] = useState<TransitionType>('morph');
  const [showUpdateToast, setShowUpdateToast] = useState(false);
  const [applyUpdateAction, setApplyUpdateAction] = useState<(() => void) | null>(null);
  const [offlineStatus, setOfflineStatus] = useState<'online' | 'offline' | null>(null);

  // Initialize Service Worker with Auto-Update & Online Status + Start Silent Background AI Preload
  useEffect(() => {
    // Start non-blocking silent preload of AI engines
    aiBackgroundPreloader.startSilentPreload();

    swManager.init({
      onUpdateAvailable: (applyReload) => {
        setApplyUpdateAction(() => applyReload);
        setShowUpdateToast(true);
      },
      onOnlineStatusChange: (isOnline) => {
        setOfflineStatus(isOnline ? 'online' : 'offline');
        // Auto-dismiss status toast after 4.5s
        setTimeout(() => setOfflineStatus(null), 4500);
      },
    });
  }, []);

  // Handle URL redirect and sync on initial mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      const targetScreen = getScreenFromPath(currentPath);
      setCurrentScreen(targetScreen);

      const paramsObj: Record<string, string> = {};
      new URLSearchParams(window.location.search).forEach((v, k) => {
        paramsObj[k] = v;
      });
      setScreenParams(paramsObj);

      if (currentPath === '/' || currentPath === '' || currentPath === '/index.html') {
        window.history.replaceState({ screen: 'landing' }, '', '/home');
      }

      const handlePopState = () => {
        const screen = getScreenFromPath(window.location.pathname);
        const popParams: Record<string, string> = {};
        new URLSearchParams(window.location.search).forEach((v, k) => {
          popParams[k] = v;
        });
        setScreenParams(popParams);
        setTransition('push_back');
        setCurrentScreen(screen);
      };

      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }
  }, []);

  const handleNavigate = useCallback(
    (screen: ScreenId, transType: TransitionType = 'morph', params?: Record<string, string>) => {
      setTransition(transType);
      setCurrentScreen(screen);
      setScreenParams(params || {});
      const newPath = getPathFromScreen(screen, params);
      if (typeof window !== 'undefined' && window.location.pathname + window.location.search !== newPath) {
        window.history.pushState({ screen, params }, '', newPath);
      }
    },
    []
  );

  // Sleek morph variants
  const getVariants = () => {
    switch (transition) {
      case 'morph':
        return {
          initial: { opacity: 0, scale: 0.97, filter: 'blur(4px)' },
          animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
          exit: { opacity: 0, scale: 1.02, filter: 'blur(4px)' },
        };
      case 'slide_up':
        return {
          initial: { opacity: 0, y: 30, scale: 0.98 },
          animate: { opacity: 1, y: 0, scale: 1 },
          exit: { opacity: 0, y: -20, scale: 0.99 },
        };
      case 'push':
        return {
          initial: { opacity: 0, x: 40 },
          animate: { opacity: 1, x: 0 },
          exit: { opacity: 0, x: -30 },
        };
      case 'push_back':
        return {
          initial: { opacity: 0, x: -40 },
          animate: { opacity: 1, x: 0 },
          exit: { opacity: 0, x: 30 },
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
    <div className="relative w-full min-h-screen overflow-x-hidden bg-[#070d19] selection:bg-[#3b82f6]/30 selection:text-white">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial={variants.initial}
          animate={variants.animate}
          exit={variants.exit}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full min-h-screen flex flex-col"
        >
          {currentScreen === 'landing' && <LandingScreen onNavigate={handleNavigate} />}
          {currentScreen === 'notebook' && <NotebookScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'files' && <FilesScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'templates' && <TemplatesScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'profiler' && <DataProfilerScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'presentation' && <PresentationScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'history' && <SnapshotHistoryScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'pip' && <PipHubScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'faq' && <FaqScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'privacy' && <PrivacyPolicyScreen onNavigate={handleNavigate} />}
          {currentScreen === 'terms' && <TermsOfServiceScreen onNavigate={handleNavigate} />}
          {currentScreen === 'hub' && <HubScreen onNavigate={handleNavigate} />}
          {currentScreen === 'settings' && <SettingsScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'loading' && <LoadingScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'labs' && <LabsScreen onNavigate={handleNavigate} />}
          {currentScreen === 'ide' && <MonacoIDE onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'desktop' && <DesktopScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'terminal' && <TerminalShellScreen onNavigate={handleNavigate} initialParams={screenParams} />}
          {currentScreen === 'changelog' && <ChangelogScreen onNavigate={handleNavigate} />}
        </motion.div>
      </AnimatePresence>

      {/* Progressive Web App Auto-Update & Connectivity Toast */}
      <UpdateNotificationToast
        showUpdate={showUpdateToast}
        onApplyUpdate={() => {
          if (applyUpdateAction) {
            applyUpdateAction();
          } else {
            swManager.applyUpdate();
          }
        }}
        onDismissUpdate={() => setShowUpdateToast(false)}
        offlineStatus={offlineStatus}
        onDismissOfflineAlert={() => setOfflineStatus(null)}
      />

      {/* Storage and Warranty Consent Banner Overlay */}
      {!hasStorageConsent && (
        <StorageConsentBanner onAgree={handleAgreeStorage} />
      )}
    </div>
  );
}
