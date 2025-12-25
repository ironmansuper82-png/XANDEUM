import React, { useState, useEffect, lazy, Suspense } from 'react';
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from './components/ui/sonner';
import Header from './components/Header';
import Hero from './components/Hero';
import NetworkOverview from './components/NetworkOverview';
import NodeTable from './components/NodeTable';
import NodeDetail from './components/NodeDetail';
import Charts from './components/Charts';
import Footer from './components/Footer';
import { usePodsData, formatBytes } from './hooks/usePodsData';

// Lazy load the globe for better performance
const NetworkGlobe = lazy(() => import('./components/NetworkGlobe'));

const GlobeLoader = () => (
  <div className="h-[600px] glass-panel flex items-center justify-center">
    <div className="text-center">
      <div className="w-16 h-16 border-4 border-[#00C2FF]/30 border-t-[#00C2FF] rounded-full animate-spin mx-auto mb-4" />
      <p className="text-muted-foreground">Loading 3D Globe...</p>
    </div>
  </div>
);

const Dashboard = ({ themeClass = '' }) => {
  const { data, loading, error, lastUpdated, refetch, fetchWithGeo } = usePodsData(true);
  const [selectedNode, setSelectedNode] = useState(null);
  const [showNodeDetail, setShowNodeDetail] = useState(false);
  const [geoData, setGeoData] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);

  // Fetch geolocation data when raw data is available
  useEffect(() => {
    const loadGeoData = async () => {
      if (data && data.pods?.length > 0 && !geoData && !geoLoading) {
        // Check if any nodes already have geo data
        const hasGeoData = data.pods.some(p => p.latitude && p.longitude);
        if (!hasGeoData) {
          setGeoLoading(true);
          try {
            const result = await fetchWithGeo();
            if (result) {
              setGeoData(result);
            }
          } catch (err) {
            console.error('Geo fetch failed:', err);
          } finally {
            setGeoLoading(false);
          }
        }
      }
    };

    loadGeoData();
  }, [data, geoData, geoLoading, fetchWithGeo]);

  // Use geo data if available, otherwise fall back to raw data
  const displayData = geoData || data;

  const handleNodeSelect = (node) => {
    setSelectedNode(node);
    setShowNodeDetail(true);
  };

  const handleCloseDetail = () => {
    setShowNodeDetail(false);
    setTimeout(() => setSelectedNode(null), 300);
  };

  // Calculate hero stats
  const totalNodes = data?.total_nodes || 0;
  const totalStorage = data?.total_storage_committed
    ? formatBytes(data.total_storage_committed)
    : '0 TB';

  return (
    <div className={`app-container min-h-screen ${themeClass}`}>
      <Header />

      <main>
        {/* Hero Section */}
        <Hero
          totalNodes={totalNodes}
          totalStorage={totalStorage}
          isLoading={loading && !data}
        />

        {/* Error Banner */}
        {error && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="glass-panel p-4 border-l-4 border-[#FF4D4D] bg-[#FF4D4D]/10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-[#FF4D4D]">Connection Error</p>
                  <p className="text-sm text-muted-foreground">{error}</p>
                </div>
                <button
                  onClick={refetch}
                  className="px-4 py-2 bg-[#FF4D4D]/20 hover:bg-[#FF4D4D]/30 text-[#FF4D4D] rounded-lg transition-colors"
                  data-testid="retry-btn"
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Network Overview */}
        <NetworkOverview
          data={displayData}
          loading={loading}
          lastUpdated={lastUpdated}
          onRefresh={refetch}
        />

        {/* Node Table */}
        <NodeTable
          data={displayData}
          loading={loading}
          onNodeSelect={handleNodeSelect}
        />

        {/* 3D Globe */}
        <Suspense fallback={<GlobeLoader />}>
          <NetworkGlobe
            data={displayData}
            loading={loading || geoLoading}
            onNodeSelect={handleNodeSelect}
            themeClass={themeClass}
          />
        </Suspense>

        {/* Charts */}
        <Charts data={displayData} loading={loading} />
      </main>

      {/* Footer */}
      <Footer />

      {/* Node Detail Panel */}
      <NodeDetail
        node={selectedNode}
        isOpen={showNodeDetail}
        onClose={handleCloseDetail}
      />

      {/* Toast Notifications */}
      <Toaster position="bottom-right" />
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard themeClass="theme-black" />} />
          <Route path="/white" element={<Dashboard />} />
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
