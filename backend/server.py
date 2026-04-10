from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
import uuid

load_dotenv()

app = FastAPI(title="McBear Moto API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock product data
PRODUCTS = [
    {
        "id": "1",
        "name": "Predator Gold Helmet",
        "slug": "predator-gold-helmet",
        "category": "rider-gear",
        "price": 899,
        "originalPrice": 1199,
        "currency": "AED",
        "rating": 4.9,
        "reviewCount": 127,
        "images": [
            "https://customer-assets.emergentagent.com/job_78a02953-d3a8-4c49-8d91-f89804375b17/artifacts/ret7r5z7_Helmet.jpg"
        ],
        "description": "Premium DOT certified full-face helmet with advanced ventilation system. Engineered for UAE heat conditions with moisture-wicking liner.",
        "shortDescription": "DOT certified premium helmet with advanced ventilation",
        "benefits": [
            "DOT & ECE certified safety",
            "Advanced ventilation for UAE heat",
            "Moisture-wicking liner",
            "Anti-fog visor included",
            "Weighs only 1.4kg"
        ],
        "specs": {
            "Material": "Carbon Fiber Composite",
            "Weight": "1.4 kg",
            "Certification": "DOT & ECE 22.06",
            "Visor": "Anti-fog, UV protection"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": True,
        "bestSeller": True
    },
    {
        "id": "2",
        "name": "Tactical Saddle Bag Pro",
        "slug": "tactical-saddle-bag-pro",
        "category": "accessories",
        "price": 449,
        "originalPrice": 549,
        "currency": "AED",
        "rating": 4.8,
        "reviewCount": 89,
        "images": [
            "https://customer-assets.emergentagent.com/job_78a02953-d3a8-4c49-8d91-f89804375b17/artifacts/b1si11nh_Saddle%20Bag.jpg"
        ],
        "description": "Expandable waterproof saddle bag with quick-release mounting system. 40L capacity perfect for long UAE desert rides.",
        "shortDescription": "Waterproof expandable saddle bag with quick-release",
        "benefits": [
            "100% waterproof construction",
            "Quick-release mounting",
            "40L expandable capacity",
            "Reflective strips for night visibility",
            "Universal fit for most bikes"
        ],
        "specs": {
            "Material": "1680D Ballistic Nylon",
            "Capacity": "40L expandable",
            "Waterproof": "IPX6 rated",
            "Mount": "Universal quick-release"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": True,
        "bestSeller": True
    },
    {
        "id": "3",
        "name": "Impact Shield Body Armor",
        "slug": "impact-shield-body-armor",
        "category": "rider-gear",
        "price": 749,
        "originalPrice": 899,
        "currency": "AED",
        "rating": 4.9,
        "reviewCount": 156,
        "images": [
            "https://customer-assets.emergentagent.com/job_78a02953-d3a8-4c49-8d91-f89804375b17/artifacts/gy3em4sj_Riding%20Vest.jpg"
        ],
        "description": "CE Level 2 certified full upper body protection with breathable mesh construction. Designed for extreme riding conditions.",
        "shortDescription": "CE Level 2 full upper body protection",
        "benefits": [
            "CE Level 2 certified",
            "Full upper body coverage",
            "Breathable mesh construction",
            "Adjustable fit system",
            "Removable spine protector"
        ],
        "specs": {
            "Certification": "CE Level 2",
            "Protection": "Back, Chest, Shoulders, Elbows",
            "Material": "3D mesh + armor plates",
            "Fit": "Adjustable straps"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": True,
        "bestSeller": False
    },
    {
        "id": "4",
        "name": "Scoyco Knee Guards X2",
        "slug": "scoyco-knee-guards-x2",
        "category": "rider-gear",
        "price": 299,
        "originalPrice": 399,
        "currency": "AED",
        "rating": 4.7,
        "reviewCount": 203,
        "images": [
            "https://customer-assets.emergentagent.com/job_78a02953-d3a8-4c49-8d91-f89804375b17/artifacts/uqbn14cv_Knee%20pad.jpg"
        ],
        "description": "Professional-grade knee and shin protection with articulated design for maximum mobility. Essential gear for every serious rider.",
        "shortDescription": "Professional articulated knee and shin guards",
        "benefits": [
            "Articulated design for mobility",
            "Impact-absorbing PP shell",
            "Comfortable EVA foam padding",
            "Adjustable straps for secure fit",
            "Ventilated for breathability"
        ],
        "specs": {
            "Material": "PP shell + EVA foam",
            "Coverage": "Knee + Shin",
            "Adjustment": "3-point strap system",
            "Ventilation": "Perforated design"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": False,
        "bestSeller": True
    },
    {
        "id": "5",
        "name": "Anti-Vibration Phone Mount",
        "slug": "anti-vibration-phone-mount",
        "category": "accessories",
        "price": 149,
        "originalPrice": 199,
        "currency": "AED",
        "rating": 4.6,
        "reviewCount": 312,
        "images": [
            "https://images.unsplash.com/photo-1770923898118-b4f25f7e18eb?w=600"
        ],
        "description": "Premium anti-vibration phone mount that protects your phone camera from motorcycle vibrations. Universal fit for all smartphones.",
        "shortDescription": "Camera-safe anti-vibration phone mount",
        "benefits": [
            "Protects phone camera from vibration",
            "360° rotation adjustment",
            "One-hand operation",
            "Fits phones 4.7\" to 6.8\"",
            "Aluminum + silicone construction"
        ],
        "specs": {
            "Material": "Aviation aluminum + silicone",
            "Compatibility": "4.7\" to 6.8\" phones",
            "Mount": "Handlebar clamp (22-32mm)",
            "Rotation": "360° adjustable"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": False,
        "bestSeller": True
    },
    {
        "id": "6",
        "name": "LED Auxiliary Lights Kit",
        "slug": "led-auxiliary-lights-kit",
        "category": "performance-parts",
        "price": 349,
        "originalPrice": 449,
        "currency": "AED",
        "rating": 4.8,
        "reviewCount": 87,
        "images": [
            "https://images.unsplash.com/photo-1741417634505-08a1615455aa?w=600"
        ],
        "description": "Ultra-bright 6000K LED auxiliary lights with switchable beam patterns. Perfect for desert night rides.",
        "shortDescription": "6000K LED auxiliary lights with switchable beams",
        "benefits": [
            "6000K daylight white",
            "Switchable spot/flood pattern",
            "IP67 waterproof rated",
            "Easy plug-and-play install",
            "50,000 hour lifespan"
        ],
        "specs": {
            "Output": "4000 lumens per light",
            "Color": "6000K daylight",
            "Waterproof": "IP67",
            "Power": "40W per light"
        },
        "inStock": True,
        "deliveryDays": "3-5",
        "featured": True,
        "bestSeller": False
    }
]

REVIEWS = [
    {
        "id": "1",
        "productId": "1",
        "author": "Ahmed K.",
        "rating": 5,
        "title": "Best helmet I've owned",
        "content": "Bought this for my weekend desert rides. The ventilation is incredible even in 45°C Dubai heat. Worth every dirham!",
        "date": "2024-01-15",
        "verified": True
    },
    {
        "id": "2",
        "productId": "1",
        "author": "Mohammad R.",
        "rating": 5,
        "title": "Premium quality, fast delivery",
        "content": "Arrived in 3 days. The gold finish looks even better in person. Highly recommend McBear Moto!",
        "date": "2024-01-10",
        "verified": True
    },
    {
        "id": "3",
        "productId": "2",
        "author": "Khalid A.",
        "rating": 5,
        "title": "Perfect for touring",
        "content": "Used it on my Muscat to Dubai ride. Completely waterproof and easy to mount/unmount.",
        "date": "2024-01-08",
        "verified": True
    },
    {
        "id": "4",
        "productId": "3",
        "author": "Faisal M.",
        "rating": 5,
        "title": "Saved me in a crash",
        "content": "Had a lowside last month. This armor took the impact perfectly. Bruised but no broken bones. Get this!",
        "date": "2023-12-20",
        "verified": True
    },
    {
        "id": "5",
        "productId": "4",
        "author": "Omar H.",
        "rating": 4,
        "title": "Great protection, solid fit",
        "content": "Very comfortable for long rides. Only wish they came in more colors.",
        "date": "2024-01-12",
        "verified": True
    }
]

# In-memory cart storage (in production, use session/database)
CARTS = {}

class CartItem(BaseModel):
    productId: str
    quantity: int

class CartUpdate(BaseModel):
    items: List[CartItem]

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "McBear Moto API"}

@app.get("/api/products")
def get_products(category: Optional[str] = None, featured: Optional[bool] = None, bestSeller: Optional[bool] = None):
    result = PRODUCTS
    if category:
        result = [p for p in result if p["category"] == category]
    if featured is not None:
        result = [p for p in result if p["featured"] == featured]
    if bestSeller is not None:
        result = [p for p in result if p["bestSeller"] == bestSeller]
    return {"products": result}

@app.get("/api/products/{slug}")
def get_product(slug: str):
    product = next((p for p in PRODUCTS if p["slug"] == slug), None)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"product": product}

@app.get("/api/products/{product_id}/reviews")
def get_product_reviews(product_id: str):
    product_reviews = [r for r in REVIEWS if r["productId"] == product_id]
    return {"reviews": product_reviews}

@app.get("/api/cart/{cart_id}")
def get_cart(cart_id: str):
    cart = CARTS.get(cart_id, {"items": [], "total": 0})
    return {"cart": cart}

@app.post("/api/cart")
def create_cart():
    cart_id = str(uuid.uuid4())
    CARTS[cart_id] = {"items": [], "total": 0, "itemCount": 0}
    return {"cartId": cart_id, "cart": CARTS[cart_id]}

@app.post("/api/cart/{cart_id}/add")
def add_to_cart(cart_id: str, item: CartItem):
    if cart_id not in CARTS:
        CARTS[cart_id] = {"items": [], "total": 0, "itemCount": 0}
    
    cart = CARTS[cart_id]
    product = next((p for p in PRODUCTS if p["id"] == item.productId), None)
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    existing = next((i for i in cart["items"] if i["productId"] == item.productId), None)
    if existing:
        existing["quantity"] += item.quantity
    else:
        cart["items"].append({
            "productId": item.productId,
            "quantity": item.quantity,
            "product": product
        })
    
    cart["total"] = sum(i["product"]["price"] * i["quantity"] for i in cart["items"])
    cart["itemCount"] = sum(i["quantity"] for i in cart["items"])
    
    return {"cart": cart}

@app.put("/api/cart/{cart_id}/update")
def update_cart_item(cart_id: str, item: CartItem):
    if cart_id not in CARTS:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    cart = CARTS[cart_id]
    existing = next((i for i in cart["items"] if i["productId"] == item.productId), None)
    
    if not existing:
        raise HTTPException(status_code=404, detail="Item not in cart")
    
    if item.quantity <= 0:
        cart["items"] = [i for i in cart["items"] if i["productId"] != item.productId]
    else:
        existing["quantity"] = item.quantity
    
    cart["total"] = sum(i["product"]["price"] * i["quantity"] for i in cart["items"])
    cart["itemCount"] = sum(i["quantity"] for i in cart["items"])
    
    return {"cart": cart}

@app.delete("/api/cart/{cart_id}/item/{product_id}")
def remove_from_cart(cart_id: str, product_id: str):
    if cart_id not in CARTS:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    cart = CARTS[cart_id]
    cart["items"] = [i for i in cart["items"] if i["productId"] != product_id]
    cart["total"] = sum(i["product"]["price"] * i["quantity"] for i in cart["items"])
    cart["itemCount"] = sum(i["quantity"] for i in cart["items"])
    
    return {"cart": cart}

@app.get("/api/categories")
def get_categories():
    return {
        "categories": [
            {"id": "rider-gear", "name": "Rider Gear", "description": "Helmets, jackets, and protection"},
            {"id": "accessories", "name": "Accessories", "description": "Bags, mounts, and essentials"},
            {"id": "performance-parts", "name": "Performance Parts", "description": "Lights, exhausts, and upgrades"},
            {"id": "new-arrivals", "name": "New Arrivals", "description": "Latest additions to our collection"}
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
