import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Map, { Marker, Popup, NavigationControl } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { truncateAddress, formatBytes, formatPercentage } from '../hooks/usePodsData';
import { Globe as GlobeIcon, Map as MapIcon } from 'lucide-react';

// Neo Brutalist color palette
const COLORS = {
  markerPublic: '#FF6B6B', // Red for public
  markerPrivate: '#4ECDC4', // Teal for private
  textPrimary: '#000000',
  textSecondary: '#666666',
};

const NetworkGlobe = ({ data, loading, onNodeSelect, themeClass = '' }) => {
  const [is3D, setIs3D] = useState(true);
  const [popupInfo, setPopupInfo] = useState(null);
  const mapRef = useRef(null);

  const mapStyle = themeClass.includes('theme-black')
    ? "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
    : "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";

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
        color: pod.is_public ? COLORS.markerPublic : COLORS.markerPrivate,
      }));
  }, [data]);

  const handleMarkerClick = useCallback((node, e) => {
    e.originalEvent.stopPropagation();
    setPopupInfo(node);
  }, []);

  // Update map projection and view when toggling 3D/2D
  useEffect(() => {
    if (mapRef.current) {
      const map = mapRef.current.getMap();
      if (is3D) {
        map.setProjection({
          name: 'globe',
        });
      } else {
        map.setProjection({
          name: 'mercator',
        });
      }
    }
  }, [is3D]);

  return (
    <section id="map" className="py-20 px-4 sm:px-6 lg:px-8 bg-neo-bg">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="font-outfit font-black text-3xl sm:text-4xl text-black uppercase mb-2">
            Global Network
          </h2>
          <p className="font-bold text-gray-600 uppercase tracking-wide">
            Live node distribution across the network
          </p>
        </motion.div>

        {/* Map Container */}
        <motion.div
          className="relative overflow-hidden rounded-lg border-3 border-black shadow-neo bg-white"
          style={{ height: '650px' }}
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          data-testid="network-map"
        >
          {/* View Toggle Button */}
          <div className="absolute top-6 right-6 z-20 flex gap-2">
            <button
              onClick={() => setIs3D(false)}
              className={`p-2 border-2 border-black shadow-[2px_2px_0px_#000] transition-all ${!is3D ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-100'}`}
              title="2D Map View"
            >
              <MapIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIs3D(true)}
              className={`p-2 border-2 border-black shadow-[2px_2px_0px_#000] transition-all ${is3D ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-100'}`}
              title="3D Globe View"
            >
              <GlobeIcon className="w-5 h-5" />
            </button>
          </div>

          <Map
            ref={mapRef}
            initialViewState={{
              longitude: 0,
              latitude: 20,
              zoom: 1.5
            }}
            style={{ width: '100%', height: '100%' }}
            mapStyle={mapStyle}
            attributionControl={false}
            projection={is3D ? 'globe' : 'mercator'}
          >
            <NavigationControl position="bottom-right" showCompass={false} />

            {nodesWithGeo.map((node, index) => (
              <Marker
                key={`marker-${index}`}
                longitude={node.lng}
                latitude={node.lat}
                anchor="bottom"
                onClick={(e) => handleMarkerClick(node, e)}
              >
                <div className="group relative cursor-pointer transition-transform hover:scale-110 hover:z-50">
                  <div
                    className="w-6 h-6 border-2 border-black rounded-sm flex items-center justify-center shadow-[3px_3px_0px_#000] transition-all group-hover:shadow-[5px_5px_0px_#000] group-hover:-translate-y-1"
                    style={{ backgroundColor: node.color }}
                  >
                    <div className="w-2 h-2 bg-black rounded-full" />
                  </div>
                </div>
              </Marker>
            ))}

            {popupInfo && (
              <Popup
                anchor="top"
                longitude={popupInfo.lng}
                latitude={popupInfo.lat}
                onClose={() => setPopupInfo(null)}
                closeButton={false}
                className="neo-popup"
                maxWidth="300px"
                offset={15}
              >
                <div className={`${themeClass.includes('theme-black') ? 'bg-[#1a1a1a] border-white shadow-[6px_6px_0px_#fff]' : 'bg-white border-black shadow-[6px_6px_0px_#000]'} border-2 p-4 min-w-[240px]`}>
                  <div className={`flex items-center justify-between mb-3 border-b-2 ${themeClass.includes('theme-black') ? 'border-white' : 'border-black'} pb-2`}>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-4 h-4 border-2 ${themeClass.includes('theme-black') ? 'border-white' : 'border-black'} rounded-sm`}
                        style={{ backgroundColor: popupInfo.color }}
                      />
                      <span className={`font-black uppercase text-sm ${themeClass.includes('theme-black') ? 'text-white' : 'text-black'}`}>pNode Details</span>
                    </div>
                    <button
                      onClick={() => setPopupInfo(null)}
                      className={`w-5 h-5 flex items-center justify-center border-2 ${themeClass.includes('theme-black') ? 'border-white text-white hover:bg-white hover:text-black' : 'border-black text-black hover:bg-black hover:text-white'} transition-colors`}
                    >
                      ×
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <span className={`text-[10px] font-bold uppercase block ${themeClass.includes('theme-black') ? 'text-gray-400' : 'text-gray-600'}`}>Public Key</span>
                      <span className={`font-mono font-bold text-xs break-all ${themeClass.includes('theme-black') ? 'text-white' : 'text-black'}`}>
                        {truncateAddress(popupInfo.pubkey, 10, 8)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className={`text-[10px] font-bold uppercase block ${themeClass.includes('theme-black') ? 'text-gray-400' : 'text-gray-600'}`}>Type</span>
                        <span className={`text-xs font-black uppercase ${popupInfo.is_public ? (themeClass.includes('theme-black') ? 'text-[#3B82F6]' : 'text-[#FF6B6B]') : (themeClass.includes('theme-black') ? 'text-[#6BCB77]' : 'text-[#4ECDC4]')}`}>
                          {popupInfo.is_public ? 'Public' : 'Private'}
                        </span>
                      </div>
                      <div>
                        <span className={`text-[10px] font-bold uppercase block ${themeClass.includes('theme-black') ? 'text-gray-400' : 'text-gray-600'}`}>Version</span>
                        <span className={`text-xs font-bold ${themeClass.includes('theme-black') ? 'text-white' : 'text-black'}`}>{popupInfo.version}</span>
                      </div>
                    </div>

                    <div className={`grid grid-cols-2 gap-2 pt-2 border-t-2 ${themeClass.includes('theme-black') ? 'border-white/20' : 'border-black/10'}`}>
                      <div>
                        <span className={`text-[10px] font-bold uppercase block ${themeClass.includes('theme-black') ? 'text-gray-400' : 'text-gray-600'}`}>Storage</span>
                        <span className={`font-mono text-xs font-bold ${themeClass.includes('theme-black') ? 'text-white' : 'text-black'}`}>{formatBytes(popupInfo.storage_committed)}</span>
                      </div>
                      <div>
                        <span className={`text-[10px] font-bold uppercase block ${themeClass.includes('theme-black') ? 'text-gray-400' : 'text-gray-600'}`}>Usage</span>
                        <span className={`font-mono text-xs font-bold ${themeClass.includes('theme-black') ? 'text-white' : 'text-black'}`}>{formatPercentage(popupInfo.storage_usage_percent)}</span>
                      </div>
                    </div>

                    {popupInfo.city && (
                      <div className={`pt-2 border-t-2 ${themeClass.includes('theme-black') ? 'border-white/20' : 'border-black/10'} flex items-center gap-1`}>
                        <span className={`text-[10px] font-bold uppercase ${themeClass.includes('theme-black') ? 'text-gray-400' : 'text-gray-600'}`}>Location:</span>
                        <span className={`text-xs font-bold uppercase ${themeClass.includes('theme-black') ? 'text-white' : 'text-black'}`}>{popupInfo.city}, {popupInfo.country}</span>
                      </div>
                    )}

                    <button
                      onClick={() => {
                        if (onNodeSelect) onNodeSelect(popupInfo);
                        setPopupInfo(null);
                      }}
                      className={`w-full mt-4 py-2 text-xs font-bold uppercase transition-colors ${themeClass.includes('theme-black') ? 'bg-white text-black hover:bg-gray-200' : 'bg-black text-white hover:bg-gray-800'}`}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </Popup>
            )}
          </Map>

          {/* Legend Panel */}
          <div className="absolute bottom-6 left-6 bg-white border-2 border-black shadow-neo-sm rounded-lg p-5 z-10">
            <p className="text-xs font-black uppercase tracking-widest text-black mb-4 border-b-2 border-black pb-2">Network Legend</p>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-sm bg-[#FF6B6B] border-2 border-black shadow-[2px_2px_0px_#000]" />
                <span className="text-sm font-bold text-black uppercase">Public Nodes</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-sm bg-[#4ECDC4] border-2 border-black shadow-[2px_2px_0px_#000]" />
                <span className="text-sm font-bold text-black uppercase">Private Nodes</span>
              </div>
            </div>
          </div>

          {/* Stats Panel - Moved down slightly to accommodate toggle */}
          <div className="absolute top-20 right-6 bg-white border-2 border-black shadow-neo-sm rounded-lg px-5 py-4 z-10">
            <div className="flex items-center gap-3 mb-3 border-b-2 border-black pb-2">
              <div className="w-3 h-3 rounded-full bg-green-500 border-2 border-black animate-pulse" />
              <span className="text-xs font-black uppercase tracking-wider text-black">Network Status</span>
            </div>
            <p className="text-3xl font-black font-outfit text-black mb-1">
              {nodesWithGeo.length}
              <span className="text-sm font-bold text-gray-600 ml-2 uppercase">nodes</span>
            </p>
            <p className="text-sm font-bold text-gray-600 uppercase">
              <span className="font-black text-black">Global</span>
              {' '}distribution
            </p>
          </div>

          {/* Title overlay */}
          <div className="absolute top-6 left-6 pointer-events-none z-10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-10 h-10 rounded-md bg-neo-main border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </div>
              <span className="text-xs font-black uppercase tracking-widest text-black bg-white px-2 py-1 border-2 border-black shadow-[2px_2px_0px_#000]">Live Network</span>
            </div>
          </div>
        </motion.div>

        {/* Info message */}
        {nodesWithGeo.length === 0 && !loading && (
          <motion.p
            className="text-center text-gray-600 font-bold uppercase mt-6"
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
