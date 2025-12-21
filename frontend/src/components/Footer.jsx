import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Github, MessageCircle, Twitter, Globe, Zap } from 'lucide-react';

const footerLinks = [
  {
    title: 'Resources',
    links: [
      { name: 'Documentation', href: 'https://xandeum.network/docs' },
      { name: 'GitHub', href: 'https://github.com/Xandeum' },
      { name: 'Whitepaper', href: 'https://xandeum.network/whitepaper' },
    ],
  },
  {
    title: 'Community',
    links: [
      { name: 'Discord', href: 'https://discord.gg/B88jTAYBhZ' },
      { name: 'Twitter', href: 'https://x.com/XandeumNetwork' },
    ],
  },
  {
    title: 'Network',
    links: [
      { name: 'Run a pNode', href: 'https://xandeum.network/docs/pnodes' },
      { name: 'Network Status', href: '#overview' },
    ],
  },
];

const socialLinks = [
  { name: 'GitHub', icon: Github, href: 'https://github.com/Xandeum' },
  { name: 'Discord', icon: MessageCircle, href: 'https://discord.gg/B88jTAYBhZ' },
  { name: 'Twitter', icon: Twitter, href: 'https://x.com/XandeumNetwork' },
  { name: 'Website', icon: Globe, href: 'https://xandeum.network' },
];

const Footer = () => {
  return (
    <footer className="relative border-t border-border bg-card">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center">
                <img src="/logo.png" alt="Xandeum Logo" className="w-8 h-8 object-contain" />
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-outfit font-bold text-lg text-white">Xandeum</span>
                <span className="text-cyan-400 font-outfit font-medium text-sm">Explorer</span>
              </div>
            </div>

            <p className="text-sm text-gray-500 leading-relaxed mb-5 max-w-xs">
              Real-time analytics dashboard for monitoring the Xandeum pNode network.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-2">
              {socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 hover:text-white transition-all"
                  style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}
                >
                  <link.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Link Columns */}
          {footerLinks.map((column, index) => (
            <motion.div
              key={column.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (index + 1) * 0.1 }}
            >
              <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-4">{column.title}</h3>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      target={link.href.startsWith('http') ? '_blank' : undefined}
                      rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="text-sm text-gray-500 hover:text-white transition-colors inline-flex items-center gap-1 group"
                    >
                      {link.name}
                      {link.href.startsWith('http') && (
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Bottom Bar */}
        <motion.div
          className="mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="flex flex-col gap-1">
            <p className="text-xs text-gray-600">
              © {new Date().getFullYear()} Xandeum Network. All rights reserved.
            </p>
            <p className="text-[10px] text-gray-700 font-mono">
              Community Build
            </p>
          </div>
          <div className="flex items-center gap-4">
            <a href="https://www.xandeum.network/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-xs text-gray-600 hover:text-white transition-colors">Privacy</a>
            <a href="https://www.xandeum.network/termsofservice" target="_blank" rel="noopener noreferrer" className="text-xs text-gray-600 hover:text-white transition-colors">Terms</a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
