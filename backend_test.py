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

    def test_category_product_counts(self):
        """Test specific category product counts as per requirements"""
        print("\n📊 Testing Category Product Counts...")
        
        # Test rider-gear category (should have 7 products)
        success1, response1 = self.run_test("Rider Gear Category", "GET", "api/products?category=rider-gear", 200)
        rider_gear_count = len(response1.get('products', [])) if success1 else 0
        print(f"   Rider Gear products: {rider_gear_count} (expected: 7)")
        
        # Test accessories category (should have 5 products)
        success2, response2 = self.run_test("Accessories Category", "GET", "api/products?category=accessories", 200)
        accessories_count = len(response2.get('products', [])) if success2 else 0
        print(f"   Accessories products: {accessories_count} (expected: 5)")
        
        # Test performance-parts category (should have 4 products)
        success3, response3 = self.run_test("Performance Parts Category", "GET", "api/products?category=performance-parts", 200)
        performance_count = len(response3.get('products', [])) if success3 else 0
        print(f"   Performance Parts products: {performance_count} (expected: 4)")
        
        # Test new-arrivals (should have 6 products with newArrival=true)
        success4, all_products_response = self.run_test("All Products for New Arrivals", "GET", "api/products", 200)
        new_arrivals_count = 0
        if success4:
            all_products = all_products_response.get('products', [])
            new_arrivals_count = len([p for p in all_products if p.get('newArrival', False)])
        print(f"   New Arrivals products: {new_arrivals_count} (expected: 6)")
        
        # Verify counts match requirements
        counts_correct = (
            rider_gear_count == 7 and
            accessories_count == 5 and
            performance_count == 4 and
            new_arrivals_count == 6
        )
        
        if counts_correct:
            print("✅ All category counts match requirements")
        else:
            print("❌ Category counts don't match requirements")
            
        return success1 and success2 and success3 and success4 and counts_correct

    def test_bundles_api(self):
        """Test bundles API endpoint"""
        print("\n🎁 Testing Bundles API...")
        
        success, response = self.run_test("Get Bundles", "GET", "api/bundles", 200)
        if success and 'bundles' in response:
            bundles = response['bundles']
            print(f"   Found {len(bundles)} bundles (expected: 3)")
            
            # Verify bundle structure
            for i, bundle in enumerate(bundles):
                print(f"   Bundle {i+1}: {bundle.get('name', 'Unknown')}")
                print(f"     Products: {len(bundle.get('products', []))}")
                print(f"     Savings: {bundle.get('savings', 0)} AED ({bundle.get('discountPercent', 0)}%)")
                
            bundles_correct = len(bundles) == 3
            if bundles_correct:
                print("✅ Bundles API returns correct number of bundles")
            else:
                print("❌ Bundles API doesn't return expected 3 bundles")
                
            return success and bundles_correct
        return False

    def test_add_bundle_to_cart(self, bundle_id="bundle-1"):
        """Test add bundle to cart"""
        if not self.cart_id:
            print("❌ No cart ID available for testing")
            return False, {}
        
        success, response = self.run_test(f"Add Bundle to Cart ({bundle_id})", "POST", f"api/cart/{self.cart_id}/add-bundle/{bundle_id}", 200)
        if success and 'cart' in response:
            cart = response['cart']
            bundle_info = response.get('bundle', {})
            print(f"   Bundle added: {bundle_info.get('name', 'Unknown')}")
            print(f"   Cart total: {cart.get('total', 0)} AED")
            print(f"   Bundle discount: {cart.get('bundleDiscount', 0)} AED")
            return True, cart
        return False, {}

def main():
    print("🚀 Starting McBear Moto API Tests")
    print("=" * 50)
    
    tester = McBearMotoAPITester()
    
    # Run all tests
    print("\n📋 Running Backend API Tests...")
    
    # Basic endpoints
    tester.test_health_check()
    success, products = tester.test_get_products()
    
    # Verify total product count (should be 16)
    if products:
        print(f"\n📊 Total products found: {len(products)} (expected: 16)")
        if len(products) == 16:
            print("✅ Total product count matches requirement")
        else:
            print("❌ Total product count doesn't match requirement")
    
    if products:
        # Test with first product
        first_product = products[0]
        tester.test_get_product_by_slug(first_product.get('slug', 'predator-gold-helmet'))
        tester.test_get_product_reviews(first_product.get('id', '1'))
    
    tester.test_get_categories()
    tester.test_filtered_products()
    
    # Test new requirements
    tester.test_category_product_counts()
    tester.test_bundles_api()
    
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
        
        # Test bundle functionality
        tester.test_add_bundle_to_cart("bundle-1")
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