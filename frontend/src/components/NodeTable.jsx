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
        <ChevronUp className={`w-2 h-2 ${isActive && sortConfig.direction === 'asc' ? 'text-black' : 'text-gray-400'}`} />
        <ChevronDown className={`w-2 h-2 ${isActive && sortConfig.direction === 'desc' ? 'text-black' : 'text-gray-400'}`} />
      </div>
    );
  };

  const UsageBar = ({ percent }) => {
    const width = Math.min(percent * 100, 100);
    const color = percent < 0.5 ? 'var(--usage-low)' : percent < 0.8 ? 'var(--usage-med)' : 'var(--usage-high)';

    return (
      <div className="flex items-center gap-2">
        <div className="w-16 h-2 rounded-none overflow-hidden border border-black bg-white">
          <motion.div
            className="h-full"
            style={{ backgroundColor: color }}
            initial={{ width: 0 }}
            animate={{ width: `${width}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
        <span className="text-xs font-mono font-bold text-black w-12">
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
      colorClass = pod.is_public ? 'bg-neo-main text-black border-black' : 'bg-neo-yellow text-black border-black';
    } else {
      colorClass = 'bg-gray-200 text-gray-500 border-gray-400';
    }

    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md border-2 text-[10px] font-bold uppercase tracking-wider ${colorClass}`}>
        <span className={`w-2 h-2 rounded-full border border-black ${isOnline ? (pod.is_public ? 'bg-white' : 'bg-white') : 'bg-gray-400'}`} />
        {statusText} ({typeText})
      </span>
    );
  };

  return (
    <section id="nodes" className="py-16 px-4 sm:px-6 lg:px-8 bg-neo-bg">
      <div className="max-w-[1600px] mx-auto">
        {/* Section Header */}
        <motion.div
          className="flex items-center gap-3 mb-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-neo-accent border-3 border-black shadow-neo-sm">
            <Server className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-outfit font-black text-3xl text-black uppercase">Network Nodes</h2>
            <p className="text-sm font-bold text-gray-600">ALL ACTIVE pNODES ON THE NETWORK</p>
          </div>
        </motion.div>

        {/* Filters Bar */}
        <motion.div
          className="bg-white border-3 border-black shadow-neo rounded-lg p-4 mb-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black" />
              <Input
                placeholder="Search by address, pubkey, or version..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="pl-9 h-10 text-sm bg-white border-2 border-black shadow-[2px_2px_0px_#000] focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-none transition-all rounded-md font-bold placeholder:text-gray-400 text-black"
                data-testid="node-search-input"
              />
            </div>

            <div className="flex gap-3">
              {/* Public Only Toggle */}
              <button
                onClick={() => { setShowPublicOnly(!showPublicOnly); setCurrentPage(1); }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-bold uppercase transition-all border-2 border-black ${showPublicOnly
                  ? 'bg-neo-main text-black shadow-neo-sm'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                data-testid="public-filter-btn"
              >
                <Filter className="w-3.5 h-3.5" />
                Public Only
              </button>

              {/* Version Filter */}
              <Select value={selectedVersion} onValueChange={(val) => { setSelectedVersion(val); setCurrentPage(1); }}>
                <SelectTrigger className="w-36 h-10 text-xs font-bold bg-white border-2 border-black rounded-md text-black shadow-[2px_2px_0px_#000]" data-testid="version-filter">
                  <SelectValue placeholder="Version" />
                </SelectTrigger>
                <SelectContent className="border-2 border-black shadow-neo">
                  <SelectItem value="all" className="font-medium">All Versions</SelectItem>
                  {versions.map(v => (
                    <SelectItem key={v} value={v} className="font-medium">{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t-2 border-black/10">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">
              Showing <span className="text-black text-sm">{filteredAndSortedPods.length}</span> of <span className="text-black text-sm">{pods.length}</span> nodes
            </p>
          </div>
        </motion.div>

        {/* Dense Table */}
        <motion.div
          className="bg-white border-3 border-black shadow-neo rounded-lg overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-testid="nodes-table">
              <thead>
                <tr className="bg-gray-100 border-b-3 border-black">
                  <th className="w-12 py-3 px-4 text-left font-black text-black uppercase tracking-wider border-r-2 border-black/10">#</th>
                  <th className="py-3 px-4 text-left font-black text-black uppercase tracking-wider border-r-2 border-black/10">Node ID</th>
                  <th className="py-3 px-4 text-left font-black text-black uppercase tracking-wider border-r-2 border-black/10">Address</th>
                  <th className="py-3 px-4 text-left font-black text-black uppercase tracking-wider border-r-2 border-black/10">Status</th>
                  <th className="py-3 px-4 text-left font-black text-black uppercase tracking-wider border-r-2 border-black/10 cursor-pointer hover:bg-gray-200 transition-colors" onClick={() => handleSort('storage_used')}>
                    <span className="inline-flex items-center gap-1">Used <SortIcon columnKey="storage_used" /></span>
                  </th>
                  <th className="py-3 px-4 text-left font-black text-black uppercase tracking-wider border-r-2 border-black/10 cursor-pointer hover:bg-gray-200 transition-colors" onClick={() => handleSort('storage_committed')}>
                    <span className="inline-flex items-center gap-1">Committed <SortIcon columnKey="storage_committed" /></span>
                  </th>
                  <th className="py-3 px-4 text-left font-black text-black uppercase tracking-wider border-r-2 border-black/10 cursor-pointer hover:bg-gray-200 transition-colors" onClick={() => handleSort('storage_usage_percent')}>
                    <span className="inline-flex items-center gap-1">Usage <SortIcon columnKey="storage_usage_percent" /></span>
                  </th>
                  <th className="py-3 px-4 text-left font-black text-black uppercase tracking-wider border-r-2 border-black/10 cursor-pointer hover:bg-gray-200 transition-colors" onClick={() => handleSort('uptime')}>
                    <span className="inline-flex items-center gap-1">Uptime <SortIcon columnKey="uptime" /></span>
                  </th>
                  <th className="py-3 px-4 text-left font-black text-black uppercase tracking-wider border-r-2 border-black/10">Version</th>
                  <th className="py-3 px-4 text-left font-black text-black uppercase tracking-wider border-r-2 border-black/10 cursor-pointer hover:bg-gray-200 transition-colors" onClick={() => handleSort('last_seen_timestamp')}>
                    <span className="inline-flex items-center gap-1">Last Seen <SortIcon columnKey="last_seen_timestamp" /></span>
                  </th>
                  <th className="w-12 py-3 px-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/10">
                {loading && pods.length === 0 ? (
                  Array(10).fill(0).map((_, i) => (
                    <tr key={i} className="bg-white">
                      {Array(11).fill(0).map((_, j) => (
                        <td key={j} className="p-4"><div className="h-4 w-16 bg-gray-200 rounded animate-pulse" /></td>
                      ))}
                    </tr>
                  ))
                ) : paginatedPods.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-12 text-center text-gray-500 font-medium">
                      No nodes found matching your filters
                    </td>
                  </tr>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {paginatedPods.map((pod, index) => (
                      <motion.tr
                        key={`${pod.pubkey}-${pod.address}-${index}`}
                        className="cursor-pointer group hover:bg-neo-yellow/10 transition-colors"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        onClick={() => onNodeSelect(pod)}
                        data-testid={`node-row-${index}`}
                      >
                        <td className="py-3 px-4 text-black font-bold text-xs border-r-2 border-black/5">{(currentPage - 1) * ITEMS_PER_PAGE + index + 1}</td>
                        <td className="py-3 px-4 border-r-2 border-black/5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-black">
                              {truncateAddress(pod.pubkey, 6, 4)}
                            </span>
                            <button
                              onClick={(e) => { e.stopPropagation(); copyToClipboard(pod.pubkey); }}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-black/10 rounded"
                            >
                              {copiedPubkey === pod.pubkey ? (
                                <Check className="w-3 h-3 text-green-600" />
                              ) : (
                                <Copy className="w-3 h-3 text-gray-500" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4 border-r-2 border-black/5">
                          <span className="font-mono text-xs font-medium text-gray-600">{pod.address}</span>
                        </td>
                        <td className="py-3 px-4 border-r-2 border-black/5">
                          {getStatus(pod)}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs font-bold text-black border-r-2 border-black/5">{formatBytes(pod.storage_used)}</td>
                        <td className="py-3 px-4 font-mono text-xs font-bold text-black border-r-2 border-black/5">{formatBytes(pod.storage_committed)}</td>
                        <td className="py-3 px-4 border-r-2 border-black/5"><UsageBar percent={pod.storage_usage_percent} /></td>
                        <td className="py-3 px-4 font-mono text-xs font-bold text-black border-r-2 border-black/5">{formatUptime(pod.uptime)}</td>
                        <td className="py-3 px-4 border-r-2 border-black/5">
                          <span className="inline-block px-2 py-0.5 bg-gray-100 border border-black rounded text-xs font-bold text-black">
                            {pod.version}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs font-medium text-gray-600 border-r-2 border-black/5">{formatRelativeTime(pod.last_seen_timestamp)}</td>
                        <td className="py-3 px-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-8 h-8 p-0 opacity-0 group-hover:opacity-100 hover:bg-black hover:text-white transition-all"
                            onClick={(e) => { e.stopPropagation(); onNodeSelect(pod); }}
                          >
                            <Eye className="w-4 h-4" />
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
            <div className="flex items-center justify-between px-4 py-4 border-t-3 border-black bg-gray-50">
              <div className="flex items-center gap-3">
                <p className="text-xs font-bold text-gray-600 uppercase">Page</p>
                <Select
                  value={currentPage.toString()}
                  onValueChange={(val) => setCurrentPage(parseInt(val))}
                >
                  <SelectTrigger className="w-16 h-8 text-xs font-bold bg-white border-2 border-black rounded-md text-black shadow-[2px_2px_0px_#000]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-2 border-black shadow-neo">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <SelectItem key={page} value={page.toString()}>{page}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs font-bold text-gray-600 uppercase">of {totalPages}</p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-8 w-8 p-0 border-2 border-black bg-white text-black hover:bg-neo-main hover:text-black disabled:opacity-50 shadow-[2px_2px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                  data-testid="prev-page-btn"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="h-8 w-8 p-0 border-2 border-black bg-white text-black hover:bg-neo-main hover:text-black disabled:opacity-50 shadow-[2px_2px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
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
