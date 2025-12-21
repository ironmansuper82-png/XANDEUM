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
import { BarChart3, PieChart as PieChartIcon, Globe } from 'lucide-react';
import { formatBytes, truncateAddress } from '../hooks/usePodsData';

const COLORS = ['#00ffff', '#00ff88', '#a855f7', '#ff8800', '#ff3366', '#ff00ff'];

const CustomTooltip = ({ active, payload, label, type }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="neon-card p-3 text-sm bg-card/95 border border-border shadow-lg">
      {type === 'bar' && (
        <>
          <p className="font-mono text-xs text-muted-foreground mb-1">{label}</p>
          <p className="font-semibold text-cyan-500">{formatBytes(payload[0]?.value)}</p>
        </>
      )}
      {type === 'pie' && (
        <>
          <p className="font-semibold text-foreground">{payload[0]?.name}</p>
          <p className="text-muted-foreground">
            {payload[0]?.value} nodes ({((payload[0]?.value / payload[0]?.payload?.total) * 100).toFixed(1)}%)
          </p>
        </>
      )}
    </div>
  );
};

const ChartCard = ({ title, subtitle, icon: Icon, children, color = 'cyan' }) => {
  const colorStyles = {
    cyan: { icon: 'text-cyan-500', bg: 'bg-cyan-500/10' },
    purple: { icon: 'text-purple-500', bg: 'bg-purple-500/10' },
    green: { icon: 'text-green-500', bg: 'bg-green-500/10' },
  };

  const style = colorStyles[color] || colorStyles.cyan;

  return (
    <div className={`neon-card neon-card-${color} overflow-hidden`}>
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${style.bg}`}>
            <Icon className={`w-4 h-4 ${style.icon}`} />
          </div>
          <div>
            <h3 className="font-outfit font-semibold text-sm text-foreground">{title}</h3>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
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
    return <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">No data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
        <XAxis
          dataKey="name"
          stroke="currentColor"
          tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'currentColor', opacity: 0.5 }}
          angle={-45}
          textAnchor="end"
          height={50}
        />
        <YAxis
          stroke="currentColor"
          tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'currentColor', opacity: 0.5 }}
          tickFormatter={(value) => formatBytes(value)}
        />
        <Tooltip content={<CustomTooltip type="bar" />} />
        <Bar
          dataKey="storage"
          fill="#06b6d4"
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
    return <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">No data available</div>;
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
          formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

const LocationChart = ({ data }) => {
  const pods = data?.pods || [];

  const countryCounts = {};
  pods.forEach(pod => {
    const country = pod.country || 'Unknown';
    countryCounts[country] = (countryCounts[country] || 0) + 1;
  });

  const chartData = Object.entries(countryCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  if (pods.length === 0) {
    return <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">No data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
        <XAxis
          dataKey="name"
          stroke="currentColor"
          tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'currentColor', opacity: 0.5 }}
          angle={-45}
          textAnchor="end"
          height={50}
        />
        <YAxis
          stroke="currentColor"
          tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'currentColor', opacity: 0.5 }}
        />
        <Tooltip
          contentStyle={{ background: 'rgba(10,10,18,0.95)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: '8px' }}
          labelStyle={{ color: '#fff' }}
          cursor={{ fill: 'rgba(0, 255, 136, 0.05)' }}
        />
        <Bar dataKey="count" fill="#00ff88" radius={[4, 4, 0, 0]} maxBarSize={40} />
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
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-green-500/10 border border-green-500/20">
            <BarChart3 className="w-5 h-5 text-green-500" />
          </div>
          <div>
            <h2 className="font-outfit font-bold text-2xl text-foreground">Network Analytics</h2>
            <p className="text-sm text-muted-foreground">Performance and distribution insights</p>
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
            <ChartCard title="Location Distribution" subtitle="Nodes by country" icon={Globe} color="green">
              {loading && !data ? <div className="h-64 bg-white/5 rounded animate-pulse" /> : <LocationChart data={data} />}
            </ChartCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Charts;
