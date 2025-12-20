import React, { useRef, useEffect, useState, useMemo, useCallback, Suspense, Component } from 'react';
import { motion } from 'framer-motion';
import { truncateAddress, formatBytes, formatPercentage } from '../hooks/usePodsData';

// Error boundary for catching WebGL/Three.js errors
class GlobeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Globe rendering error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-full bg-black/40 rounded-2xl border border-cyan-500/20">
          <div className="text-center p-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">3D Globe Unavailable</h3>
            <p className="text-gray-400 text-sm mb-4">
              WebGL is not supported in this browser or an error occurred.
            </p>
            <p className="text-gray-500 text-xs">
              Try using Chrome, Firefox, or Edge with hardware acceleration enabled.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Check WebGL support
const checkWebGLSupport = () => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!gl;
  } catch (e) {
    return false;
  }
};

// Lazy load Globe component only if WebGL is supported
let Globe = null;
let THREE = null;

// Cyberpunk color palette
const COLORS = {
  background: '#050510',
  oceanDark: '#0a0a1a',
  landPurple: '#1a1035',
  atmosphereCyan: '#00ffff',
  atmospherePurple: '#8b5cf6',
  arcCyan: '#00e5ff',
  arcPurple: '#a855f7',
  markerGlow: '#00ffff',
  ringPulse: '#22d3ee',
  textPrimary: '#ffffff',
  textSecondary: '#94a3b8',
};

const NetworkGlobe = ({ data, loading, onNodeSelect }) => {
  const globeRef = useRef();
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const containerRef = useRef();
  const [arcsData, setArcsData] = useState([]);
  const [ringsData, setRingsData] = useState([]);
  const arcIdRef = useRef(0);
  const [webglSupported, setWebglSupported] = useState(true);
  const [globeReady, setGlobeReady] = useState(false);

  // Check WebGL support and load Globe dynamically on mount
  useEffect(() => {
    const supported = checkWebGLSupport();
    setWebglSupported(supported);

    if (supported && !Globe) {
      // Dynamic import to avoid SSR issues and WebGPU conflicts
      Promise.all([
        import('react-globe.gl'),
        import('three')
      ]).then(([globeModule, threeModule]) => {
        Globe = globeModule.default;
        THREE = threeModule;
        setGlobeReady(true);
      }).catch(err => {
        console.error('Failed to load Globe:', err);
        setWebglSupported(false);
      });
    } else if (Globe) {
      setGlobeReady(true);
    }
  }, []);

  // Process nodes with geolocation
  const nodesWithGeo = useMemo(() => {
    if (!data?.pods) return [];

    return data.pods
      .filter(pod => pod.latitude && pod.longitude && pod.latitude !== 0 && pod.longitude !== 0)
      .map((pod, idx) => ({
        ...pod,
        id: idx,
        lat: pod.latitude,
        lng: pod.longitude,
        size: 20, // Larger point size
        color: pod.is_public ? COLORS.arcCyan : COLORS.arcPurple,
      }));
  }, [data]);

  // Generate continuous random arcs animation
  useEffect(() => {
    if (nodesWithGeo.length < 2) return;

    // Initial batch of arcs
    const initialArcs = [];
    for (let i = 0; i < 40; i++) {
      const startIdx = Math.floor(Math.random() * nodesWithGeo.length);
      let endIdx = Math.floor(Math.random() * nodesWithGeo.length);
      while (endIdx === startIdx) {
        endIdx = Math.floor(Math.random() * nodesWithGeo.length);
      }

      const startNode = nodesWithGeo[startIdx];
      const endNode = nodesWithGeo[endIdx];

      initialArcs.push({
        id: arcIdRef.current++,
        startLat: startNode.lat,
        startLng: startNode.lng,
        endLat: endNode.lat,
        endLng: endNode.lng,
        color: Math.random() > 0.3 ? COLORS.arcCyan : COLORS.arcPurple,
      });
    }
    setArcsData(initialArcs);

    // Add new arcs continuously
    const arcInterval = setInterval(() => {
      if (nodesWithGeo.length < 2) return;

      const startIdx = Math.floor(Math.random() * nodesWithGeo.length);
      let endIdx = Math.floor(Math.random() * nodesWithGeo.length);
      while (endIdx === startIdx) {
        endIdx = Math.floor(Math.random() * nodesWithGeo.length);
      }

      const startNode = nodesWithGeo[startIdx];
      const endNode = nodesWithGeo[endIdx];

      const newArc = {
        id: arcIdRef.current++,
        startLat: startNode.lat,
        startLng: startNode.lng,
        endLat: endNode.lat,
        endLng: endNode.lng,
        color: Math.random() > 0.3 ? COLORS.arcCyan : COLORS.arcPurple,
      };

      setArcsData(prev => {
        const updated = [...prev, newArc];
        if (updated.length > 70) {
          return updated.slice(-70);
        }
        return updated;
      });
    }, 80);

    return () => clearInterval(arcInterval);
  }, [nodesWithGeo]);

  // Generate ring pulse data at random nodes
  useEffect(() => {
    if (nodesWithGeo.length === 0) return;

    const generateRings = () => {
      // Select random nodes for ring pulses
      const numRings = Math.min(8, nodesWithGeo.length);
      const selectedIndices = new Set();
      while (selectedIndices.size < numRings) {
        selectedIndices.add(Math.floor(Math.random() * nodesWithGeo.length));
      }

      const rings = Array.from(selectedIndices).map((idx, i) => ({
        lat: nodesWithGeo[idx].lat,
        lng: nodesWithGeo[idx].lng,
        maxR: 3,
        propagationSpeed: 2 + Math.random() * 2,
        repeatPeriod: 1500 + Math.random() * 1000,
        color: COLORS.ringPulse,
      }));

      setRingsData(rings);
    };

    generateRings();
    const ringInterval = setInterval(generateRings, 4000);

    return () => clearInterval(ringInterval);
  }, [nodesWithGeo]);

  // Update dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({ width, height: Math.max(height, 500) });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Configure globe on mount
  useEffect(() => {
    if (!globeRef.current) return;

    const globe = globeRef.current;

    // Get the Three.js scene and configure
    const scene = globe.scene();
    if (scene) {
      scene.background = new THREE.Color(COLORS.background);
    }

    // Configure controls
    const controls = globe.controls();
    if (controls) {
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.4;
      controls.enableZoom = true;
      controls.enablePan = false;
      controls.minDistance = 150;
      controls.maxDistance = 500;
      controls.rotateSpeed = 0.5;
      controls.zoomSpeed = 0.8;
    }

    // Set initial camera position
    globe.pointOfView({ lat: 20, lng: 30, altitude: 2.2 }, 1000);

    // Custom globe material for dark ocean/land
    const globeMaterial = globe.globeMaterial();
    if (globeMaterial) {
      globeMaterial.bumpScale = 10;
      globeMaterial.emissive = new THREE.Color(COLORS.oceanDark);
      globeMaterial.emissiveIntensity = 0.1;
      globeMaterial.shininess = 0.9;
    }

  }, []);

  const handlePointClick = useCallback((point) => {
    if (point && onNodeSelect) {
      onNodeSelect(point);
    }
  }, [onNodeSelect]);

  const handlePointHover = useCallback((point) => {
    if (globeRef.current) {
      const controls = globeRef.current.controls();
      if (controls) {
        controls.autoRotate = !point;
      }
    }
  }, []);

  // Custom HTML element for billboard markers
  const markerElement = useCallback((node) => {
    const el = document.createElement('div');
    el.className = 'globe-marker';
    el.innerHTML = `
      <div style="
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        transform: translate(-50%, -100%);
      ">
        <div style="
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, ${node.is_public ? 'rgba(0, 229, 255, 0.2)' : 'rgba(168, 85, 247, 0.2)'} 0%, rgba(10, 10, 26, 0.9) 100%);
          border: 1px solid ${node.is_public ? COLORS.arcCyan : COLORS.arcPurple};
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 20px ${node.is_public ? 'rgba(0, 229, 255, 0.5)' : 'rgba(168, 85, 247, 0.5)'}, 
                      inset 0 0 20px ${node.is_public ? 'rgba(0, 229, 255, 0.1)' : 'rgba(168, 85, 247, 0.1)'};
          backdrop-filter: blur(4px);
          transition: all 0.3s ease;
        ">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${node.is_public ? COLORS.arcCyan : COLORS.arcPurple}" stroke-width="2">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
        <div style="
          width: 2px;
          height: 20px;
          background: linear-gradient(to bottom, ${node.is_public ? COLORS.arcCyan : COLORS.arcPurple}, transparent);
        "></div>
        <div style="
          width: 8px;
          height: 8px;
          background: ${node.is_public ? COLORS.arcCyan : COLORS.arcPurple};
          border-radius: 50%;
          box-shadow: 0 0 10px ${node.is_public ? COLORS.arcCyan : COLORS.arcPurple};
          animation: pulse 2s infinite;
        "></div>
      </div>
    `;

    // Add hover effect
    el.onmouseenter = () => {
      const box = el.querySelector('div > div');
      if (box) {
        box.style.transform = 'scale(1.15)';
        box.style.boxShadow = `0 0 30px ${node.is_public ? 'rgba(0, 229, 255, 0.8)' : 'rgba(168, 85, 247, 0.8)'}`;
      }
    };
    el.onmouseleave = () => {
      const box = el.querySelector('div > div');
      if (box) {
        box.style.transform = 'scale(1)';
        box.style.boxShadow = `0 0 20px ${node.is_public ? 'rgba(0, 229, 255, 0.5)' : 'rgba(168, 85, 247, 0.5)'}`;
      }
    };

    return el;
  }, []);

  // Custom tooltip for markers
  const markerLabel = useCallback((node) => {
    return `
      <div style="
        background: rgba(5, 5, 16, 0.95);
        backdrop-filter: blur(16px);
        padding: 16px 20px;
        border-radius: 12px;
        border: 1px solid ${node.is_public ? 'rgba(0, 229, 255, 0.3)' : 'rgba(168, 85, 247, 0.3)'};
        font-family: 'Inter', system-ui, sans-serif;
        min-width: 220px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5), 
                    0 0 60px ${node.is_public ? 'rgba(0, 229, 255, 0.15)' : 'rgba(168, 85, 247, 0.15)'};
      ">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.1);">
          <div style="
            width: 32px;
            height: 32px;
            background: linear-gradient(135deg, ${node.is_public ? COLORS.arcCyan : COLORS.arcPurple}40 0%, transparent 100%);
            border: 1px solid ${node.is_public ? COLORS.arcCyan : COLORS.arcPurple};
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${node.is_public ? COLORS.arcCyan : COLORS.arcPurple}" stroke-width="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div>
            <div style="font-weight: 600; color: #fff; font-size: 13px;">pNode</div>
            <div style="
              display: inline-block;
              padding: 2px 8px;
              background: ${node.is_public ? 'rgba(0, 229, 255, 0.15)' : 'rgba(168, 85, 247, 0.15)'};
              border: 1px solid ${node.is_public ? 'rgba(0, 229, 255, 0.3)' : 'rgba(168, 85, 247, 0.3)'};
              border-radius: 4px;
              font-size: 10px;
              color: ${node.is_public ? COLORS.arcCyan : COLORS.arcPurple};
              text-transform: uppercase;
              letter-spacing: 0.5px;
            ">${node.is_public ? 'Public' : 'Private'}</div>
          </div>
        </div>
        
        <div style="font-family: 'JetBrains Mono', monospace; font-size: 11px; color: ${COLORS.textSecondary}; margin-bottom: 12px; word-break: break-all;">
          ${truncateAddress(node.pubkey, 10, 8)}
        </div>
        
        <div style="display: grid; gap: 8px;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: ${COLORS.textSecondary}; font-size: 12px;">Storage</span>
            <span style="color: ${COLORS.arcCyan}; font-size: 12px; font-family: 'JetBrains Mono', monospace;">
              ${formatBytes(node.storage_committed)}
            </span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: ${COLORS.textSecondary}; font-size: 12px;">Usage</span>
            <span style="color: ${COLORS.arcPurple}; font-size: 12px; font-family: 'JetBrains Mono', monospace;">
              ${formatPercentage(node.storage_usage_percent)}
            </span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: ${COLORS.textSecondary}; font-size: 12px;">Version</span>
            <span style="color: #fff; font-size: 12px;">${node.version}</span>
          </div>
        </div>
        
        ${node.city && node.country ? `
          <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; gap: 6px;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="${COLORS.textSecondary}" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span style="color: ${COLORS.textSecondary}; font-size: 11px;">${node.city}, ${node.country}</span>
          </div>
        ` : ''}
      </div>
    `;
  }, []);

  // Arc color function with glow effect
  const arcColor = useCallback((arc) => {
    return arc.color;
  }, []);

  return (
    <section id="map" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="font-outfit font-bold text-3xl sm:text-4xl text-foreground mb-2">
            Global Network
          </h2>
          <p className="text-muted-foreground">
            Live data streams flowing across the pNode network
          </p>
        </motion.div>

        {/* Globe Container */}
        <motion.div
          ref={containerRef}
          className="relative overflow-hidden rounded-2xl"
          style={{
            height: '650px',
            background: `radial-gradient(ellipse at 50% 50%, ${COLORS.landPurple} 0%, ${COLORS.background} 50%, #000 100%)`,
          }}
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          data-testid="network-globe"
        >
          {/* Pulse animation style */}
          <style>{`
            @keyframes pulse {
              0%, 100% { opacity: 1; transform: scale(1); }
              50% { opacity: 0.5; transform: scale(1.5); }
            }
            @keyframes ring-pulse {
              0% { transform: scale(0.5); opacity: 1; }
              100% { transform: scale(2); opacity: 0; }
            }
            .globe-marker:hover {
              z-index: 1000;
            }
          `}</style>

          {!webglSupported ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center p-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">3D Globe Unavailable</h3>
                <p className="text-gray-400 text-sm">WebGL is not supported in this browser.</p>
              </div>
            </div>
          ) : (loading && nodesWithGeo.length === 0) || !globeReady ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-gray-400">{globeReady ? 'Initializing network...' : 'Loading 3D globe...'}</p>
              </div>
            </div>
          ) : Globe ? (
            <GlobeErrorBoundary>
              <Suspense fallback={
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
                </div>
              }>
                <Globe
                  ref={globeRef}
                  width={dimensions.width}
                  height={dimensions.height}
                  backgroundColor="rgba(0,0,0,0)"

                  // Globe appearance - dark cyberpunk style
                  globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
                  bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"

                  // Atmosphere glow
                  atmosphereColor={COLORS.atmosphereCyan}
                  atmosphereAltitude={0.25}

                  // Node points on the globe - visible glowing dots
                  pointsData={nodesWithGeo}
                  pointLat="lat"
                  pointLng="lng"
                  pointAltitude={0.01}
                  pointRadius={0.6}
                  pointColor="color"
                  pointLabel={markerLabel}
                  onPointClick={handlePointClick}
                  onPointHover={handlePointHover}
                  pointsMerge={false}

                  // Animated connection arcs
                  arcsData={arcsData}
                  arcStartLat="startLat"
                  arcStartLng="startLng"
                  arcEndLat="endLat"
                  arcEndLng="endLng"
                  arcColor={arcColor}
                  arcStroke={0.8}
                  arcDashLength={0.5}
                  arcDashGap={0.25}
                  arcDashAnimateTime={2000}
                  arcAltitude={0.12}
                  arcAltitudeAutoScale={0.35}

                  // Ring pulses at active nodes
                  ringsData={ringsData}
                  ringColor={() => (t) => `rgba(34, 211, 238, ${1 - t})`}
                  ringMaxRadius="maxR"
                  ringPropagationSpeed="propagationSpeed"
                  ringRepeatPeriod="repeatPeriod"
                  ringAltitude={0.002}

                  enablePointerInteraction={true}
                />
              </Suspense>
            </GlobeErrorBoundary>
          ) : null}

          {/* Overlay gradient for depth */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `
                radial-gradient(circle at 50% 50%, transparent 30%, rgba(5, 5, 16, 0.2) 60%, rgba(0, 0, 0, 0.6) 100%),
                radial-gradient(ellipse at 30% 20%, rgba(0, 229, 255, 0.03) 0%, transparent 50%),
                radial-gradient(ellipse at 70% 80%, rgba(168, 85, 247, 0.03) 0%, transparent 50%)
              `,
            }}
          />

          {/* Legend Panel */}
          <div className="absolute bottom-6 left-6 backdrop-blur-xl bg-black/60 border border-cyan-500/20 rounded-xl p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400 mb-4">Network Legend</p>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(0,229,255,0.8)]" />
                  <div className="absolute inset-0 w-3 h-3 rounded-full bg-cyan-400 animate-ping opacity-50" />
                </div>
                <span className="text-sm text-gray-300">Public Nodes</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-3 h-3 rounded-full bg-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.8)]" />
                  <div className="absolute inset-0 w-3 h-3 rounded-full bg-purple-400 animate-ping opacity-50" />
                </div>
                <span className="text-sm text-gray-300">Private Nodes</span>
              </div>
              <div className="flex items-center gap-3 mt-2 pt-3 border-t border-white/10">
                <div className="w-6 h-0.5 bg-gradient-to-r from-cyan-400 via-cyan-400/50 to-transparent rounded shadow-[0_0_8px_rgba(0,229,255,0.5)]" />
                <span className="text-sm text-gray-300">Data Stream</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative w-6 flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full border-2 border-cyan-400/50 animate-ping" />
                </div>
                <span className="text-sm text-gray-300">Active Transfer</span>
              </div>
            </div>
          </div>

          {/* Stats Panel */}
          <div className="absolute top-6 right-6 backdrop-blur-xl bg-black/60 border border-cyan-500/20 rounded-xl px-5 py-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)] animate-pulse" />
              <span className="text-xs uppercase tracking-wider text-gray-400">Network Status</span>
            </div>
            <p className="text-2xl font-bold font-mono text-white mb-1">
              {nodesWithGeo.length}
              <span className="text-sm font-normal text-gray-400 ml-2">nodes</span>
            </p>
            <p className="text-sm text-gray-500">
              <span className="font-mono text-cyan-400">{arcsData.length}</span>
              {' '}active connections
            </p>
          </div>

          {/* Title overlay */}
          <div className="absolute top-6 left-6 pointer-events-none">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00e5ff" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </div>
              <span className="text-xs uppercase tracking-widest text-cyan-400 font-semibold">Live Network</span>
            </div>
          </div>
        </motion.div>

        {/* Info message */}
        {nodesWithGeo.length === 0 && !loading && (
          <motion.p
            className="text-center text-gray-500 mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            Resolving node locations across the network...
          </motion.p>
        )}
      </div>
    </section>
  );
};

export default NetworkGlobe;
