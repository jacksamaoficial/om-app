import requests
import sys
from datetime import datetime
import json

class InsightsHubAPITester:
    def __init__(self, base_url="https://insights-hub-62.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                except:
                    print(f"   Response: {response.text[:200]}...")
            else:
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:500]
                })
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")

            return success, response.json() if response.headers.get('content-type', '').startswith('application/json') else response.text

        except Exception as e:
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_random_question(self):
        """Test GET /api/questions/random"""
        success, response = self.run_test(
            "Get Random Question",
            "GET",
            "questions/random",
            200
        )
        if success and isinstance(response, dict) and 'question' in response:
            print(f"   Question received: {response['question'][:100]}...")
            return True
        return False

    def test_create_response(self):
        """Test POST /api/responses"""
        test_data = {
            "name": "Test User API",
            "department": "QA Testing",
            "answer": "This is a test response from the API testing suite.",
            "question_text": "¿Cual ha sido ese momento 'eureka' donde un dato les salvo la vida?"
        }
        
        success, response = self.run_test(
            "Create Response",
            "POST",
            "responses",
            200,
            data=test_data
        )
        
        if success and isinstance(response, dict) and response.get('success'):
            print(f"   Response ID: {response.get('id')}")
            return response.get('id')
        return None

    def test_admin_login(self):
        """Test POST /api/auth/login"""
        login_data = {
            "email": "admin@omnicom.com",
            "password": "admin123"
        }
        
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and isinstance(response, dict) and 'token' in response:
            self.token = response['token']
            print(f"   Admin logged in: {response.get('email')}")
            print(f"   Token received: {self.token[:20]}...")
            return True
        return False

    def test_get_admin_responses(self):
        """Test GET /api/admin/responses"""
        success, response = self.run_test(
            "Get Admin Responses",
            "GET",
            "admin/responses",
            200
        )
        
        if success and isinstance(response, dict) and 'responses' in response:
            responses_count = len(response['responses'])
            print(f"   Found {responses_count} responses")
            return True
        return False

    def test_admin_stats(self):
        """Test GET /api/admin/stats"""
        success, response = self.run_test(
            "Get Admin Stats",
            "GET",
            "admin/stats",
            200
        )
        
        if success and isinstance(response, dict):
            print(f"   Total responses: {response.get('total_responses', 0)}")
            print(f"   Departments: {response.get('total_departments', 0)}")
            return True
        return False

    def test_export_csv(self):
        """Test GET /api/admin/export/csv"""
        url = f"{self.base_url}/admin/export/csv"
        headers = {'Authorization': f'Bearer {self.token}'}
        
        print(f"\n🔍 Testing Export CSV...")
        print(f"   URL: {url}")
        
        try:
            response = requests.get(url, headers=headers)
            self.tests_run += 1
            
            if response.status_code == 200:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                print(f"   Content-Type: {response.headers.get('content-type')}")
                print(f"   Content-Disposition: {response.headers.get('content-disposition')}")
                return True
            else:
                self.failed_tests.append({
                    "test": "Export CSV",
                    "expected": 200,
                    "actual": response.status_code,
                    "response": response.text[:500]
                })
                print(f"❌ Failed - Expected 200, got {response.status_code}")
                return False
                
        except Exception as e:
            self.failed_tests.append({
                "test": "Export CSV",
                "error": str(e)
            })
            print(f"❌ Failed - Error: {str(e)}")
            return False

    def test_export_excel(self):
        """Test GET /api/admin/export/excel"""
        url = f"{self.base_url}/admin/export/excel"
        headers = {'Authorization': f'Bearer {self.token}'}
        
        print(f"\n🔍 Testing Export Excel...")
        print(f"   URL: {url}")
        
        try:
            response = requests.get(url, headers=headers)
            self.tests_run += 1
            
            if response.status_code == 200:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                print(f"   Content-Type: {response.headers.get('content-type')}")
                print(f"   Content-Disposition: {response.headers.get('content-disposition')}")
                return True
            else:
                self.failed_tests.append({
                    "test": "Export Excel",
                    "expected": 200,
                    "actual": response.status_code,
                    "response": response.text[:500]
                })
                print(f"❌ Failed - Expected 200, got {response.status_code}")
                return False
                
        except Exception as e:
            self.failed_tests.append({
                "test": "Export Excel",
                "error": str(e)
            })
            print(f"❌ Failed - Error: {str(e)}")
            return False

    def test_auth_me(self):
        """Test GET /api/auth/me"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        
        if success and isinstance(response, dict) and 'email' in response:
            print(f"   Current user: {response.get('email')}")
            return True
        return False

    def test_logout(self):
        """Test POST /api/auth/logout"""
        success, response = self.run_test(
            "Admin Logout",
            "POST",
            "auth/logout",
            200
        )
        
        if success:
            self.token = None
            print("   Successfully logged out")
            return True
        return False

def main():
    print("🚀 Starting Insights Hub API Testing...")
    print("=" * 60)
    
    # Setup
    tester = InsightsHubAPITester()
    
    # Test public endpoints first
    print("\n📋 TESTING PUBLIC ENDPOINTS")
    print("-" * 40)
    
    tester.test_random_question()
    response_id = tester.test_create_response()
    
    # Test auth endpoints
    print("\n🔐 TESTING AUTH ENDPOINTS")
    print("-" * 40)
    
    if not tester.test_admin_login():
        print("❌ Admin login failed, stopping admin tests")
        print_results(tester)
        return 1
    
    tester.test_auth_me()
    
    # Test admin endpoints
    print("\n👑 TESTING ADMIN ENDPOINTS")
    print("-" * 40)
    
    tester.test_get_admin_responses()
    tester.test_admin_stats()
    tester.test_export_csv()
    tester.test_export_excel()
    
    # Test logout
    print("\n🚪 TESTING LOGOUT")
    print("-" * 40)
    tester.test_logout()
    
    # Print results
    print_results(tester)
    
    return 0 if tester.tests_passed == tester.tests_run else 1

def print_results(tester):
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 60)
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.failed_tests:
        print(f"\n❌ FAILED TESTS ({len(tester.failed_tests)}):")
        for i, failure in enumerate(tester.failed_tests, 1):
            print(f"{i}. {failure['test']}")
            if 'expected' in failure:
                print(f"   Expected: {failure['expected']}, Got: {failure['actual']}")
            if 'error' in failure:
                print(f"   Error: {failure['error']}")
            if 'response' in failure:
                print(f"   Response: {failure['response'][:100]}...")
    else:
        print("\n✅ All tests passed!")

if __name__ == "__main__":
    sys.exit(main())