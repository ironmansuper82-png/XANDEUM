module.exports = {
    apps: [
        {
            name: "xandeum-backend",
            script: "/home/ubuntu/xandeum-dashboard/backend/venv/bin/python",
            args: "-m uvicorn backend.server:app --host 0.0.0.0 --port 8001",
            cwd: "/home/ubuntu/xandeum-dashboard",
            interpreter: "none",
            env: {
                MONGO_URL: "mongodb://localhost:27017",
                DB_NAME: "xandeum_pnode_db",
                PRPC_ENDPOINT: "http://207.244.255.1:6000/rpc"
            }
        },
        {
            name: "xandeum-frontend",
            script: "serve",
            env: {
                PM2_SERVE_PATH: '/home/ubuntu/xandeum-dashboard/frontend/build',
                PM2_SERVE_PORT: 3000,
                PM2_SERVE_SPA: 'true',
                PM2_SERVE_HOMEPAGE: '/index.html'
            }
        }
    ]
};
