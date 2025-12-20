import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

// Dynamically determine backend URL based on current browser location
const getBackendUrl = () => {
  // If env variable is set and not localhost, use it
  if (process.env.REACT_APP_BACKEND_URL &&
    !process.env.REACT_APP_BACKEND_URL.includes('localhost')) {
    return process.env.REACT_APP_BACKEND_URL;
  }

  // Otherwise, use the same host as frontend but on port 8001
  const protocol = window.location.protocol;
  const hostname = window.location.hostname;
  return `${protocol}//${hostname}:8001`;
};

const BACKEND_URL = getBackendUrl();
const API = `${BACKEND_URL}/api`;

// Polling interval in ms (30 seconds)
const POLL_INTERVAL = 30000;

export const usePodsData = (enablePolling = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const pollIntervalRef = useRef(null);

  const fetchData = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${API}/pods/raw`, {
        timeout: 60000, // 60 second timeout for geolocation
      });

      setData(response.data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching pods data:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to fetch data');
      // Keep previous data on error
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchWithGeo = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${API}/pods`, {
        timeout: 120000, // 2 minute timeout for geolocation
      });

      setData(response.data);
      setLastUpdated(new Date());
      return response.data; // Return the data
    } catch (err) {
      console.error('Error fetching pods with geo:', err);
      // Fall back to raw data
      await fetchData(false);
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData(true);
  }, [fetchData]);

  // Initial fetch
  useEffect(() => {
    fetchData(true);
  }, [fetchData]);

  // Set up polling
  useEffect(() => {
    if (enablePolling) {
      pollIntervalRef.current = setInterval(() => {
        fetchData(false);
      }, POLL_INTERVAL);
    }

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [enablePolling, fetchData]);

  return {
    data,
    loading,
    error,
    lastUpdated,
    refetch,
    fetchWithGeo,
  };
};

// Utility functions for formatting
export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0 || bytes === null || bytes === undefined) return '0 B';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

export const formatUptime = (seconds) => {
  if (!seconds || seconds === 0) return '0s';

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0 || parts.length === 0) parts.push(`${minutes}m`);

  return parts.join(' ');
};

export const formatRelativeTime = (timestamp) => {
  if (!timestamp) return 'N/A';

  const now = Math.floor(Date.now() / 1000);
  const diff = now - timestamp;

  if (diff < 0) return 'Just now';
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

export const truncateAddress = (address, startChars = 6, endChars = 4) => {
  if (!address) return 'N/A';
  if (address.length <= startChars + endChars) return address;
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
};

export const formatPercentage = (value, decimals = 2) => {
  if (value === null || value === undefined) return '0%';
  return `${(value * 100).toFixed(decimals)}%`;
};

export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0';
  return new Intl.NumberFormat().format(num);
};

export default usePodsData;
