import requests
import sys
import json
from datetime import datetime

class McBearMotoAPITester:
    def __init__(self, base_url="http://localhost:8001"):
        self.base_url = base_url
        self.cart_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:200] if response.text else "No response"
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

    def test_health_check(self):
        """Test health endpoint"""
        return self.run_test("Health Check", "GET", "api/health", 200)

    def test_get_products(self):
        """Test get all products"""
        success, response = self.run_test("Get All Products", "GET", "api/products", 200)
        if success and 'products' in response:
            products = response['products']
            print(f"   Found {len(products)} products")
            return True, products
        return False, []

    def test_get_product_by_slug(self, slug="predator-gold-helmet"):
        """Test get single product by slug"""
        success, response = self.run_test(f"Get Product by Slug ({slug})", "GET", f"api/products/{slug}", 200)
        if success and 'product' in response:
            product = response['product']
            print(f"   Product: {product.get('name', 'Unknown')}")
            return True, product
        return False, {}

    def test_get_product_reviews(self, product_id="1"):
        """Test get product reviews"""
        success, response = self.run_test(f"Get Product Reviews ({product_id})", "GET", f"api/products/{product_id}/reviews", 200)
        if success and 'reviews' in response:
            reviews = response['reviews']
            print(f"   Found {len(reviews)} reviews")
            return True, reviews
        return False, []

    def test_create_cart(self):
        """Test create new cart"""
        success, response = self.run_test("Create Cart", "POST", "api/cart", 200)
        if success and 'cartId' in response:
            self.cart_id = response['cartId']
            print(f"   Cart ID: {self.cart_id}")
            return True, response
        return False, {}

    def test_get_cart(self):
        """Test get cart by ID"""
        if not self.cart_id:
            print("❌ No cart ID available for testing")
            return False, {}
        
        success, response = self.run_test(f"Get Cart ({self.cart_id})", "GET", f"api/cart/{self.cart_id}", 200)
        if success and 'cart' in response:
            cart = response['cart']
            print(f"   Cart items: {len(cart.get('items', []))}, Total: {cart.get('total', 0)} AED")
            return True, cart
        return False, {}

    def test_add_to_cart(self, product_id="1", quantity=2):
        """Test add item to cart"""
        if not self.cart_id:
            print("❌ No cart ID available for testing")
            return False, {}
        
        data = {"productId": product_id, "quantity": quantity}
        success, response = self.run_test(f"Add to Cart (Product {product_id})", "POST", f"api/cart/{self.cart_id}/add", 200, data)
        if success and 'cart' in response:
            cart = response['cart']
            print(f"   Updated cart - Items: {len(cart.get('items', []))}, Total: {cart.get('total', 0)} AED")
            return True, cart
        return False, {}

    def test_update_cart_item(self, product_id="1", quantity=3):
        """Test update cart item quantity"""
        if not self.cart_id:
            print("❌ No cart ID available for testing")
            return False, {}
        
        data = {"productId": product_id, "quantity": quantity}
        success, response = self.run_test(f"Update Cart Item (Product {product_id})", "PUT", f"api/cart/{self.cart_id}/update", 200, data)
        if success and 'cart' in response:
            cart = response['cart']
            print(f"   Updated cart - Items: {len(cart.get('items', []))}, Total: {cart.get('total', 0)} AED")
            return True, cart
        return False, {}

    def test_remove_from_cart(self, product_id="1"):
        """Test remove item from cart"""
        if not self.cart_id:
            print("❌ No cart ID available for testing")
            return False, {}
        
        success, response = self.run_test(f"Remove from Cart (Product {product_id})", "DELETE", f"api/cart/{self.cart_id}/item/{product_id}", 200)
        if success and 'cart' in response:
            cart = response['cart']
            print(f"   Updated cart - Items: {len(cart.get('items', []))}, Total: {cart.get('total', 0)} AED")
            return True, cart
        return False, {}

    def test_get_categories(self):
        """Test get categories"""
        success, response = self.run_test("Get Categories", "GET", "api/categories", 200)
        if success and 'categories' in response:
            categories = response['categories']
            print(f"   Found {len(categories)} categories")
            return True, categories
        return False, []

    def test_filtered_products(self):
        """Test product filtering"""
        # Test category filter
        success1, _ = self.run_test("Filter by Category", "GET", "api/products?category=rider-gear", 200)
        
        # Test featured filter
        success2, _ = self.run_test("Filter by Featured", "GET", "api/products?featured=true", 200)
        
        # Test best seller filter
        success3, _ = self.run_test("Filter by Best Seller", "GET", "api/products?bestSeller=true", 200)
        
        return success1 and success2 and success3

def main():
    print("🚀 Starting McBear Moto API Tests")
    print("=" * 50)
    
    tester = McBearMotoAPITester()
    
    # Run all tests
    print("\n📋 Running Backend API Tests...")
    
    # Basic endpoints
    tester.test_health_check()
    success, products = tester.test_get_products()
    
    if products:
        # Test with first product
        first_product = products[0]
        tester.test_get_product_by_slug(first_product.get('slug', 'predator-gold-helmet'))
        tester.test_get_product_reviews(first_product.get('id', '1'))
    
    tester.test_get_categories()
    tester.test_filtered_products()
    
    # Cart functionality tests
    print("\n🛒 Testing Cart Functionality...")
    tester.test_create_cart()
    tester.test_get_cart()
    
    if products:
        first_product_id = products[0].get('id', '1')
        tester.test_add_to_cart(first_product_id, 2)
        tester.test_get_cart()
        tester.test_update_cart_item(first_product_id, 3)
        tester.test_get_cart()
        
        # Add another product
        if len(products) > 1:
            second_product_id = products[1].get('id', '2')
            tester.test_add_to_cart(second_product_id, 1)
            tester.test_get_cart()
        
        # Remove first product
        tester.test_remove_from_cart(first_product_id)
        tester.test_get_cart()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.failed_tests:
        print("\n❌ Failed Tests:")
        for failure in tester.failed_tests:
            print(f"   - {failure.get('test', 'Unknown')}: {failure}")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"📈 Success Rate: {success_rate:.1f}%")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())