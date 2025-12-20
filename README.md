# Xandeum pNode Network Explorer

A production-quality web-based analytics platform for monitoring Xandeum pNodes. Features a real-time dashboard with an interactive 3D globe, network statistics, charts, and a searchable node table.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20.x-green.svg)
![Python](https://img.shields.io/badge/python-3.12-blue.svg)

## Features

- 📊 **Real-time Network Metrics** - Total nodes, storage committed/used, average uptime
- 🌍 **Interactive 3D Globe** - Visualize node locations worldwide with animated data streams
- 📈 **Analytics Charts** - Version distribution, storage ranking, uptime histogram
- 🔍 **Searchable Node Table** - Filter by address, pubkey, version with pagination
- 🌙 **Dark/Light Theme** - Toggle between themes with localStorage persistence
- 🔄 **Auto-refresh** - Data updates every 30 seconds

## Tech Stack

| Component | Technology |
|-----------|------------|
| **Frontend** | React 19, Tailwind CSS, shadcn/ui, Framer Motion |
| **Backend** | FastAPI (Python), Uvicorn |
| **Database** | MongoDB |
| **3D Globe** | react-globe.gl, Three.js |
| **Charts** | Recharts |

## Project Structure

```
xandeum/
├── backend/
│   ├── server.py          # FastAPI application
│   ├── requirements.txt   # Python dependencies
│   └── .env              # Backend environment variables
├── frontend/
│   ├── src/
│   │   ├── App.js        # Main application
│   │   ├── components/   # React components
│   │   ├── context/      # Theme context
│   │   └── hooks/        # Custom hooks (usePodsData)
│   ├── public/
│   ├── package.json
│   └── .env              # Frontend environment variables
└── README.md
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/` | GET | Welcome message |
| `/api/pods/raw` | GET | Pods data without geolocation (fast) |
| `/api/pods` | GET | Pods data with geolocation (slower) |
| `/api/geolocation/{ip}` | GET | Get geolocation for single IP |

---

## Deployment Guide for AWS EC2 (Ubuntu)

### Prerequisites

- AWS EC2 instance running Ubuntu 22.04 or 24.04
- At least 2GB RAM, 20GB storage
- Security Group with ports 22, 3000, 8001 open

### Step 1: Connect to Your EC2 Instance

```bash
ssh -i your-key.pem ubuntu@your-ec2-public-ip
```

### Step 2: Update System & Install Dependencies

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Python pip and venv
sudo apt install -y python3-pip python3-venv

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install Yarn
sudo npm install -g yarn

# Install MongoDB
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update
sudo apt install -y mongodb-org

# Start and enable MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Step 3: Clone the Repository

```bash
cd /home/ubuntu
git clone https://github.com/srimankatipally/xandeum.git
cd xandeum
```

### Step 4: Setup Backend

```bash
cd /home/ubuntu/xandeum/backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install fastapi uvicorn motor python-dotenv httpx pydantic

# Create .env file
cat > .env << 'EOF'
MONGO_URL=mongodb://localhost:27017
DB_NAME=xandeum
CORS_ORIGINS=*
PRPC_ENDPOINT=http://207.244.255.1:6000/rpc
EOF

# Start backend (background)
nohup uvicorn server:app --host 0.0.0.0 --port 8001 > /tmp/backend.log 2>&1 &

# Verify it's running
curl http://localhost:8001/api/
```

### Step 5: Setup Frontend

```bash
cd /home/ubuntu/xandeum/frontend

# Install dependencies
yarn install

# Create .env file (optional - frontend auto-detects backend URL)
cat > .env << 'EOF'
REACT_APP_BACKEND_URL=http://localhost:8001
EOF

# Start frontend (background)
nohup yarn start > /tmp/frontend.log 2>&1 &

# Wait for compilation (~30-60 seconds)
sleep 45
tail -20 /tmp/frontend.log
```

### Step 6: Configure EC2 Security Group

In AWS Console, add these inbound rules to your Security Group:

| Type | Port | Source |
|------|------|--------|
| Custom TCP | 3000 | 0.0.0.0/0 |
| Custom TCP | 8001 | 0.0.0.0/0 |

### Step 7: Access Your Application

Open in your browser:
- **Frontend**: `http://YOUR_EC2_PUBLIC_IP:3000`
- **Backend API**: `http://YOUR_EC2_PUBLIC_IP:8001/api/`

---

## Service Management

### Check Running Services

```bash
# Check ports
ss -tlnp | grep -E ':(3000|8001|27017)'

# Check logs
tail -f /tmp/backend.log
tail -f /tmp/frontend.log
```

### Restart Services

```bash
# Restart Backend
pkill -f "uvicorn server:app"
cd /home/ubuntu/xandeum/backend
source venv/bin/activate
nohup uvicorn server:app --host 0.0.0.0 --port 8001 > /tmp/backend.log 2>&1 &

# Restart Frontend
pkill -f "craco start"
cd /home/ubuntu/xandeum/frontend
nohup yarn start > /tmp/frontend.log 2>&1 &
```

### Stop Services

```bash
pkill -f "uvicorn server:app"
pkill -f "craco start"
```

---

## Production Deployment (Optional)

For production, consider using:

### 1. Systemd Services

Create `/etc/systemd/system/xandeum-backend.service`:

```ini
[Unit]
Description=Xandeum Backend API
After=network.target mongod.service

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/xandeum/backend
Environment=PATH=/home/ubuntu/xandeum/backend/venv/bin
ExecStart=/home/ubuntu/xandeum/backend/venv/bin/uvicorn server:app --host 0.0.0.0 --port 8001
Restart=always

[Install]
WantedBy=multi-user.target
```

### 2. Build Production Frontend

```bash
cd /home/ubuntu/xandeum/frontend
yarn build
# Serve with nginx or similar
```

### 3. Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:8001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## Environment Variables

### Backend (`/backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGO_URL` | MongoDB connection string | `mongodb://localhost:27017` |
| `DB_NAME` | Database name | `xandeum` |
| `CORS_ORIGINS` | Allowed CORS origins | `*` |
| `PRPC_ENDPOINT` | pRPC endpoint URL | `http://207.244.255.1:6000/rpc` |

### Frontend (`/frontend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_BACKEND_URL` | Backend API URL | Auto-detected |

---

## Troubleshooting

### Frontend shows "ERR_BLOCKED_BY_CLIENT"
- Hard refresh browser: `Ctrl+Shift+R`
- Check if backend is running: `curl http://localhost:8001/api/`
- Ensure port 8001 is open in Security Group

### 3D Globe not loading
- WebGL may not be supported in your browser
- Try Chrome, Firefox, or Edge with hardware acceleration enabled

### MongoDB connection failed
- Check MongoDB is running: `sudo systemctl status mongod`
- Start if needed: `sudo systemctl start mongod`

### Port already in use
```bash
# Find and kill process on port
lsof -ti :3000 | xargs kill -9
lsof -ti :8001 | xargs kill -9
```

---

## License

MIT License - See LICENSE file for details.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
