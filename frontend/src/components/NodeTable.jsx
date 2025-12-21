import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  ChevronUp,
  ChevronDown,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Server
} from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  formatBytes,
  formatUptime,
  formatRelativeTime,
  truncateAddress,
  formatPercentage
} from '../hooks/usePodsData';

const ITEMS_PER_PAGE = 15;

const NodeTable = ({ data, loading, onNodeSelect }) => {
  const [search, setSearch] = useState('');
  const [showPublicOnly, setShowPublicOnly] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'storage_committed', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedPubkey, setCopiedPubkey] = useState(null);

  const pods = data?.pods || [];

  const versions = useMemo(() => {
    const versionSet = new Set(pods.map(p => p.version));
    return Array.from(versionSet).sort();
  }, [pods]);

  const filteredAndSortedPods = useMemo(() => {
    let result = [...pods];

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(pod =>
        pod.address?.toLowerCase().includes(searchLower) ||
        pod.pubkey?.toLowerCase().includes(searchLower) ||
        pod.version?.toLowerCase().includes(searchLower)
      );
    }

    if (showPublicOnly) {
      result = result.filter(pod => pod.is_public);
    }

    if (selectedVersion && selectedVersion !== 'all') {
      result = result.filter(pod => pod.version === selectedVersion);
    }

    if (sortConfig.key) {
      result.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];

        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase();
          bVal = bVal.toLowerCase();
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [pods, search, showPublicOnly, selectedVersion, sortConfig]);

  const totalPages = Math.ceil(filteredAndSortedPods.length / ITEMS_PER_PAGE);
  const paginatedPods = filteredAndSortedPods.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc',
    }));
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPubkey(text);
      setTimeout(() => setCopiedPubkey(null), 2000);
    } catch (err) {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedPubkey(text);
      setTimeout(() => setCopiedPubkey(null), 2000);
    }
  };

  const SortIcon = ({ columnKey }) => {
    const isActive = sortConfig.key === columnKey;
    return (
      <div className="flex flex-col ml-1">
        <ChevronUp className={`w-2 h-2 ${isActive && sortConfig.direction === 'asc' ? 'text-cyan-400' : 'text-gray-600'}`} />
        <ChevronDown className={`w-2 h-2 ${isActive && sortConfig.direction === 'desc' ? 'text-cyan-400' : 'text-gray-600'}`} />
      </div>
    );
  };

  const UsageBar = ({ percent }) => {
    const width = Math.min(percent * 100, 100);
    const color = percent < 0.5 ? '#00ff88' : percent < 0.8 ? '#ff8800' : '#ff3366';

    return (
      <div className="flex items-center gap-2">
        <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }}
            initial={{ width: 0 }}
            animate={{ width: `${width}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
        <span className="text-xs font-mono text-gray-400 w-12">
          {formatPercentage(percent)}
        </span>
      </div>
    );
  };

  const getStatus = (pod) => {
    const isOnline = pod.uptime > 12 * 3600; // 12 hours in seconds
    const statusText = isOnline ? 'Online' : 'Offline';
    const typeText = pod.is_public ? 'Public' : 'Private';

    let colorClass = '';
    if (isOnline) {
      colorClass = pod.is_public ? 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20' : 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    } else {
      colorClass = 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }

    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] font-medium uppercase tracking-wider ${colorClass}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? (pod.is_public ? 'bg-cyan-400' : 'bg-yellow-400') : 'bg-gray-400'}`} />
        {statusText} ({typeText})
      </span>
    );
  };

  return (
    <section id="nodes" className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1600px] mx-auto">
        {/* Section Header */}
        <motion.div
          className="flex items-center gap-3 mb-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-purple-500/10 border border-purple-500/20">
            <Server className="w-5 h-5 text-purple-500" />
          </div>
          <div>
            <h2 className="font-outfit font-bold text-2xl text-foreground">Network Nodes</h2>
            <p className="text-sm text-muted-foreground">All active pNodes on the network</p>
          </div>
        </motion.div>

        {/* Filters Bar */}
        <motion.div
          className="neon-card p-4 mb-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by address, pubkey, or version..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="pl-9 h-9 text-sm bg-background border-input focus:border-cyan-500/50"
                data-testid="node-search-input"
              />
            </div>

            <div className="flex gap-2">
              {/* Public Only Toggle */}
              <button
                onClick={() => { setShowPublicOnly(!showPublicOnly); setCurrentPage(1); }}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${showPublicOnly
                  ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-500'
                  : 'bg-muted/10 border-border text-muted-foreground hover:text-foreground'
                  }`}
                style={{ border: '1px solid' }}
                data-testid="public-filter-btn"
              >
                <Filter className="w-3.5 h-3.5" />
                Public Only
              </button>

              {/* Version Filter */}
              <Select value={selectedVersion} onValueChange={(val) => { setSelectedVersion(val); setCurrentPage(1); }}>
                <SelectTrigger className="w-32 h-9 text-xs bg-background border-input" data-testid="version-filter">
                  <SelectValue placeholder="Version" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Versions</SelectItem>
                  {versions.map(v => (
                    <SelectItem key={v} value={v}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Showing <span className="text-foreground font-medium">{filteredAndSortedPods.length}</span> of <span className="text-foreground font-medium">{pods.length}</span> nodes
            </p>
          </div>
        </motion.div>

        {/* Dense Table */}
        <motion.div
          className="neon-card overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="overflow-x-auto">
            <table className="dense-table" data-testid="nodes-table">
              <thead>
                <tr>
                  <th className="w-8">#</th>
                  <th>Node ID</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th className="cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('storage_used')}>
                    <span className="inline-flex items-center gap-1">Used <SortIcon columnKey="storage_used" /></span>
                  </th>
                  <th className="cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('storage_committed')}>
                    <span className="inline-flex items-center gap-1">Committed <SortIcon columnKey="storage_committed" /></span>
                  </th>
                  <th className="cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('storage_usage_percent')}>
                    <span className="inline-flex items-center gap-1">Usage <SortIcon columnKey="storage_usage_percent" /></span>
                  </th>
                  <th className="cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('uptime')}>
                    <span className="inline-flex items-center gap-1">Uptime <SortIcon columnKey="uptime" /></span>
                  </th>
                  <th>Version</th>
                  <th className="cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('last_seen_timestamp')}>
                    <span className="inline-flex items-center gap-1">Last Seen <SortIcon columnKey="last_seen_timestamp" /></span>
                  </th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody>
                {loading && pods.length === 0 ? (
                  Array(10).fill(0).map((_, i) => (
                    <tr key={i}>
                      {Array(11).fill(0).map((_, j) => (
                        <td key={j}><div className="h-4 w-16 bg-white/5 rounded animate-pulse" /></td>
                      ))}
                    </tr>
                  ))
                ) : paginatedPods.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-12 text-center text-gray-500">
                      No nodes found matching your filters
                    </td>
                  </tr>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {paginatedPods.map((pod, index) => (
                      <motion.tr
                        key={`${pod.pubkey}-${pod.address}-${index}`}
                        className="cursor-pointer group"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        onClick={() => onNodeSelect(pod)}
                        data-testid={`node-row-${index}`}
                      >
                        <td className="text-gray-600 text-xs">{(currentPage - 1) * ITEMS_PER_PAGE + index + 1}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-gray-300">
                              {truncateAddress(pod.pubkey, 6, 4)}
                            </span>
                            <button
                              onClick={(e) => { e.stopPropagation(); copyToClipboard(pod.pubkey); }}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded"
                            >
                              {copiedPubkey === pod.pubkey ? (
                                <Check className="w-3 h-3 text-green-400" />
                              ) : (
                                <Copy className="w-3 h-3 text-gray-500" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td>
                          <span className="font-mono text-xs text-gray-500">{pod.address}</span>
                        </td>
                        <td>
                          {getStatus(pod)}
                        </td>
                        <td className="font-mono text-xs text-gray-300">{formatBytes(pod.storage_used)}</td>
                        <td className="font-mono text-xs text-gray-300">{formatBytes(pod.storage_committed)}</td>
                        <td><UsageBar percent={pod.storage_usage_percent} /></td>
                        <td className="font-mono text-xs text-gray-300">{formatUptime(pod.uptime)}</td>
                        <td>
                          <span className="entity-badge">
                            {pod.version}
                          </span>
                        </td>
                        <td className="text-xs text-gray-500">{formatRelativeTime(pod.last_seen_timestamp)}</td>
                        <td>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-7 h-7 p-0 opacity-0 group-hover:opacity-100"
                            onClick={(e) => { e.stopPropagation(); onNodeSelect(pod); }}
                          >
                            <Eye className="w-3.5 h-3.5 text-gray-400" />
                          </Button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
              <div className="flex items-center gap-2">
                <p className="text-xs text-gray-500">Page</p>
                <Select
                  value={currentPage.toString()}
                  onValueChange={(val) => setCurrentPage(parseInt(val))}
                >
                  <SelectTrigger className="w-16 h-7 text-xs bg-black/30 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <SelectItem key={page} value={page.toString()}>{page}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500">of {totalPages}</p>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-7 w-7 p-0"
                  data-testid="prev-page-btn"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="h-7 w-7 p-0"
                  data-testid="next-page-btn"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default NodeTable;
