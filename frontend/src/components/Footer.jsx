import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Github, MessageCircle, Twitter, Globe } from 'lucide-react';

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
    <footer className="relative border-t-3 border-black bg-neo-bg">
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
              <div className="w-10 h-10 flex items-center justify-center border-3 border-black bg-neo-main shadow-neo-sm rounded-md">
                <img src="/logo.png" alt="Xandeum Logo" className="w-6 h-6 object-contain" />
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-outfit font-black text-xl text-black uppercase tracking-tighter">Xandeum</span>
                <span className="bg-black text-white px-1.5 py-0.5 text-xs font-bold uppercase transform -rotate-2">Explorer</span>
              </div>
            </div>

            <p className="text-sm font-medium text-black leading-relaxed mb-5 max-w-xs border-l-2 border-black pl-3">
              Real-time analytics dashboard for monitoring the Xandeum pNode network.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-3">
              {socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-md flex items-center justify-center text-black border-2 border-black bg-white hover:bg-neo-yellow hover:shadow-neo-sm transition-all"
                >
                  <link.icon className="w-5 h-5" />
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
              <h3 className="text-xs font-black uppercase tracking-widest text-black mb-4 bg-neo-accent inline-block px-2 py-1 border-2 border-black shadow-neo-sm transform -rotate-1">{column.title}</h3>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      target={link.href.startsWith('http') ? '_blank' : undefined}
                      rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="text-sm font-bold text-gray-600 hover:text-black hover:underline decoration-2 underline-offset-2 transition-colors inline-flex items-center gap-1 group"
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
          className="mt-10 pt-6 border-t-2 border-black/10 flex flex-col sm:flex-row items-center justify-between gap-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="flex flex-col gap-1">
            <p className="text-xs font-bold text-gray-600">
              © {new Date().getFullYear()} Xandeum Network. All rights reserved.
            </p>
            <p className="text-[10px] text-black font-mono bg-neo-green inline-block px-1 border border-black w-fit">
              COMMUNITY BUILD
            </p>
          </div>
          <div className="flex items-center gap-4">
            <a href="https://www.xandeum.network/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-gray-600 hover:text-black transition-colors">Privacy</a>
            <a href="https://www.xandeum.network/termsofservice" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-gray-600 hover:text-black transition-colors">Terms</a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
