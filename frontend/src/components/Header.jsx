import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, X, ExternalLink, MessageCircle, Zap } from 'lucide-react';
import { Button } from './ui/button';

const navItems = [
  { name: 'Overview', href: '#overview' },
  { name: 'Nodes', href: '#nodes' },
  { name: 'Map', href: '#map' },
  { name: 'Analytics', href: '#analytics' },
];

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);


  const scrollToSection = (e, href) => {
    e.preventDefault();
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
      <nav className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <motion.a
            href="#"
            className="flex items-center gap-2.5 group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            data-testid="logo-link"
          >
            <div className="relative w-8 h-8 rounded-lg flex items-center justify-center">
              <img src="/logo.png" alt="Xandeum Logo" className="w-8 h-8 object-contain" />
            </div>
            <div className="hidden sm:flex items-baseline gap-1">
              <span className="font-outfit font-bold text-lg text-white">Xandeum</span>
              <span className="text-cyan-400 font-outfit font-medium text-sm">Explorer</span>
            </div>
          </motion.a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-0.5">
            {navItems.map((item, index) => (
              <motion.a
                key={item.name}
                href={item.href}
                onClick={(e) => scrollToSection(e, item.href)}
                className="px-3 py-1.5 rounded-md text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                data-testid={`nav-${item.name.toLowerCase()}`}
              >
                {item.name}
              </motion.a>
            ))}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-1">
            {/* Status Indicator */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md mr-2" style={{ background: 'rgba(0, 255, 136, 0.1)', border: '1px solid rgba(0, 255, 136, 0.2)' }}>
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs font-medium text-green-400">Live</span>
            </div>

            {/* External Links */}
            <a
              href="https://xandeum.network/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md text-gray-500 hover:text-white hover:bg-white/5 transition-all"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <a
              href="https://discord.gg/B88jTAYBhZ"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md text-gray-500 hover:text-white hover:bg-white/5 transition-all"
            >
              <MessageCircle className="w-4 h-4" />
            </a>



            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden w-8 h-8"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        <motion.div
          initial={false}
          animate={{ height: mobileMenuOpen ? 'auto' : 0, opacity: mobileMenuOpen ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="md:hidden overflow-hidden"
        >
          <div className="py-3 space-y-1">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={(e) => scrollToSection(e, item.href)}
                className="block px-3 py-2 rounded-md text-sm text-gray-400 hover:text-white hover:bg-white/5"
              >
                {item.name}
              </a>
            ))}
          </div>
        </motion.div>
      </nav>
    </header>
  );
};

export default Header;
