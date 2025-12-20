import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Copy, 
  Check, 
  Server, 
  HardDrive, 
  Clock, 
  Globe, 
  MapPin,
  Wifi,
  Activity
} from 'lucide-react';
import { Button } from './ui/button';
import { 
  formatBytes, 
  formatUptime, 
  formatRelativeTime,
  formatPercentage 
} from '../hooks/usePodsData';

const NodeDetail = ({ node, isOpen, onClose }) => {
  const [copied, setCopied] = useState(null);

  if (!node) return null;

  const copyToClipboard = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(field);
      setTimeout(() => setCopied(null), 2000);
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopied(field);
        setTimeout(() => setCopied(null), 2000);
      } catch (e) {
        console.error('Copy failed:', e);
      }
      document.body.removeChild(textArea);
    }
  };

  const usagePercent = (node.storage_usage_percent || 0) * 100;
  const usageColor = usagePercent < 50 ? '#00ff88' : usagePercent < 80 ? '#ff8800' : '#ff3366';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(4px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed right-0 top-0 h-full w-full max-w-md z-50 overflow-y-auto"
            style={{ background: 'linear-gradient(180deg, #0a0a12 0%, #050508 100%)', borderLeft: '1px solid rgba(255, 255, 255, 0.06)' }}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            data-testid="node-detail-panel"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 p-5 border-b border-white/5" style={{ background: 'rgba(10, 10, 18, 0.9)', backdropFilter: 'blur(20px)' }}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: node.is_public ? 'rgba(0, 255, 255, 0.1)' : 'rgba(168, 85, 247, 0.1)', border: `1px solid ${node.is_public ? 'rgba(0, 255, 255, 0.2)' : 'rgba(168, 85, 247, 0.2)'}` }}>
                    <Server className="w-5 h-5" style={{ color: node.is_public ? '#00ffff' : '#a855f7' }} />
                  </div>
                  <div>
                    <h2 className="font-outfit font-bold text-lg text-white">Node Details</h2>
                    <span className={`entity-badge ${node.is_public ? 'entity-badge-public' : 'entity-badge-private'}`}>
                      {node.is_public ? 'Public' : 'Private'}
                    </span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="w-8 h-8" data-testid="close-detail-btn">
                  <X className="w-5 h-5 text-gray-400" />
                </Button>
              </div>
            </div>

            <div className="p-5 space-y-5">
              {/* Pubkey */}
              <div className="neon-card p-4">
                <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-2">Public Key</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono p-2.5 rounded-lg break-all" style={{ background: 'rgba(0, 0, 0, 0.3)', color: '#00ffff' }}>
                    {node.pubkey}
                  </code>
                  <Button variant="ghost" size="icon" className="w-8 h-8" onClick={() => copyToClipboard(node.pubkey, 'pubkey')} data-testid="copy-full-pubkey">
                    {copied === 'pubkey' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-gray-400" />}
                  </Button>
                </div>
              </div>

              {/* Storage Usage */}
              <div className="neon-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[10px] uppercase tracking-widest text-gray-500">Storage Usage</p>
                  <span className="font-mono text-xl font-bold" style={{ color: usageColor }}>
                    {formatPercentage(node.storage_usage_percent)}
                  </span>
                </div>
                <div className="h-2 rounded-full overflow-hidden mb-4" style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: usageColor, boxShadow: `0 0 10px ${usageColor}` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${usagePercent}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg" style={{ background: 'rgba(0, 255, 255, 0.05)', border: '1px solid rgba(0, 255, 255, 0.1)' }}>
                    <p className="text-[10px] text-gray-500 mb-0.5">Used</p>
                    <p className="font-mono font-semibold text-cyan-400">{formatBytes(node.storage_used)}</p>
                  </div>
                  <div className="p-3 rounded-lg" style={{ background: 'rgba(0, 255, 136, 0.05)', border: '1px solid rgba(0, 255, 136, 0.1)' }}>
                    <p className="text-[10px] text-gray-500 mb-0.5">Committed</p>
                    <p className="font-mono font-semibold text-green-400">{formatBytes(node.storage_committed)}</p>
                  </div>
                </div>
              </div>

              {/* Connection Details */}
              <div className="neon-card p-4">
                <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-3">Connection Details</p>
                <div className="space-y-3">
                  {[
                    { icon: Globe, label: 'Address', value: node.address, copyable: true },
                    { icon: Wifi, label: 'RPC Port', value: node.rpc_port },
                    { icon: Clock, label: 'Uptime', value: formatUptime(node.uptime) },
                    { icon: Activity, label: 'Version', value: node.version },
                    { icon: Server, label: 'Last Seen', value: formatRelativeTime(node.last_seen_timestamp) },
                  ].map(({ icon: Icon, label, value, copyable }) => (
                    <div key={label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-gray-500" />
                        <span className="text-xs text-gray-400">{label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-white">{value}</span>
                        {copyable && (
                          <button onClick={() => copyToClipboard(value, label)} className="p-1 hover:bg-white/10 rounded">
                            {copied === label ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3 text-gray-500" />}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {node.city && node.country && (
                    <div className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <span className="text-xs text-gray-400">Location</span>
                      </div>
                      <span className="text-xs text-white">{node.city}, {node.country}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="neon-card p-4 text-center">
                  <HardDrive className="w-6 h-6 mx-auto mb-2 text-cyan-400" />
                  <p className="font-mono font-bold text-lg text-white">{formatBytes(node.storage_committed)}</p>
                  <p className="text-[10px] text-gray-500">Total Capacity</p>
                </div>
                <div className="neon-card p-4 text-center">
                  <Clock className="w-6 h-6 mx-auto mb-2 text-green-400" />
                  <p className="font-mono font-bold text-lg text-white">{formatUptime(node.uptime)}</p>
                  <p className="text-[10px] text-gray-500">Online Time</p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NodeDetail;
