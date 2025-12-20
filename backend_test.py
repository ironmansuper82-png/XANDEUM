#!/usr/bin/env python3
"""
Backend API Testing for Xandeum pNode Network Explorer
Tests the FastAPI backend endpoints and data integrity
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, List

class XandeumAPITester:
    def __init__(self, base_url="https://xandeum-network.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test_name": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat(),
            "response_data": response_data if success else None
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    {details}")

    def test_root_endpoint(self) -> bool:
        """Test /api/ endpoint returns welcome message"""
        try:
            response = requests.get(f"{self.base_url}/api/", timeout=30)
            
            if response.status_code == 200:
                data = response.json()
                if "message" in data and "Xandeum" in data["message"]:
                    self.log_test(
                        "Root API Endpoint", 
                        True, 
                        f"Status: {response.status_code}, Message: {data['message']}", 
                        data
                    )
                    return True
                else:
                    self.log_test(
                        "Root API Endpoint", 
                        False, 
                        f"Invalid response format: {data}"
                    )
                    return False
            else:
                self.log_test(
                    "Root API Endpoint", 
                    False, 
                    f"HTTP {response.status_code}: {response.text}"
                )
                return False
                
        except Exception as e:
            self.log_test("Root API Endpoint", False, f"Exception: {str(e)}")
            return False

    def test_pods_raw_endpoint(self) -> bool:
        """Test /api/pods/raw endpoint returns valid pods data"""
        try:
            response = requests.get(f"{self.base_url}/api/pods/raw", timeout=60)
            
            if response.status_code == 200:
                data = response.json()
                
                # Validate response structure
                required_fields = [
                    "pods", "total_nodes", "public_nodes", "private_nodes",
                    "total_storage_committed", "total_storage_used", 
                    "average_usage_percent", "average_uptime", 
                    "version_distribution", "last_updated"
                ]
                
                missing_fields = [field for field in required_fields if field not in data]
                if missing_fields:
                    self.log_test(
                        "Pods Raw Endpoint Structure", 
                        False, 
                        f"Missing fields: {missing_fields}"
                    )
                    return False
                
                # Validate pods data
                pods = data.get("pods", [])
                if not isinstance(pods, list):
                    self.log_test(
                        "Pods Raw Endpoint Data", 
                        False, 
                        "Pods field is not a list"
                    )
                    return False
                
                # Check if we have nodes (should be 147 according to context)
                total_nodes = data.get("total_nodes", 0)
                if total_nodes == 0:
                    self.log_test(
                        "Pods Raw Endpoint Data", 
                        False, 
                        "No nodes returned from API"
                    )
                    return False
                
                # Validate individual pod structure
                if pods:
                    sample_pod = pods[0]
                    pod_required_fields = [
                        "address", "is_public", "last_seen_timestamp", 
                        "pubkey", "rpc_port", "storage_committed", 
                        "storage_usage_percent", "storage_used", 
                        "uptime", "version"
                    ]
                    
                    missing_pod_fields = [field for field in pod_required_fields if field not in sample_pod]
                    if missing_pod_fields:
                        self.log_test(
                            "Pods Raw Endpoint Pod Structure", 
                            False, 
                            f"Missing pod fields: {missing_pod_fields}"
                        )
                        return False
                
                self.log_test(
                    "Pods Raw Endpoint", 
                    True, 
                    f"Status: {response.status_code}, Nodes: {total_nodes}, Public: {data.get('public_nodes', 0)}, Private: {data.get('private_nodes', 0)}", 
                    {
                        "total_nodes": total_nodes,
                        "public_nodes": data.get("public_nodes", 0),
                        "private_nodes": data.get("private_nodes", 0),
                        "sample_pod_keys": list(pods[0].keys()) if pods else []
                    }
                )
                return True
                
            else:
                self.log_test(
                    "Pods Raw Endpoint", 
                    False, 
                    f"HTTP {response.status_code}: {response.text}"
                )
                return False
                
        except Exception as e:
            self.log_test("Pods Raw Endpoint", False, f"Exception: {str(e)}")
            return False

    def test_pods_with_geo_endpoint(self) -> bool:
        """Test /api/pods endpoint with geolocation (optional test)"""
        try:
            response = requests.get(f"{self.base_url}/api/pods", timeout=120)
            
            if response.status_code == 200:
                data = response.json()
                
                # Check if geolocation data is present
                pods = data.get("pods", [])
                geo_pods = [p for p in pods if p.get("latitude") and p.get("longitude")]
                
                self.log_test(
                    "Pods with Geolocation", 
                    True, 
                    f"Status: {response.status_code}, Total: {len(pods)}, With Geo: {len(geo_pods)}", 
                    {
                        "total_pods": len(pods),
                        "geo_pods": len(geo_pods),
                        "geo_percentage": (len(geo_pods) / len(pods) * 100) if pods else 0
                    }
                )
                return True
                
            else:
                self.log_test(
                    "Pods with Geolocation", 
                    False, 
                    f"HTTP {response.status_code}: {response.text}"
                )
                return False
                
        except Exception as e:
            self.log_test("Pods with Geolocation", False, f"Exception: {str(e)}")
            return False

    def test_data_consistency(self) -> bool:
        """Test data consistency between endpoints"""
        try:
            # Get raw data
            raw_response = requests.get(f"{self.base_url}/api/pods/raw", timeout=60)
            if raw_response.status_code != 200:
                self.log_test("Data Consistency", False, "Could not fetch raw data")
                return False
            
            raw_data = raw_response.json()
            
            # Validate calculations
            pods = raw_data.get("pods", [])
            total_nodes = len(pods)
            public_nodes = sum(1 for p in pods if p.get("is_public", False))
            private_nodes = total_nodes - public_nodes
            
            reported_total = raw_data.get("total_nodes", 0)
            reported_public = raw_data.get("public_nodes", 0)
            reported_private = raw_data.get("private_nodes", 0)
            
            if (total_nodes == reported_total and 
                public_nodes == reported_public and 
                private_nodes == reported_private):
                
                self.log_test(
                    "Data Consistency", 
                    True, 
                    f"Calculated vs Reported - Total: {total_nodes}/{reported_total}, Public: {public_nodes}/{reported_public}, Private: {private_nodes}/{reported_private}"
                )
                return True
            else:
                self.log_test(
                    "Data Consistency", 
                    False, 
                    f"Mismatch - Calculated: T:{total_nodes}/P:{public_nodes}/Pr:{private_nodes}, Reported: T:{reported_total}/P:{reported_public}/Pr:{reported_private}"
                )
                return False
                
        except Exception as e:
            self.log_test("Data Consistency", False, f"Exception: {str(e)}")
            return False

    def run_all_tests(self) -> Dict[str, Any]:
        """Run all backend tests"""
        print("🚀 Starting Xandeum pNode Network Explorer Backend Tests")
        print(f"📡 Testing API at: {self.base_url}")
        print("=" * 60)
        
        # Core API tests
        self.test_root_endpoint()
        self.test_pods_raw_endpoint()
        
        # Optional tests
        self.test_pods_with_geo_endpoint()
        self.test_data_consistency()
        
        # Summary
        print("=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        
        if success_rate >= 75:
            print(f"✅ Backend Status: HEALTHY ({success_rate:.1f}%)")
        elif success_rate >= 50:
            print(f"⚠️  Backend Status: DEGRADED ({success_rate:.1f}%)")
        else:
            print(f"❌ Backend Status: CRITICAL ({success_rate:.1f}%)")
        
        return {
            "success_rate": success_rate,
            "tests_passed": self.tests_passed,
            "tests_run": self.tests_run,
            "test_results": self.test_results,
            "status": "HEALTHY" if success_rate >= 75 else "DEGRADED" if success_rate >= 50 else "CRITICAL"
        }

def main():
    """Main test execution"""
    tester = XandeumAPITester()
    results = tester.run_all_tests()
    
    # Save results to file
    with open('/app/test_reports/backend_test_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    # Exit with appropriate code
    return 0 if results["success_rate"] >= 75 else 1

if __name__ == "__main__":
    sys.exit(main())