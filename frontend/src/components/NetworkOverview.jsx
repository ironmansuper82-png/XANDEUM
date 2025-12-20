import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Server, 
  HardDrive, 
  Lock, 
  Unlock, 
  Clock, 
  TrendingUp,
  RefreshCw,
  Activity
} from 'lucide-react';
import { formatBytes, formatUptime } from '../hooks/usePodsData';

const AnimatedNumber = ({ value, duration = 1200 }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (typeof value !== 'number') return;

    const startTime = Date.now();
    const startValue = displayValue;
    const diff = value - startValue;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(Math.floor(startValue + diff * easeOutQuart));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  return <span>{displayValue.toLocaleString()}</span>;
};

const StatsCard = ({ icon: Icon, label, value, subValue, color, delay, isLoading }) => {
  const colorStyles = {
    cyan: {
      border: 'rgba(0, 255, 255, 0.15)',
      bg: 'rgba(0, 255, 255, 0.05)',
      icon: '#00ffff',
      glow: 'rgba(0, 255, 255, 0.3)',
    },
    green: {
      border: 'rgba(0, 255, 136, 0.15)',
      bg: 'rgba(0, 255, 136, 0.05)',
      icon: '#00ff88',
      glow: 'rgba(0, 255, 136, 0.3)',
    },
    purple: {
      border: 'rgba(168, 85, 247, 0.15)',
      bg: 'rgba(168, 85, 247, 0.05)',
      icon: '#a855f7',
      glow: 'rgba(168, 85, 247, 0.3)',
    },
    orange: {
      border: 'rgba(255, 136, 0, 0.15)',
      bg: 'rgba(255, 136, 0, 0.05)',
      icon: '#ff8800',
      glow: 'rgba(255, 136, 0, 0.3)',
    },
  };

  const style = colorStyles[color] || colorStyles.cyan;

  return (
    <motion.div
      className="relative overflow-hidden rounded-xl p-4"
      style={{
        background: 'linear-gradient(135deg, rgba(15, 15, 24, 0.9) 0%, rgba(10, 10, 18, 0.95) 100%)',
        border: `1px solid ${style.border}`,
      }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
      data-testid={`stats-card-${label.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {/* Left accent line */}
      <div 
        className="absolute left-0 top-0 bottom-0 w-0.5"
        style={{ background: style.icon, boxShadow: `0 0 10px ${style.glow}` }}
      />
      
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-1">{label}</p>
          
          {isLoading ? (
            <div className="h-8 w-24 rounded bg-white/5 animate-pulse" />
          ) : (
            <p className="font-mono font-bold text-2xl text-white mb-0.5">
              {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
            </p>
          )}
          
          {subValue && (
            <p className="text-xs text-gray-500">{subValue}</p>
          )}
        </div>
        
        <div 
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ background: style.bg }}
        >
          <Icon className="w-5 h-5" style={{ color: style.icon }} />
        </div>
      </div>
    </motion.div>
  );
};

const NetworkOverview = ({ data, loading, lastUpdated, onRefresh }) => {
  const stats = data ? [
    {
      icon: Server,
      label: 'Total Nodes',
      value: data.total_nodes,
      subValue: 'Active on network',
      color: 'cyan',
    },
    {
      icon: Unlock,
      label: 'Public Nodes',
      value: data.public_nodes,
      subValue: `${data.total_nodes ? ((data.public_nodes / data.total_nodes) * 100).toFixed(1) : 0}% of total`,
      color: 'green',
    },
    {
      icon: Lock,
      label: 'Private Nodes',
      value: data.private_nodes,
      subValue: `${data.total_nodes ? ((data.private_nodes / data.total_nodes) * 100).toFixed(1) : 0}% of total`,
      color: 'purple',
    },
    {
      icon: HardDrive,
      label: 'Storage Committed',
      value: formatBytes(data.total_storage_committed),
      subValue: 'Network capacity',
      color: 'cyan',
    },
    {
      icon: TrendingUp,
      label: 'Storage Used',
      value: formatBytes(data.total_storage_used),
      subValue: `${(data.average_usage_percent * 100).toFixed(4)}% utilized`,
      color: 'green',
    },
    {
      icon: Clock,
      label: 'Avg Uptime',
      value: formatUptime(Math.floor(data.average_uptime)),
      subValue: 'Per node average',
      color: 'orange',
    },
  ] : [];

  return (
    <section id="overview" className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1600px] mx-auto">
        {/* Section Header */}
        <motion.div
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-4 sm:mb-0">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0, 255, 255, 0.1)', border: '1px solid rgba(0, 255, 255, 0.2)' }}>
              <Activity className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="font-outfit font-bold text-2xl text-white">Network Overview</h2>
              <p className="text-sm text-gray-500">Real-time network metrics</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-gray-600">
                Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={onRefresh}
              disabled={loading}
              className="p-2 rounded-lg hover:bg-white/5 transition-colors disabled:opacity-50"
              style={{ border: '1px solid rgba(255, 255, 255, 0.1)' }}
              data-testid="refresh-btn"
            >
              <RefreshCw className={`w-4 h-4 text-gray-400 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {loading && !data ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="neon-card p-4 h-28">
                <div className="h-3 w-20 bg-white/5 rounded animate-pulse mb-2" />
                <div className="h-8 w-24 bg-white/5 rounded animate-pulse mb-1" />
                <div className="h-3 w-32 bg-white/5 rounded animate-pulse" />
              </div>
            ))
          ) : (
            stats.map((stat, index) => (
              <StatsCard
                key={stat.label}
                {...stat}
                delay={index * 0.05}
                isLoading={loading && !data}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default NetworkOverview;
