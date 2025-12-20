# Xandeum pNode Network Explorer

## Original Problem Statement
Build a production-quality web-based analytics platform for Xandeum pNodes using the pRPC endpoint at `http://207.244.255.1:6000/rpc` with method `get-pods-with-stats`.

### User Choices
- **Map Style**: 3D Interactive Globe (Three.js/react-globe.gl)
- **IP Geolocation**: Free API (ip-api.com)
- **Refresh Interval**: 30 seconds
- **Theme**: Dark + Light mode toggle
- **Design**: Custom Xandeum-inspired design (Solana ecosystem aesthetic)

## Architecture & Implementation

### Tech Stack
- **Frontend**: React 19 + Tailwind CSS + shadcn/ui components
- **Backend**: FastAPI (Python)
- **Database**: MongoDB (for potential future storage)
- **Charts**: Recharts
- **3D Globe**: react-globe.gl
- **Animations**: Framer Motion

### Features Implemented

#### 1. Hero Section
- Animated gradient background
- Live network status badge
- Quick stats (node count, storage, decentralized status)
- "View Network" CTA button

#### 2. Network Overview
- 6 metric cards with real-time data:
  - Total pNodes
  - Public Nodes (with percentage)
  - Private Nodes (with percentage)
  - Storage Committed (TB)
  - Storage Used (GB)
  - Average Uptime
- Animated number counters
- Neon accent borders

#### 3. Node Table
- Full list of all pNodes (147 nodes)
- Search by address, pubkey, or version
- Filter: Public Only toggle
- Filter: Version dropdown
- Sortable columns (Used, Committed, Usage %, Uptime, Last Seen)
- Pagination (10 per page)
- Click row to open detail panel

#### 4. Node Detail Panel
- Slide-in drawer from right
- Full pubkey with copy button
- Storage usage progress bar
- Connection details (address, RPC port, uptime, version)
- Location (when geolocation available)

#### 5. 3D Globe Map
- Interactive globe with auto-rotation
- Node markers colored by status (green=public, purple=private)
- Tooltips on hover showing node details
- Legend panel
- Pan, zoom, and rotate controls

#### 6. Analytics Charts
- Storage Usage Ranking (bar chart - top 10 nodes)
- Version Distribution (donut chart)
- Uptime Distribution (histogram with buckets)

#### 7. Theme Toggle
- Dark mode (default)
- Light mode
- Persisted in localStorage

### API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/` | GET | Welcome message |
| `/api/pods/raw` | GET | Fast pods data without geolocation |
| `/api/pods` | GET | Full pods data with geolocation (slower) |
| `/api/geolocation/{ip}` | GET | Get geolocation for single IP |

### Environment Variables

**Backend (`/app/backend/.env`)**
- `MONGO_URL`: MongoDB connection string
- `DB_NAME`: Database name
- `CORS_ORIGINS`: Allowed CORS origins
- `PRPC_ENDPOINT`: pRPC endpoint URL (default: http://207.244.255.1:6000/rpc)

**Frontend (`/app/frontend/.env`)**
- `REACT_APP_BACKEND_URL`: Backend API URL

## Running the Project

### Development
```bash
# Backend
cd /app/backend
pip install -r requirements.txt
uvicorn server:app --reload --host 0.0.0.0 --port 8001

# Frontend
cd /app/frontend
yarn install
yarn start
```

### Production
The app uses supervisor for process management. Restart services with:
```bash
sudo supervisorctl restart backend frontend
```

## Next Action Items

### Phase 2 Enhancements
1. **Historical Data Storage**: Store snapshots of network state in MongoDB for time-series analysis
2. **Node Health Scoring**: Implement a composite health score based on uptime, recency, and usage
3. **Alert System**: Add notifications for node downtime or unusual patterns
4. **Export Functionality**: Allow CSV/JSON export of node data
5. **Comparison View**: Compare multiple nodes side-by-side
6. **Performance Optimization**: Add Redis caching for geolocation data

### Known Limitations
- IP geolocation is rate-limited (10 req/s from ip-api.com free tier)
- Some private IPs cannot be geolocated
- Globe markers may overlap in dense regions (clustering not implemented)

## File Structure
```
/app
├── backend/
│   ├── server.py          # FastAPI application
│   ├── requirements.txt   # Python dependencies
│   └── .env              # Environment variables
├── frontend/
│   ├── src/
│   │   ├── App.js        # Main application
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── NetworkOverview.jsx
│   │   │   ├── NodeTable.jsx
│   │   │   ├── NodeDetail.jsx
│   │   │   ├── Charts.jsx
│   │   │   ├── NetworkGlobe.jsx
│   │   │   └── Footer.jsx
│   │   ├── context/
│   │   │   └── ThemeContext.jsx
│   │   ├── hooks/
│   │   │   └── usePodsData.js
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── tailwind.config.js
└── design_guidelines.json  # UI/UX design system
```
