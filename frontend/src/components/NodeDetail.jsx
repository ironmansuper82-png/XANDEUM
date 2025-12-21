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
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(4px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed right-0 top-0 h-full w-full max-w-md z-50 overflow-y-auto bg-card border-l border-border"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            data-testid="node-detail-panel"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 p-5 border-b border-border bg-card/90 backdrop-blur-md">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: node.is_public ? 'rgba(0, 255, 255, 0.1)' : 'rgba(168, 85, 247, 0.1)', border: `1px solid ${node.is_public ? 'rgba(0, 255, 255, 0.2)' : 'rgba(168, 85, 247, 0.2)'}` }}>
                    <Server className="w-5 h-5" style={{ color: node.is_public ? '#00ffff' : '#a855f7' }} />
                  </div>
                  <div>
                    <h2 className="font-outfit font-bold text-lg text-foreground">Node Details</h2>
                    <span className={`entity-badge ${node.is_public ? 'entity-badge-public' : 'entity-badge-private'}`}>
                      {node.is_public ? 'Public' : 'Private'}
                    </span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="w-8 h-8" data-testid="close-detail-btn">
                  <X className="w-5 h-5 text-muted-foreground" />
                </Button>
              </div>
            </div>

            <div className="p-5 space-y-5">
              {/* Pubkey */}
              <div className="neon-card p-4">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Public Key</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono p-2.5 rounded-lg break-all bg-muted/30 text-cyan-500">
                    {node.pubkey}
                  </code>
                  <Button variant="ghost" size="icon" className="w-8 h-8" onClick={() => copyToClipboard(node.pubkey, 'pubkey')} data-testid="copy-full-pubkey">
                    {copied === 'pubkey' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
                  </Button>
                </div>
              </div>

              {/* Real-time Stats */}
              {loadingStats && !nodeStats && (
                <div className="neon-card p-4 flex items-center justify-center py-8">
                  <div className="w-6 h-6 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
                </div>
              )}

              {nodeStats && (
                <>
                  {isStatsEmpty(nodeStats) && (
                    <div className="neon-card p-4 mb-5 text-center border-dashed border-border bg-muted/5">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Lock className="w-4 h-4 text-muted-foreground" />
                        <h3 className="text-sm font-bold text-foreground">Private Node</h3>
                      </div>
                      <p className="text-xs text-muted-foreground">No real-time data available</p>
                    </div>
                  )}

                  {/* System Resources */}
                  <div className="neon-card p-4">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">System Resources</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">CPU Usage</p>
                        <div className="flex items-end gap-2">
                          <span className="text-lg font-mono font-bold text-foreground">
                            {nodeStats.cpu_percent.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-muted/20 rounded-full mt-2 overflow-hidden">
                          <div
                            className="h-full bg-cyan-500 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(nodeStats.cpu_percent, 100)}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">RAM Usage</p>
                        <div className="flex items-end gap-2">
                          <span className="text-lg font-mono font-bold text-foreground">
                            {formatBytes(nodeStats.ram_used)}
                          </span>
                          <span className="text-[10px] text-muted-foreground mb-1">
                            / {formatBytes(nodeStats.ram_total)}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-muted/20 rounded-full mt-2 overflow-hidden">
                          <div
                            className="h-full bg-purple-500 rounded-full transition-all duration-500"
                            style={{ width: `${nodeStats.ram_total > 0 ? (nodeStats.ram_used / nodeStats.ram_total) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Network Activity */}
                  <div className="neon-card p-4">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Network Activity</p>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center p-2 rounded bg-muted/10">
                        <p className="text-[10px] text-muted-foreground mb-1">Active Streams</p>
                        <p className="text-sm font-mono font-bold text-foreground">{nodeStats.active_streams}</p>
                      </div>
                      <div className="text-center p-2 rounded bg-muted/10">
                        <p className="text-[10px] text-muted-foreground mb-1">Packets In</p>
                        <p className="text-sm font-mono font-bold text-green-400">{nodeStats.packets_received.toLocaleString()}</p>
                      </div>
                      <div className="text-center p-2 rounded bg-muted/10">
                        <p className="text-[10px] text-muted-foreground mb-1">Packets Out</p>
                        <p className="text-sm font-mono font-bold text-cyan-400">{nodeStats.packets_sent.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  {/* File System */}
                  <div className="neon-card p-4">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">File System</p>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">File Size</span>
                        <span className="text-xs font-mono text-foreground">{formatBytes(nodeStats.file_size)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">Total Pages</span>
                        <span className="text-xs font-mono text-foreground">{nodeStats.total_pages}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">Current Index</span>
                        <span className="text-xs font-mono text-foreground">{nodeStats.current_index}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Storage Usage */}
              <div className="neon-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Storage Usage</p>
                  <span className="font-mono text-xl font-bold" style={{ color: usageColor }}>
                    {formatPercentage(node.storage_usage_percent)}
                  </span>
                </div>
                <div className="h-2 rounded-full overflow-hidden mb-4 bg-muted/20">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: usageColor, boxShadow: `0 0 10px ${usageColor}` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${usagePercent}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/10">
                    <p className="text-[10px] text-muted-foreground mb-0.5">Used</p>
                    <p className="font-mono font-semibold text-cyan-400">{formatBytes(node.storage_used)}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                    <p className="text-[10px] text-muted-foreground mb-0.5">Committed</p>
                    <p className="font-mono font-semibold text-green-400">{formatBytes(node.storage_committed)}</p>
                  </div>
                </div>
              </div>

              {/* Connection Details */}
              <div className="neon-card p-4">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Connection Details</p>
                <div className="space-y-3">
                  {[
                    { icon: Globe, label: 'Address', value: node.address, copyable: true },
                    { icon: Wifi, label: 'RPC Port', value: node.rpc_port },
                    { icon: Clock, label: 'Uptime', value: formatUptime(node.uptime) },
                    { icon: Activity, label: 'Version', value: node.version },
                    { icon: Server, label: 'Last Seen', value: formatRelativeTime(node.last_seen_timestamp) },
                  ].map(({ icon: Icon, label, value, copyable }) => (
                    <div key={label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-foreground">{value}</span>
                        {copyable && (
                          <button onClick={() => copyToClipboard(value, label)} className="p-1 hover:bg-muted/10 rounded">
                            {copied === label ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {node.city && node.country && (
                    <div className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Location</span>
                      </div>
                      <span className="text-xs text-foreground">{node.city}, {node.country}</span>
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
