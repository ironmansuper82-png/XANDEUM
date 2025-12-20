import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Activity, HardDrive, Globe, Zap } from 'lucide-react';

const Hero = ({ totalNodes, totalStorage, isLoading }) => {
  const scrollToOverview = () => {
    const element = document.querySelector('#overview');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden pt-14">
      {/* Grid Pattern Background */}
      <div className="absolute inset-0 grid-pattern opacity-50" />
      
      {/* Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(0, 255, 255, 0.08) 0%, transparent 70%)' }}
          animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(168, 85, 247, 0.06) 0%, transparent 70%)' }}
          animate={{ x: [0, -40, 0], y: [0, 30, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-1/2 right-1/3 w-72 h-72 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(0, 255, 136, 0.05) 0%, transparent 70%)' }}
          animate={{ x: [0, 20, 0], y: [0, -40, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Live Badge */}
          <motion.div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-8"
            style={{ background: 'rgba(0, 255, 255, 0.1)', border: '1px solid rgba(0, 255, 255, 0.2)' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
            </span>
            <span className="text-xs font-medium text-cyan-400 uppercase tracking-wider">Network Live</span>
          </motion.div>

          {/* Main Title */}
          <h1 className="font-outfit font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight mb-4">
            <span className="text-white">Xandeum</span>
          </h1>
          <h2 className="font-outfit font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight mb-6">
            <span className="text-glow-cyan">pNode Network</span>
            <span className="text-gray-500 ml-3">Explorer</span>
          </h2>

          {/* Subtitle */}
          <motion.p
            className="text-base sm:text-lg text-gray-500 max-w-xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            Real-time analytics and monitoring for the decentralized storage network
          </motion.p>

          {/* Quick Stats Cards */}
          <motion.div
            className="flex flex-wrap justify-center gap-4 mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <div className="neon-card neon-card-cyan px-5 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0, 255, 255, 0.1)' }}>
                <Activity className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-wider text-gray-500">Active Nodes</p>
                <p className="font-mono font-bold text-lg text-white">
                  {isLoading ? '...' : totalNodes || 0}
                </p>
              </div>
            </div>
            
            <div className="neon-card neon-card-purple px-5 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(168, 85, 247, 0.1)' }}>
                <HardDrive className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-wider text-gray-500">Total Storage</p>
                <p className="font-mono font-bold text-lg text-white">
                  {isLoading ? '...' : totalStorage || '0 TB'}
                </p>
              </div>
            </div>
            
            <div className="neon-card neon-card-green px-5 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(0, 255, 136, 0.1)' }}>
                <Globe className="w-4 h-4 text-green-400" />
              </div>
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-wider text-gray-500">Network</p>
                <p className="font-mono font-bold text-lg text-white">Decentralized</p>
              </div>
            </div>
          </motion.div>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
          >
            <button
              onClick={scrollToOverview}
              className="group relative inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm transition-all duration-300"
              style={{ 
                background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.15) 0%, rgba(0, 255, 255, 0.05) 100%)',
                border: '1px solid rgba(0, 255, 255, 0.3)',
                color: '#00ffff'
              }}
              data-testid="view-network-btn"
            >
              <Zap className="w-4 h-4" />
              Explore Network
              <ChevronDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
            </button>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-6 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <ChevronDown className="w-5 h-5 text-gray-600" />
      </motion.div>
    </section>
  );
};

export default Hero;
