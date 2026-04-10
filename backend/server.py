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
    },
    {
        "id": "7",
        "name": "Premium Leather Riding Gloves",
        "slug": "premium-leather-riding-gloves",
        "category": "rider-gear",
        "price": 249,
        "originalPrice": 299,
        "currency": "AED",
        "rating": 4.7,
        "reviewCount": 184,
        "images": [
            "https://images.unsplash.com/photo-1585153520999-d4f056ce8635?w=600"
        ],
        "description": "Premium goatskin leather gloves with carbon fiber knuckle protection. Touchscreen compatible fingertips.",
        "shortDescription": "Goatskin leather gloves with carbon knuckle guards",
        "benefits": [
            "Genuine goatskin leather",
            "Carbon fiber knuckle protection",
            "Touchscreen compatible",
            "Reinforced palm grip",
            "Breathable mesh panels"
        ],
        "specs": {
            "Material": "Goatskin leather + carbon fiber",
            "Protection": "CE Level 1 knuckles",
            "Features": "Touchscreen compatible",
            "Closure": "Velcro wrist strap"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": False,
        "bestSeller": True
    },
    {
        "id": "8",
        "name": "Stealth Black Riding Jacket",
        "slug": "stealth-black-riding-jacket",
        "category": "rider-gear",
        "price": 699,
        "originalPrice": 849,
        "currency": "AED",
        "rating": 4.9,
        "reviewCount": 92,
        "images": [
            "https://images.unsplash.com/photo-1610643981357-8b6a16ae2521?w=600"
        ],
        "description": "Premium textile riding jacket with CE Level 2 armor at shoulders and elbows. Waterproof and breathable membrane.",
        "shortDescription": "CE Level 2 armored textile riding jacket",
        "benefits": [
            "CE Level 2 shoulder & elbow armor",
            "Waterproof breathable membrane",
            "Removable thermal liner",
            "Reflective panels for visibility",
            "Multiple ventilation zippers"
        ],
        "specs": {
            "Material": "600D Cordura textile",
            "Protection": "CE Level 2 armor",
            "Waterproof": "10,000mm rating",
            "Liner": "Removable thermal"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": True,
        "bestSeller": False,
        "newArrival": True
    },
    {
        "id": "9",
        "name": "Tactical Riding Boots",
        "slug": "tactical-riding-boots",
        "category": "rider-gear",
        "price": 549,
        "originalPrice": 649,
        "currency": "AED",
        "rating": 4.8,
        "reviewCount": 76,
        "images": [
            "https://images.unsplash.com/photo-1637806379023-638d21901ecf?w=600"
        ],
        "description": "Ankle-protecting riding boots with oil-resistant sole and reinforced toe box. Comfortable for all-day riding.",
        "shortDescription": "Ankle-protecting boots with reinforced protection",
        "benefits": [
            "Reinforced ankle protection",
            "Oil-resistant rubber sole",
            "Steel toe cap",
            "Waterproof leather upper",
            "Anti-slip heel grip"
        ],
        "specs": {
            "Material": "Full grain leather",
            "Protection": "Steel toe + ankle guards",
            "Sole": "Oil-resistant rubber",
            "Waterproof": "Yes"
        },
        "inStock": True,
        "deliveryDays": "3-5",
        "featured": False,
        "bestSeller": False,
        "newArrival": True
    },
    {
        "id": "10",
        "name": "Akrapovic Slip-On Exhaust",
        "slug": "akrapovic-slip-on-exhaust",
        "category": "performance-parts",
        "price": 1899,
        "originalPrice": 2199,
        "currency": "AED",
        "rating": 5.0,
        "reviewCount": 43,
        "images": [
            "https://images.unsplash.com/photo-1771252297207-eca148228341?w=600"
        ],
        "description": "Titanium slip-on exhaust system with carbon fiber end cap. Increases power by up to 5HP while reducing weight.",
        "shortDescription": "Titanium slip-on exhaust with +5HP gain",
        "benefits": [
            "+5HP power increase",
            "3kg weight reduction",
            "Deep aggressive sound",
            "Titanium construction",
            "Easy bolt-on installation"
        ],
        "specs": {
            "Material": "Titanium + carbon fiber",
            "Weight Saving": "3kg vs stock",
            "Power Gain": "+5HP",
            "Sound": "Race-inspired deep tone"
        },
        "inStock": True,
        "deliveryDays": "5-7",
        "featured": True,
        "bestSeller": False
    },
    {
        "id": "11",
        "name": "Tank Grip Pads",
        "slug": "tank-grip-pads",
        "category": "accessories",
        "price": 129,
        "originalPrice": 159,
        "currency": "AED",
        "rating": 4.6,
        "reviewCount": 245,
        "images": [
            "https://images.unsplash.com/photo-1770130709247-53e106d03567?w=600"
        ],
        "description": "Non-slip tank grip pads for better control during spirited riding. Easy peel-and-stick installation.",
        "shortDescription": "Non-slip tank grips for better control",
        "benefits": [
            "Superior grip in all conditions",
            "Easy peel-and-stick install",
            "Leaves no residue on removal",
            "UV and heat resistant",
            "Universal fit templates"
        ],
        "specs": {
            "Material": "High-grip rubber compound",
            "Adhesive": "3M industrial grade",
            "Thickness": "2mm",
            "Coverage": "Full tank sides"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": False,
        "bestSeller": True
    },
    {
        "id": "12",
        "name": "Carbon Fiber Fender Extender",
        "slug": "carbon-fiber-fender-extender",
        "category": "performance-parts",
        "price": 189,
        "originalPrice": 229,
        "currency": "AED",
        "rating": 4.5,
        "reviewCount": 67,
        "images": [
            "https://images.unsplash.com/photo-1769537754889-8d731b83547f?w=600"
        ],
        "description": "Genuine carbon fiber front fender extender. Protects radiator and engine from road debris.",
        "shortDescription": "Carbon fiber fender extender for protection",
        "benefits": [
            "100% real carbon fiber",
            "Protects radiator from debris",
            "Reduces stone chips",
            "Lightweight construction",
            "Easy bolt-on fitment"
        ],
        "specs": {
            "Material": "3K carbon fiber weave",
            "Weight": "85 grams",
            "Finish": "Gloss clear coat",
            "Fitment": "Universal with hardware"
        },
        "inStock": True,
        "deliveryDays": "3-5",
        "featured": False,
        "bestSeller": False
    },
    {
        "id": "13",
        "name": "Bluetooth Helmet Intercom",
        "slug": "bluetooth-helmet-intercom",
        "category": "accessories",
        "price": 399,
        "originalPrice": 499,
        "currency": "AED",
        "rating": 4.7,
        "reviewCount": 156,
        "images": [
            "https://images.unsplash.com/photo-1760273054941-84f7077ce6b9?w=600"
        ],
        "description": "Bluetooth 5.0 helmet communication system with 2km range. Crystal clear audio for music and calls.",
        "shortDescription": "Bluetooth 5.0 intercom with 2km range",
        "benefits": [
            "2km rider-to-rider range",
            "Bluetooth 5.0 connectivity",
            "20 hour battery life",
            "Noise-canceling microphone",
            "FM radio built-in"
        ],
        "specs": {
            "Bluetooth": "5.0",
            "Range": "2km line of sight",
            "Battery": "20 hours talk time",
            "Waterproof": "IP67"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": True,
        "bestSeller": True,
        "newArrival": True
    },
    {
        "id": "14",
        "name": "Racing Levers Set",
        "slug": "racing-levers-set",
        "category": "performance-parts",
        "price": 279,
        "originalPrice": 349,
        "currency": "AED",
        "rating": 4.8,
        "reviewCount": 98,
        "images": [
            "https://images.unsplash.com/photo-1769537754973-e20b4295a598?w=600"
        ],
        "description": "CNC machined aluminum brake and clutch levers with 6-position adjustability. Foldable design prevents breakage.",
        "shortDescription": "CNC aluminum adjustable racing levers",
        "benefits": [
            "6-position adjustability",
            "Foldable crash protection",
            "CNC machined aluminum",
            "Precision ball bearings",
            "Multiple color options"
        ],
        "specs": {
            "Material": "6061 T6 aluminum",
            "Adjustment": "6 positions",
            "Feature": "Foldable design",
            "Finish": "Anodized"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": False,
        "bestSeller": False,
        "newArrival": True
    },
    {
        "id": "15",
        "name": "Waterproof Tank Bag",
        "slug": "waterproof-tank-bag",
        "category": "accessories",
        "price": 329,
        "originalPrice": 399,
        "currency": "AED",
        "rating": 4.6,
        "reviewCount": 134,
        "images": [
            "https://images.unsplash.com/photo-1761162840933-7b4e909485d9?w=600"
        ],
        "description": "Magnetic mount tank bag with clear phone pocket. 15L capacity expandable to 20L.",
        "shortDescription": "Magnetic tank bag with phone pocket",
        "benefits": [
            "Strong magnetic mount",
            "Clear touchscreen phone pocket",
            "15L expandable to 20L",
            "Rain cover included",
            "Shoulder strap for off-bike use"
        ],
        "specs": {
            "Capacity": "15L-20L expandable",
            "Mount": "6 strong magnets",
            "Material": "1680D nylon",
            "Waterproof": "With rain cover"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": False,
        "bestSeller": False,
        "newArrival": True
    },
    {
        "id": "16",
        "name": "Classic Retro Helmet",
        "slug": "classic-retro-helmet",
        "category": "rider-gear",
        "price": 599,
        "originalPrice": 749,
        "currency": "AED",
        "rating": 4.8,
        "reviewCount": 67,
        "images": [
            "https://images.unsplash.com/photo-1759776421981-c4ad3c596a10?w=600"
        ],
        "description": "Vintage-style open face helmet with modern safety features. Premium leather interior.",
        "shortDescription": "Vintage style helmet with modern safety",
        "benefits": [
            "DOT certified safety",
            "Premium leather interior",
            "Vintage aesthetic",
            "Lightweight fiberglass shell",
            "Removable visor"
        ],
        "specs": {
            "Material": "Fiberglass composite",
            "Interior": "Premium leather",
            "Certification": "DOT",
            "Weight": "1.1kg"
        },
        "inStock": True,
        "deliveryDays": "2-5",
        "featured": False,
        "bestSeller": False,
        "newArrival": True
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

# Bundle recommendations for checkout
BUNDLES = [
    {
        "id": "bundle-1",
        "name": "Complete Rider Bundle",
        "description": "Helmet + Gloves + Body Armor",
        "products": ["1", "7", "3"],
        "originalTotal": 2247,
        "bundlePrice": 1799,
        "savings": 448,
        "discountPercent": 20
    },
    {
        "id": "bundle-2", 
        "name": "Essential Accessories Pack",
        "description": "Phone Mount + Tank Bag + Tank Grips",
        "products": ["5", "15", "11"],
        "originalTotal": 607,
        "bundlePrice": 499,
        "savings": 108,
        "discountPercent": 18
    },
    {
        "id": "bundle-3",
        "name": "Performance Upgrade Kit",
        "description": "LED Lights + Racing Levers + Fender Extender",
        "products": ["6", "14", "12"],
        "originalTotal": 817,
        "bundlePrice": 649,
        "savings": 168,
        "discountPercent": 21
    }
]

@app.get("/api/bundles")
def get_bundles():
    bundles_with_products = []
    for bundle in BUNDLES:
        bundle_products = [p for p in PRODUCTS if p["id"] in bundle["products"]]
        bundles_with_products.append({
            **bundle,
            "productDetails": bundle_products
        })
    return {"bundles": bundles_with_products}

@app.post("/api/cart/{cart_id}/add-bundle/{bundle_id}")
def add_bundle_to_cart(cart_id: str, bundle_id: str):
    if cart_id not in CARTS:
        CARTS[cart_id] = {"items": [], "total": 0, "itemCount": 0}
    
    bundle = next((b for b in BUNDLES if b["id"] == bundle_id), None)
    if not bundle:
        raise HTTPException(status_code=404, detail="Bundle not found")
    
    cart = CARTS[cart_id]
    
    for product_id in bundle["products"]:
        product = next((p for p in PRODUCTS if p["id"] == product_id), None)
        if product:
            existing = next((i for i in cart["items"] if i["productId"] == product_id), None)
            if existing:
                existing["quantity"] += 1
            else:
                cart["items"].append({
                    "productId": product_id,
                    "quantity": 1,
                    "product": product,
                    "fromBundle": bundle_id
                })
    
    cart["total"] = sum(i["product"]["price"] * i["quantity"] for i in cart["items"])
    cart["itemCount"] = sum(i["quantity"] for i in cart["items"])
    cart["bundleDiscount"] = bundle["savings"]
    cart["bundleApplied"] = bundle["name"]
    
    return {"cart": cart, "bundle": bundle}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
