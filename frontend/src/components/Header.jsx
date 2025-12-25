import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, X, ExternalLink, MessageCircle, Sun, Moon } from 'lucide-react';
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
    <header className="fixed top-0 left-0 right-0 z-50 border-b-3 border-black bg-neo-bg">
      <nav className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <motion.a
            href="#"
            className="flex items-center gap-2.5 group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            data-testid="logo-link"
          >
            <div className="relative w-10 h-10 flex items-center justify-center">
              <img src="/logo.png" alt="Xandeum Logo" className="w-8 h-8 object-contain" />
            </div>
            <div className="hidden sm:flex items-baseline gap-1">
              <span className="font-outfit font-black text-xl text-black uppercase tracking-tighter">Xandeum</span>
              <span className="bg-black text-white px-1.5 py-0.5 text-xs font-bold uppercase transform -rotate-2">Explorer</span>
            </div>
          </motion.a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            {navItems.map((item, index) => (
              <motion.a
                key={item.name}
                href={item.href}
                onClick={(e) => scrollToSection(e, item.href)}
                className="px-4 py-2 text-sm font-bold text-black border-2 border-transparent hover:border-black hover:bg-neo-yellow hover:shadow-neo-sm rounded-md transition-all duration-200"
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
          <div className="flex items-center gap-3">
            {/* Status Indicator */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 border-3 border-black bg-white shadow-neo-sm rounded-md mr-2">
              <div className="w-2 h-2 rounded-full bg-green-500 border border-black animate-pulse" />
              <span className="text-xs font-bold text-black uppercase">Live Network</span>
            </div>

            {/* External Links */}
            <a
              href="https://xandeum.network/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 border-3 border-black bg-white hover:bg-neo-main hover:shadow-neo-sm transition-all rounded-md text-black"
            >
              <ExternalLink className="w-5 h-5" />
            </a>
            <a
              href="https://discord.gg/B88jTAYBhZ"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 border-3 border-black bg-white hover:bg-neo-accent hover:shadow-neo-sm transition-all rounded-md text-black"
            >
              <MessageCircle className="w-5 h-5" />
            </a>

            {/* Theme Toggle */}
            <button
              onClick={() => {
                if (window.location.pathname === '/white') {
                  window.location.href = '/';
                } else {
                  window.location.href = '/white';
                }
              }}
              className="p-2 border-3 border-black bg-white hover:bg-neo-main hover:shadow-neo-sm transition-all rounded-md text-black"
              title="Toggle Theme"
            >
              {window.location.pathname === '/white' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden w-10 h-10 border-3 border-black bg-white hover:bg-neo-yellow hover:shadow-neo-sm"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-black" /> : <Menu className="w-6 h-6 text-black" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        <motion.div
          initial={false}
          animate={{ height: mobileMenuOpen ? 'auto' : 0, opacity: mobileMenuOpen ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="md:hidden overflow-hidden border-t-3 border-black bg-neo-bg"
        >
          <div className="py-4 space-y-2 px-2">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={(e) => scrollToSection(e, item.href)}
                className="block px-4 py-3 border-3 border-black bg-white shadow-neo-sm font-bold text-black hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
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
