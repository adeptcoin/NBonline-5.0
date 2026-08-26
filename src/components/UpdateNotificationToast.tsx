import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Wifi, WifiOff, Sparkles, X } from 'lucide-react';

interface UpdateNotificationToastProps {
  showUpdate: boolean;
  onApplyUpdate: () => void;
  onDismissUpdate: () => void;
  offlineStatus: 'online' | 'offline' | null;
  onDismissOfflineAlert?: () => void;
}

export const UpdateNotificationToast: React.FC<UpdateNotificationToastProps> = ({
  showUpdate,
  onApplyUpdate,
  onDismissUpdate,
  offlineStatus,
  onDismissOfflineAlert,
}) => {
  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {/* Update Ready Banner */}
        {showUpdate && (
          <motion.div
            key="sw-update-toast"
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="pointer-events-auto bg-[#0d1f14] border border-[#00e676]/40 rounded-xl p-4 shadow-[0_10px_30px_rgba(0,0,0,0.6),0_0_20px_rgba(0,230,118,0.15)] backdrop-blur-md flex flex-col gap-3 relative overflow-hidden"
          >
            <div className="absolute -top-12 -right-12 w-28 h-28 bg-[#00e676]/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#00e676]/20 text-[#00e676] animate-pulse">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    NBonline Update Ready
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#00e676]/20 text-[#00e676] font-mono">v3.1</span>
                  </h4>
                  <p className="text-[11px] text-[#a7f3d0] leading-tight mt-0.5">
                    A fresh update with new features and enhancements is ready to load.
                  </p>
                </div>
              </div>
              <button
                onClick={onDismissUpdate}
                className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-white/5 transition-colors cursor-pointer"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={onApplyUpdate}
                className="flex-1 py-1.5 px-3 rounded-lg bg-[#00e676] hover:bg-[#00c853] text-[#06140d] text-xs font-bold flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(0,230,118,0.3)] transition-all cursor-pointer active:scale-95"
              >
                <RefreshCw className="w-3 h-3" />
                Update & Reload
              </button>
              <button
                onClick={onDismissUpdate}
                className="py-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs transition-colors cursor-pointer"
              >
                Later
              </button>
            </div>
          </motion.div>
        )}

        {/* Offline / Online Transition Toast */}
        {offlineStatus && (
          <motion.div
            key="network-status-toast"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className={`pointer-events-auto border rounded-xl p-3.5 shadow-xl backdrop-blur-md flex items-center justify-between gap-3 ${
              offlineStatus === 'online'
                ? 'bg-[#0a1b14] border-[#00e676]/30 text-[#a7f3d0]'
                : 'bg-[#1e1308] border-amber-500/30 text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`p-1.5 rounded-lg ${
                  offlineStatus === 'online' ? 'bg-[#00e676]/20 text-[#00e676]' : 'bg-amber-500/20 text-amber-400'
                }`}
              >
                {offlineStatus === 'online' ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-xs font-bold text-white">
                  {offlineStatus === 'online' ? 'You are back online' : 'Offline Mode Active'}
                </p>
                <p className="text-[10px] opacity-80 mt-0.5">
                  {offlineStatus === 'online'
                    ? 'Cloud sync and online packages re-enabled'
                    : 'Pyodide WASM and local notebooks work 100% offline'}
                </p>
              </div>
            </div>

            {onDismissOfflineAlert && (
              <button
                onClick={onDismissOfflineAlert}
                className="text-gray-400 hover:text-white p-1 rounded hover:bg-white/5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
