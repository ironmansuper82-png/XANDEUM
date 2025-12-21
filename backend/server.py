from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import httpx
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# pRPC endpoint configuration
PRPC_ENDPOINT = os.environ.get('PRPC_ENDPOINT', 'http://207.244.255.1:6000/rpc')

# Cache for pods data
pods_cache = {
    "data": None,
    "timestamp": None,
    "ttl": 15  # Cache TTL in seconds
}

# IP Geolocation cache
geo_cache: Dict[str, Dict[str, Any]] = {}

# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class PodStats(BaseModel):
    address: str = ""
    is_public: bool = False
    last_seen_timestamp: int = 0
    pubkey: str = ""
    rpc_port: int = 6000
    storage_committed: int = 0
    storage_usage_percent: float = 0.0
    storage_used: int = 0
    uptime: int = 0
    version: str = "unknown"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    city: Optional[str] = None
    country: Optional[str] = None
    country_code: Optional[str] = None

class PodsResponse(BaseModel):
    pods: List[PodStats]
    total_nodes: int
    public_nodes: int
    private_nodes: int
    total_storage_committed: int
    total_storage_used: int
    average_usage_percent: float
    average_uptime: float
    version_distribution: Dict[str, int]
    last_updated: str

async def fetch_ip_geolocation(ip: str) -> Dict[str, Any]:
    """Fetch geolocation data for an IP address using ip-api.com"""
    if ip in geo_cache:
        return geo_cache[ip]
    
    # Clean IP (remove port if present)
    clean_ip = ip.split(':')[0]
    
    # Skip private IPs
    if clean_ip.startswith(('10.', '172.', '192.168.', '127.', 'localhost')):
        return {"lat": 0, "lon": 0, "city": "Private", "country": "N/A", "countryCode": "N/A"}
    
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"http://ip-api.com/json/{clean_ip}")
            if response.status_code == 200:
                data = response.json()
                if data.get("status") == "success":
                    result = {
                        "lat": data.get("lat", 0),
                        "lon": data.get("lon", 0),
                        "city": data.get("city", "Unknown"),
                        "country": data.get("country", "Unknown"),
                        "countryCode": data.get("countryCode", "N/A")
                    }
                    geo_cache[ip] = result
                    return result
    except Exception as e:
        logging.error(f"Geolocation error for {ip}: {e}")
    
    return {"lat": 0, "lon": 0, "city": "Unknown", "country": "Unknown", "countryCode": "N/A"}

async def fetch_pods_from_rpc() -> Dict[str, Any]:
    """Fetch pods data from the pRPC endpoint"""
    current_time = datetime.now(timezone.utc)
    
    # Check cache
    if pods_cache["data"] and pods_cache["timestamp"]:
        age = (current_time - pods_cache["timestamp"]).total_seconds()
        if age < pods_cache["ttl"]:
            return pods_cache["data"]
    
    try:
        async with httpx.AsyncClient(timeout=30.0) as http_client:
            response = await http_client.post(
                PRPC_ENDPOINT,
                json={"jsonrpc": "2.0", "method": "get-pods-with-stats", "id": 1},
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("result") and data["result"].get("pods"):
                    pods_cache["data"] = data["result"]["pods"]
                    pods_cache["timestamp"] = current_time
                    return data["result"]["pods"]
                elif data.get("error"):
                    raise HTTPException(status_code=500, detail=f"RPC Error: {data['error']}")
            else:
                raise HTTPException(status_code=response.status_code, detail="Failed to fetch from RPC")
    except httpx.TimeoutException:
        if pods_cache["data"]:
            return pods_cache["data"]
        raise HTTPException(status_code=504, detail="RPC endpoint timeout")
    except Exception as e:
        if pods_cache["data"]:
            return pods_cache["data"]
        logging.error(f"RPC fetch error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/")
async def root():
    return {"message": "Xandeum pNode Network Explorer API"}

@api_router.get("/pods", response_model=PodsResponse)
async def get_pods():
    """Get all pods with stats and computed metrics"""
    pods_data = await fetch_pods_from_rpc()
    
    if not pods_data:
        return PodsResponse(
            pods=[],
            total_nodes=0,
            public_nodes=0,
            private_nodes=0,
            total_storage_committed=0,
            total_storage_used=0,
            average_usage_percent=0,
            average_uptime=0,
            version_distribution={},
            last_updated=datetime.now(timezone.utc).isoformat()
        )
    
    # Fetch geolocation for all pods in parallel (with rate limiting)
    async def get_pod_with_geo(pod: Dict) -> PodStats:
        ip = pod.get("address") or ""
        geo = await fetch_ip_geolocation(ip)
        
        return PodStats(
            address=pod.get("address") or "",
            is_public=pod.get("is_public") if pod.get("is_public") is not None else False,
            last_seen_timestamp=pod.get("last_seen_timestamp") or 0,
            pubkey=pod.get("pubkey") or "",
            rpc_port=pod.get("rpc_port") or 6000,
            storage_committed=pod.get("storage_committed") or 0,
            storage_usage_percent=pod.get("storage_usage_percent") or 0.0,
            storage_used=pod.get("storage_used") or 0,
            uptime=pod.get("uptime") or 0,
            version=pod.get("version") or "unknown",
            latitude=geo.get("lat"),
            longitude=geo.get("lon"),
            city=geo.get("city"),
            country=geo.get("country"),
            country_code=geo.get("countryCode")
        )
    
    # Process in batches to avoid rate limiting
    batch_size = 10
    pods_with_geo = []
    for i in range(0, len(pods_data), batch_size):
        batch = pods_data[i:i+batch_size]
        batch_results = await asyncio.gather(*[get_pod_with_geo(pod) for pod in batch])
        pods_with_geo.extend(batch_results)
        if i + batch_size < len(pods_data):
            await asyncio.sleep(0.5)  # Rate limiting delay
    
    # Compute aggregate stats
    total_nodes = len(pods_with_geo)
    public_nodes = sum(1 for p in pods_with_geo if p.is_public)
    private_nodes = total_nodes - public_nodes
    total_storage_committed = sum(p.storage_committed for p in pods_with_geo)
    total_storage_used = sum(p.storage_used for p in pods_with_geo)
    average_usage_percent = (
        sum(p.storage_usage_percent for p in pods_with_geo) / total_nodes
        if total_nodes > 0 else 0
    )
    average_uptime = (
        sum(p.uptime for p in pods_with_geo) / total_nodes
        if total_nodes > 0 else 0
    )
    
    # Version distribution
    version_dist: Dict[str, int] = {}
    for pod in pods_with_geo:
        version_dist[pod.version] = version_dist.get(pod.version, 0) + 1
    
    return PodsResponse(
        pods=pods_with_geo,
        total_nodes=total_nodes,
        public_nodes=public_nodes,
        private_nodes=private_nodes,
        total_storage_committed=total_storage_committed,
        total_storage_used=total_storage_used,
        average_usage_percent=average_usage_percent,
        average_uptime=average_uptime,
        version_distribution=version_dist,
        last_updated=datetime.now(timezone.utc).isoformat()
    )

@api_router.get("/pods/raw")
async def get_pods_raw():
    """Get raw pods data without geolocation (faster)"""
    pods_data = await fetch_pods_from_rpc()
    
    if not pods_data:
        return {"pods": [], "last_updated": datetime.now(timezone.utc).isoformat()}
    
    # Compute aggregate stats - handle None values
    total_nodes = len(pods_data)
    public_nodes = sum(1 for p in pods_data if p.get("is_public", False))
    total_storage_committed = sum(p.get("storage_committed") or 0 for p in pods_data)
    total_storage_used = sum(p.get("storage_used") or 0 for p in pods_data)
    average_usage_percent = (
        sum(p.get("storage_usage_percent") or 0 for p in pods_data) / total_nodes
        if total_nodes > 0 else 0
    )
    average_uptime = (
        sum(p.get("uptime") or 0 for p in pods_data) / total_nodes
        if total_nodes > 0 else 0
    )
    
    # Version distribution
    version_dist: Dict[str, int] = {}
    for pod in pods_data:
        v = pod.get("version", "unknown")
        version_dist[v] = version_dist.get(v, 0) + 1
    
    return {
        "pods": pods_data,
        "total_nodes": total_nodes,
        "public_nodes": public_nodes,
        "private_nodes": total_nodes - public_nodes,
        "total_storage_committed": total_storage_committed,
        "total_storage_used": total_storage_used,
        "average_usage_percent": average_usage_percent,
        "average_uptime": average_uptime,
        "version_distribution": version_dist,
        "last_updated": datetime.now(timezone.utc).isoformat()
    }

@api_router.get("/geolocation/{ip}")
async def get_geolocation(ip: str):
    """Get geolocation for a single IP"""
    geo = await fetch_ip_geolocation(ip)
    return geo

class NodeStatsRequest(BaseModel):
    ip: str
    port: int = 6000

@api_router.post("/node-stats")
async def get_node_stats(request: NodeStatsRequest):
    """Proxy request to node RPC to get stats"""
    try:
        url = f"http://{request.ip}:{request.port}/rpc"
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.post(
                url,
                json={"jsonrpc": "2.0", "method": "get-stats", "id": 1},
                headers={"Content-Type": "application/json"}
            )
            if response.status_code == 200:
                return response.json()
            else:
                raise HTTPException(status_code=response.status_code, detail="Failed to fetch node stats")
    except Exception as e:
        logger.error(f"Error fetching node stats from {request.ip}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
