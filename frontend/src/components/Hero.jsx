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
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden pt-16">
      {/* Content */}
      <div className="relative z-10 text-center max-w-5xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Live Badge */}
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 mb-8 border-3 border-black bg-white shadow-neo-sm rounded-md"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 border border-black"></span>
            </span>
            <span className="text-sm font-bold text-black uppercase tracking-wider">Network Live</span>
          </motion.div>

          {/* Main Title */}
          <h1 className="font-outfit font-black text-5xl sm:text-7xl lg:text-8xl tracking-tight mb-6 text-black leading-none">
            XANDEUM
          </h1>
          <h2 className="font-outfit font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight mb-8">
            <span className="bg-neo-main px-4 py-1 border-3 border-black shadow-neo inline-block transform -rotate-2 mr-4 text-black">pNODE</span>
            <span className="bg-neo-accent px-4 py-1 border-3 border-black shadow-neo inline-block transform rotate-1 text-white">EXPLORER</span>
          </h2>

          {/* Subtitle */}
          <motion.p
            className="text-lg sm:text-xl text-black font-medium max-w-2xl mx-auto mb-12 leading-relaxed border-l-4 border-black pl-6 text-left bg-white/50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            Real-time analytics and monitoring for the decentralized storage network.
            Track nodes, storage capacity, and network health with brutal efficiency.
          </motion.p>

          {/* Quick Stats Cards */}
          <motion.div
            className="flex flex-wrap justify-center gap-6 mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <div className="bg-white border-3 border-black shadow-neo px-6 py-4 flex items-center gap-4 rounded-lg hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all cursor-default">
              <div className="w-10 h-10 rounded-md flex items-center justify-center bg-neo-yellow border-2 border-black">
                <Activity className="w-6 h-6 text-black" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Active Nodes</p>
                <p className="font-mono font-black text-2xl text-black">
                  {isLoading ? '...' : totalNodes || 0}
                </p>
              </div>
            </div>

            <div className="bg-white border-3 border-black shadow-neo px-6 py-4 flex items-center gap-4 rounded-lg hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all cursor-default">
              <div className="w-10 h-10 rounded-md flex items-center justify-center bg-neo-main border-2 border-black">
                <HardDrive className="w-6 h-6 text-black" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Total Storage</p>
                <p className="font-mono font-black text-2xl text-black">
                  {isLoading ? '...' : totalStorage || '0 TB'}
                </p>
              </div>
            </div>

            <div className="bg-white border-3 border-black shadow-neo px-6 py-4 flex items-center gap-4 rounded-lg hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all cursor-default">
              <div className="w-10 h-10 rounded-md flex items-center justify-center bg-neo-green border-2 border-black">
                <Globe className="w-6 h-6 text-black" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Network</p>
                <p className="font-mono font-black text-2xl text-black">Decentralized</p>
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
              className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-lg font-black text-lg transition-all duration-200 bg-black text-white border-3 border-black shadow-neo hover:bg-white hover:text-black hover:shadow-neo-hover active:translate-x-1 active:translate-y-1 active:shadow-none"
              data-testid="view-network-btn"
            >
              <Zap className="w-5 h-5 fill-current" />
              EXPLORE NETWORK
              <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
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
        <ChevronDown className="w-8 h-8 text-black" />
      </motion.div>
    </section>
  );
};

export default Hero;
