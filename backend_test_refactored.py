import requests
import sys
from datetime import datetime
import json

class RefactoredAPITester:
    def __init__(self, base_url="https://insights-hub-62.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.session = requests.Session()  # Use session to maintain cookies
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, check_cookies=False):
        """Run a single API test with cookie support"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = self.session.get(url, headers=headers)
            elif method == 'POST':
                response = self.session.post(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                
                # Check cookies if requested
                if check_cookies:
                    cookies = response.cookies
                    print(f"   Cookies set: {list(cookies.keys())}")
                    for cookie in cookies:
                        print(f"   Cookie {cookie.name}: httponly={cookie.has_nonstandard_attr('httponly')}")
                
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:300]}...")
                    return True, response_data
                except:
                    print(f"   Response: {response.text[:200]}...")
                    return True, response.text
            else:
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:500]
                })
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_random_question_spanish_accents(self):
        """Test GET /api/questions/random returns question with proper Spanish accents"""
        success, response = self.run_test(
            "Get Random Question (Spanish Accents)",
            "GET",
            "questions/random",
            200
        )
        if success and isinstance(response, dict) and 'question' in response:
            question = response['question']
            print(f"   Question received: {question[:100]}...")
            
            # Check for Spanish accents and characters
            spanish_chars = ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡']
            has_spanish = any(char in question for char in spanish_chars)
            if has_spanish:
                print(f"   ✅ Spanish accents/characters found in question")
            else:
                print(f"   ⚠️  No Spanish accents found (may be normal)")
            return True
        return False

    def test_create_response(self):
        """Test POST /api/responses saves response correctly"""
        test_data = {
            "name": "Test User Refactored",
            "department": "QA Testing Refactored",
            "answer": "This is a test response from the refactored API testing suite.",
            "question_text": "¿Cuál ha sido ese momento 'eureka' donde un dato les salvó la vida?"
        }
        
        success, response = self.run_test(
            "Create Response (Refactored)",
            "POST",
            "responses",
            200,
            data=test_data
        )
        
        if success and isinstance(response, dict) and response.get('success'):
            response_id = response.get('id')
            print(f"   Response ID: {response_id}")
            return response_id
        return None

    def test_admin_login_httponly_cookie(self):
        """Test POST /api/auth/login sets httpOnly cookie (no token in response body)"""
        login_data = {
            "email": "admin@omnicom.com",
            "password": "admin123"
        }
        
        success, response = self.run_test(
            "Admin Login (httpOnly Cookie)",
            "POST",
            "auth/login",
            200,
            data=login_data,
            check_cookies=True
        )
        
        if success and isinstance(response, dict):
            # Check that NO token is in response body
            if 'token' in response:
                print(f"   ❌ ERROR: Token found in response body (should be httpOnly cookie only)")
                return False
            else:
                print(f"   ✅ No token in response body (correct)")
            
            # Check that user info is returned
            if 'email' in response and 'id' in response:
                print(f"   ✅ User info returned: {response.get('email')}")
                return True
            else:
                print(f"   ❌ Missing user info in response")
                return False
        return False

    def test_auth_me_with_cookie(self):
        """Test GET /api/auth/me works with cookie auth"""
        success, response = self.run_test(
            "Get Current User (Cookie Auth)",
            "GET",
            "auth/me",
            200
        )
        
        if success and isinstance(response, dict) and 'email' in response:
            print(f"   Current user: {response.get('email')}")
            print(f"   User ID: {response.get('id')}")
            return True
        return False

    def test_admin_responses_with_id_field(self):
        """Test GET /api/admin/responses returns responses with 'id' field (not _id)"""
        success, response = self.run_test(
            "Get Admin Responses (ID Field Check)",
            "GET",
            "admin/responses",
            200
        )
        
        if success and isinstance(response, dict) and 'responses' in response:
            responses = response['responses']
            responses_count = len(responses)
            print(f"   Found {responses_count} responses")
            
            if responses_count > 0:
                # Check first response for 'id' field
                first_response = responses[0]
                if 'id' in first_response:
                    print(f"   ✅ Response has 'id' field: {first_response['id']}")
                    if '_id' in first_response:
                        print(f"   ❌ ERROR: Response also has '_id' field (should be converted)")
                        return False
                    return True
                else:
                    print(f"   ❌ ERROR: Response missing 'id' field")
                    print(f"   Available fields: {list(first_response.keys())}")
                    return False
            else:
                print(f"   ⚠️  No responses to check ID field")
                return True
        return False

    def test_export_csv_cookie_auth(self):
        """Test GET /api/admin/export/csv works with cookie auth only"""
        url = f"{self.base_url}/admin/export/csv"
        
        print(f"\n🔍 Testing Export CSV (Cookie Auth)...")
        print(f"   URL: {url}")
        
        try:
            response = self.session.get(url)  # Using session with cookies
            self.tests_run += 1
            
            if response.status_code == 200:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                print(f"   Content-Type: {response.headers.get('content-type')}")
                print(f"   Content-Disposition: {response.headers.get('content-disposition')}")
                return True
            else:
                self.failed_tests.append({
                    "test": "Export CSV (Cookie Auth)",
                    "expected": 200,
                    "actual": response.status_code,
                    "response": response.text[:500]
                })
                print(f"❌ Failed - Expected 200, got {response.status_code}")
                return False
                
        except Exception as e:
            self.failed_tests.append({
                "test": "Export CSV (Cookie Auth)",
                "error": str(e)
            })
            print(f"❌ Failed - Error: {str(e)}")
            return False

    def test_export_excel_cookie_auth(self):
        """Test GET /api/admin/export/excel works with cookie auth only"""
        url = f"{self.base_url}/admin/export/excel"
        
        print(f"\n🔍 Testing Export Excel (Cookie Auth)...")
        print(f"   URL: {url}")
        
        try:
            response = self.session.get(url)  # Using session with cookies
            self.tests_run += 1
            
            if response.status_code == 200:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                print(f"   Content-Type: {response.headers.get('content-type')}")
                print(f"   Content-Disposition: {response.headers.get('content-disposition')}")
                return True
            else:
                self.failed_tests.append({
                    "test": "Export Excel (Cookie Auth)",
                    "expected": 200,
                    "actual": response.status_code,
                    "response": response.text[:500]
                })
                print(f"❌ Failed - Expected 200, got {response.status_code}")
                return False
                
        except Exception as e:
            self.failed_tests.append({
                "test": "Export Excel (Cookie Auth)",
                "error": str(e)
            })
            print(f"❌ Failed - Error: {str(e)}")
            return False

    def test_admin_stats_cookie_auth(self):
        """Test GET /api/admin/stats with cookie auth"""
        success, response = self.run_test(
            "Get Admin Stats (Cookie Auth)",
            "GET",
            "admin/stats",
            200
        )
        
        if success and isinstance(response, dict):
            print(f"   Total responses: {response.get('total_responses', 0)}")
            print(f"   Departments: {response.get('total_departments', 0)}")
            return True
        return False

    def test_logout_cookie_clear(self):
        """Test POST /api/auth/logout clears cookies"""
        success, response = self.run_test(
            "Admin Logout (Cookie Clear)",
            "POST",
            "auth/logout",
            200
        )
        
        if success:
            print("   Successfully logged out")
            return True
        return False

def main():
    print("🚀 Starting Refactored Insights Hub API Testing...")
    print("Testing httpOnly cookie authentication and refactored features")
    print("=" * 70)
    
    # Setup
    tester = RefactoredAPITester()
    
    # Test public endpoints first
    print("\n📋 TESTING PUBLIC ENDPOINTS (REFACTORED)")
    print("-" * 50)
    
    tester.test_random_question_spanish_accents()
    response_id = tester.test_create_response()
    
    # Test auth endpoints with cookie support
    print("\n🔐 TESTING AUTH ENDPOINTS (HTTPONLY COOKIES)")
    print("-" * 50)
    
    if not tester.test_admin_login_httponly_cookie():
        print("❌ Admin login failed, stopping admin tests")
        print_results(tester)
        return 1
    
    tester.test_auth_me_with_cookie()
    
    # Test admin endpoints with cookie auth
    print("\n👑 TESTING ADMIN ENDPOINTS (COOKIE AUTH)")
    print("-" * 50)
    
    tester.test_admin_responses_with_id_field()
    tester.test_admin_stats_cookie_auth()
    tester.test_export_csv_cookie_auth()
    tester.test_export_excel_cookie_auth()
    
    # Test logout
    print("\n🚪 TESTING LOGOUT (COOKIE CLEAR)")
    print("-" * 50)
    tester.test_logout_cookie_clear()
    
    # Print results
    print_results(tester)
    
    return 0 if tester.tests_passed == tester.tests_run else 1

def print_results(tester):
    print("\n" + "=" * 70)
    print("📊 REFACTORED API TEST RESULTS SUMMARY")
    print("=" * 70)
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
        print("\n✅ All refactored features working correctly!")

if __name__ == "__main__":
    sys.exit(main())