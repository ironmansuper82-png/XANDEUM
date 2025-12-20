import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon, Clock } from 'lucide-react';
import { formatBytes, truncateAddress } from '../hooks/usePodsData';

const COLORS = ['#00ffff', '#00ff88', '#a855f7', '#ff8800', '#ff3366', '#ff00ff'];

const CustomTooltip = ({ active, payload, label, type }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="neon-card p-3 text-sm" style={{ background: 'rgba(10, 10, 18, 0.95)', border: '1px solid rgba(0, 255, 255, 0.2)' }}>
      {type === 'bar' && (
        <>
          <p className="font-mono text-xs text-gray-400 mb-1">{label}</p>
          <p className="font-semibold text-cyan-400">{formatBytes(payload[0]?.value)}</p>
        </>
      )}
      {type === 'pie' && (
        <>
          <p className="font-semibold text-white">{payload[0]?.name}</p>
          <p className="text-gray-400">
            {payload[0]?.value} nodes ({((payload[0]?.value / payload[0]?.payload?.total) * 100).toFixed(1)}%)
          </p>
        </>
      )}
    </div>
  );
};

const ChartCard = ({ title, subtitle, icon: Icon, children, color = 'cyan' }) => {
  const borderColor = color === 'cyan' ? 'rgba(0, 255, 255, 0.15)' : color === 'purple' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(0, 255, 136, 0.15)';
  const iconColor = color === 'cyan' ? '#00ffff' : color === 'purple' ? '#a855f7' : '#00ff88';
  const bgColor = color === 'cyan' ? 'rgba(0, 255, 255, 0.1)' : color === 'purple' ? 'rgba(168, 85, 247, 0.1)' : 'rgba(0, 255, 136, 0.1)';

  return (
    <div className="neon-card overflow-hidden" style={{ borderColor }}>
      <div className="p-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: bgColor }}>
            <Icon className="w-4 h-4" style={{ color: iconColor }} />
          </div>
          <div>
            <h3 className="font-outfit font-semibold text-sm text-white">{title}</h3>
            <p className="text-xs text-gray-500">{subtitle}</p>
          </div>
        </div>
      </div>
      <div className="p-4">
        {children}
      </div>
    </div>
  );
};

const StorageChart = ({ data }) => {
  const chartData = [...(data?.pods || [])]
    .sort((a, b) => b.storage_used - a.storage_used)
    .slice(0, 10)
    .map(pod => ({
      name: truncateAddress(pod.pubkey, 4, 3),
      storage: pod.storage_used,
    }));

  if (chartData.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500 text-sm">No data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis 
          dataKey="name" 
          stroke="rgba(255,255,255,0.3)"
          tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'rgba(255,255,255,0.4)' }}
          angle={-45}
          textAnchor="end"
          height={50}
        />
        <YAxis 
          stroke="rgba(255,255,255,0.3)"
          tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'rgba(255,255,255,0.4)' }}
          tickFormatter={(value) => formatBytes(value)}
        />
        <Tooltip content={<CustomTooltip type="bar" />} />
        <Bar 
          dataKey="storage" 
          fill="#00ffff"
          radius={[4, 4, 0, 0]}
          maxBarSize={40}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

const VersionChart = ({ data }) => {
  const versionDist = data?.version_distribution || {};
  const total = Object.values(versionDist).reduce((a, b) => a + b, 0);
  
  const chartData = Object.entries(versionDist)
    .map(([version, count]) => ({ name: version, value: count, total }))
    .sort((a, b) => b.value - a.value);

  if (chartData.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500 text-sm">No data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={80}
          paddingAngle={2}
          dataKey="value"
        >
          {chartData.map((entry, index) => (
            <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip type="pie" />} />
        <Legend 
          verticalAlign="bottom"
          height={36}
          formatter={(value) => <span className="text-xs text-gray-400">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

const UptimeHistogram = ({ data }) => {
  const pods = data?.pods || [];
  
  const buckets = [
    { name: '<1h', min: 0, max: 3600, count: 0 },
    { name: '1-24h', min: 3600, max: 86400, count: 0 },
    { name: '1-7d', min: 86400, max: 604800, count: 0 },
    { name: '>7d', min: 604800, max: Infinity, count: 0 },
  ];

  pods.forEach(pod => {
    const bucket = buckets.find(b => pod.uptime >= b.min && pod.uptime < b.max);
    if (bucket) bucket.count++;
  });

  const chartData = buckets.map(b => ({ name: b.name, nodes: b.count }));

  if (pods.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500 text-sm">No data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis 
          dataKey="name" 
          stroke="rgba(255,255,255,0.3)"
          tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.4)' }}
        />
        <YAxis 
          stroke="rgba(255,255,255,0.3)"
          tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'rgba(255,255,255,0.4)' }}
        />
        <Tooltip 
          contentStyle={{ background: 'rgba(10,10,18,0.95)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: '8px' }}
          labelStyle={{ color: '#fff' }}
        />
        <Bar dataKey="nodes" fill="#00ff88" radius={[4, 4, 0, 0]} maxBarSize={60} />
      </BarChart>
    </ResponsiveContainer>
  );
};

const Charts = ({ data, loading }) => {
  return (
    <section id="analytics" className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1600px] mx-auto">
        {/* Section Header */}
        <motion.div
          className="flex items-center gap-3 mb-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0, 255, 136, 0.1)', border: '1px solid rgba(0, 255, 136, 0.2)' }}>
            <BarChart3 className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <h2 className="font-outfit font-bold text-2xl text-white">Network Analytics</h2>
            <p className="text-sm text-gray-500">Performance and distribution insights</p>
          </div>
        </motion.div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            <ChartCard title="Storage Usage" subtitle="Top 10 nodes by storage" icon={BarChart3} color="cyan">
              {loading && !data ? <div className="h-64 bg-white/5 rounded animate-pulse" /> : <StorageChart data={data} />}
            </ChartCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <ChartCard title="Version Distribution" subtitle="Software versions" icon={PieChartIcon} color="purple">
              {loading && !data ? <div className="h-64 bg-white/5 rounded animate-pulse" /> : <VersionChart data={data} />}
            </ChartCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <ChartCard title="Uptime Distribution" subtitle="Node uptime histogram" icon={Clock} color="green">
              {loading && !data ? <div className="h-64 bg-white/5 rounded animate-pulse" /> : <UptimeHistogram data={data} />}
            </ChartCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Charts;
