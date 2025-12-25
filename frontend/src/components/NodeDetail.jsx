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
  Activity,
  Lock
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
  const [nodeStats, setNodeStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);

  const defaultStats = {
    cpu_percent: 0,
    ram_used: 0,
    ram_total: 0,
    active_streams: 0,
    packets_received: 0,
    packets_sent: 0,
    file_size: 0,
    total_pages: 0,
    current_index: 0
  };

  const isStatsEmpty = (stats) => {
    if (!stats) return true;
    return stats.cpu_percent === 0 &&
      stats.ram_used === 0 &&
      stats.active_streams === 0 &&
      stats.packets_received === 0;
  };

  React.useEffect(() => {
    if (isOpen && node) {
      setNodeStats(null); // Reset stats when opening a new node

      const fetchStats = async () => {
        setLoadingStats(true);
        try {
          const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/node-stats`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              ip: node.address.split(':')[0],
              port: node.rpc_port || 6000
            }),
          });

          if (response.ok) {
            const data = await response.json();
            if (data.result) {
              setNodeStats(data.result);
            } else {
              setNodeStats(defaultStats);
            }
          } else {
            setNodeStats(defaultStats);
          }
        } catch (err) {
          console.error('Failed to fetch node stats:', err);
          setNodeStats(defaultStats);
        } finally {
          setLoadingStats(false);
        }
      };

      fetchStats();
      // Poll every 120 seconds while open
      const interval = setInterval(fetchStats, 120000);
      return () => clearInterval(interval);
    }
  }, [isOpen, node]);

  if (!node) return null;

  const copyToClipboard = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(field);
      setTimeout(() => setCopied(null), 2000);
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(field);
      setTimeout(() => setCopied(null), 2000);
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
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed right-0 top-0 h-full w-full max-w-md z-50 overflow-y-auto bg-white border-l-4 border-black shadow-[-10px_0_0_rgba(0,0,0,0.2)]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            data-testid="node-detail-panel"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 p-5 border-b-4 border-black bg-white">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-none flex items-center justify-center border-2 border-black shadow-[4px_4px_0px_#000] ${node.is_public ? 'bg-[#FF6B6B]' : 'bg-[#4ECDC4]'}`}>
                    <Server className="w-6 h-6 text-black" />
                  </div>
                  <div>
                    <h2 className="font-outfit font-black text-2xl text-black uppercase">Node Details</h2>
                    <span className={`inline-block px-2 py-0.5 text-xs font-bold border-2 border-black shadow-[2px_2px_0px_#000] uppercase ${node.is_public ? 'bg-[#FF6B6B] text-black' : 'bg-[#4ECDC4] text-black'}`}>
                      {node.is_public ? 'Public' : 'Private'}
                    </span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="w-10 h-10 border-2 border-black text-black hover:bg-black hover:text-white rounded-none transition-colors" data-testid="close-detail-btn">
                  <X className="w-6 h-6" />
                </Button>
              </div>
            </div>

            <div className="p-5 space-y-6 bg-neo-bg min-h-full">
              {/* Pubkey */}
              <div className="bg-white border-3 border-black shadow-neo p-4">
                <p className="text-xs font-black uppercase tracking-widest text-black mb-2 border-b-2 border-black pb-1">Public Key</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono font-bold p-3 border-2 border-black bg-gray-100 text-black break-all">
                    {node.pubkey}
                  </code>
                  <Button variant="ghost" size="icon" className="w-10 h-10 border-2 border-black text-black hover:bg-black hover:text-white rounded-none transition-colors" onClick={() => copyToClipboard(node.pubkey, 'pubkey')} data-testid="copy-full-pubkey">
                    {copied === 'pubkey' ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                  </Button>
                </div>
              </div>

              {/* Real-time Stats */}
              {loadingStats && !nodeStats && (
                <div className="bg-white border-3 border-black shadow-neo p-8 flex items-center justify-center">
                  <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {nodeStats && (
                <>
                  {isStatsEmpty(nodeStats) && (
                    <div className="bg-white border-3 border-black shadow-neo p-4 mb-5 text-center border-dashed">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Lock className="w-5 h-5 text-black" />
                        <h3 className="text-lg font-black text-black uppercase">Private Node</h3>
                      </div>
                      <p className="text-sm font-bold text-gray-600 uppercase">No real-time data available</p>
                    </div>
                  )}

                  {/* System Resources */}
                  <div className="bg-white border-3 border-black shadow-neo p-4">
                    <p className="text-xs font-black uppercase tracking-widest text-black mb-4 border-b-2 border-black pb-1">System Resources</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-bold text-gray-600 mb-1 uppercase">CPU Usage</p>
                        <div className="flex items-end gap-2">
                          <span className="text-2xl font-mono font-black text-black">
                            {nodeStats.cpu_percent.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-3 w-full bg-gray-200 border-2 border-black mt-2 overflow-hidden">
                          <div
                            className="h-full bg-[#FF6B6B]"
                            style={{ width: `${Math.min(nodeStats.cpu_percent, 100)}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-600 mb-1 uppercase">RAM Usage</p>
                        <div className="flex items-end gap-2">
                          <span className="text-2xl font-mono font-black text-black">
                            {formatBytes(nodeStats.ram_used)}
                          </span>
                          <span className="text-[10px] font-bold text-gray-500 mb-1 uppercase">
                            / {formatBytes(nodeStats.ram_total)}
                          </span>
                        </div>
                        <div className="h-3 w-full bg-gray-200 border-2 border-black mt-2 overflow-hidden">
                          <div
                            className="h-full bg-[#4ECDC4]"
                            style={{ width: `${nodeStats.ram_total > 0 ? (nodeStats.ram_used / nodeStats.ram_total) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Network Activity */}
                  <div className="bg-white border-3 border-black shadow-neo p-4">
                    <p className="text-xs font-black uppercase tracking-widest text-black mb-4 border-b-2 border-black pb-1">Network Activity</p>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="text-center p-2 border-2 border-black bg-gray-50 shadow-neo-sm">
                        <p className="text-[10px] font-bold text-gray-600 mb-1 uppercase">Streams</p>
                        <p className="text-lg font-mono font-black text-black">{nodeStats.active_streams}</p>
                      </div>
                      <div className="text-center p-2 border-2 border-black bg-gray-50 shadow-neo-sm overflow-hidden">
                        <p className="text-[10px] font-bold text-gray-600 mb-1 uppercase">Packets In</p>
                        <p className="text-sm font-mono font-black text-green-600 truncate" title={nodeStats.packets_received.toLocaleString()}>{nodeStats.packets_received.toLocaleString()}</p>
                      </div>
                      <div className="text-center p-2 border-2 border-black bg-gray-50 shadow-neo-sm overflow-hidden">
                        <p className="text-[10px] font-bold text-gray-600 mb-1 uppercase">Packets Out</p>
                        <p className="text-sm font-mono font-black text-blue-600 truncate" title={nodeStats.packets_sent.toLocaleString()}>{nodeStats.packets_sent.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  {/* File System */}
                  <div className="bg-white border-3 border-black shadow-neo p-4">
                    <p className="text-xs font-black uppercase tracking-widest text-black mb-4 border-b-2 border-black pb-1">File System</p>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                        <span className="text-xs font-bold text-gray-600 uppercase">File Size</span>
                        <span className="text-sm font-mono font-black text-black">{formatBytes(nodeStats.file_size)}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                        <span className="text-xs font-bold text-gray-600 uppercase">Total Pages</span>
                        <span className="text-sm font-mono font-black text-black">{nodeStats.total_pages}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-600 uppercase">Current Index</span>
                        <span className="text-sm font-mono font-black text-black">{nodeStats.current_index}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Storage Usage */}
              <div className="bg-white border-3 border-black shadow-neo p-4">
                <div className="flex items-center justify-between mb-3 border-b-2 border-black pb-2">
                  <p className="text-xs font-black uppercase tracking-widest text-black">Storage Usage</p>
                  <span className="font-mono text-2xl font-black text-black">
                    {formatPercentage(node.storage_usage_percent)}
                  </span>
                </div>
                <div className="h-4 w-full bg-gray-200 border-2 border-black mb-4 overflow-hidden">
                  <motion.div
                    className="h-full bg-[#FFD93D] border-r-2 border-black"
                    initial={{ width: 0 }}
                    animate={{ width: `${usagePercent}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 border-2 border-black bg-blue-50 shadow-neo-sm">
                    <p className="text-[10px] font-bold text-gray-600 mb-0.5 uppercase">Used</p>
                    <p className="font-mono font-black text-black">{formatBytes(node.storage_used)}</p>
                  </div>
                  <div className="p-3 border-2 border-black bg-green-50 shadow-neo-sm">
                    <p className="text-[10px] font-bold text-gray-600 mb-0.5 uppercase">Committed</p>
                    <p className="font-mono font-black text-black">{formatBytes(node.storage_committed)}</p>
                  </div>
                </div>
              </div>

              {/* Connection Details */}
              <div className="bg-white border-3 border-black shadow-neo p-4 mb-10">
                <p className="text-xs font-black uppercase tracking-widest text-black mb-4 border-b-2 border-black pb-1">Connection Details</p>
                <div className="space-y-3">
                  {[
                    { icon: Globe, label: 'Address', value: node.address, copyable: true },
                    { icon: Wifi, label: 'RPC Port', value: node.rpc_port },
                    { icon: Clock, label: 'Uptime', value: formatUptime(node.uptime) },
                    { icon: Activity, label: 'Version', value: node.version },
                    { icon: Server, label: 'Last Seen', value: formatRelativeTime(node.last_seen_timestamp) },
                  ].map(({ icon: Icon, label, value, copyable }) => (
                    <div key={label} className="flex items-center justify-between py-2 border-b border-gray-200 last:border-0">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-black" />
                        <span className="text-xs font-bold text-gray-600 uppercase">{label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-black">{value}</span>
                        {copyable && (
                          <button onClick={() => copyToClipboard(value, label)} className="p-1 hover:bg-gray-200 border border-transparent hover:border-black transition-all">
                            {copied === label ? <Check className="w-3 h-3 text-green-600" /> : <Copy className="w-3 h-3 text-black" />}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {node.city && node.country && (
                    <div className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-black" />
                        <span className="text-xs font-bold text-gray-600 uppercase">Location</span>
                      </div>
                      <span className="text-xs font-bold text-black uppercase">{node.city}, {node.country}</span>
                    </div>
                  )}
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
