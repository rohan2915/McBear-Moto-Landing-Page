# McBear Moto - E-commerce Landing Page PRD

## Original Problem Statement
Design a premium, mobile-first Shopify e-commerce landing page and product page for a motorcycle accessories brand called "McBear Moto". Target audience: UAE riders (age 30–60+, mid to upper income). Brand tone: Rugged, premium, modern, performance-driven.

## User Choices
- Full homepage + product page (as wireframed)
- Working cart + checkout flow (mock data, no real payment)
- WhatsApp support button
- Source high-quality motorcycle lifestyle images
- Bundle recommendations on checkout ("Complete Your Ride")

## User Personas
1. **Primary**: UAE riders aged 30-60+, mid to upper income, seeking premium motorcycle gear
2. **Secondary**: Motorcycle enthusiasts looking for quality accessories

## Core Requirements (Static)
- Dark theme with matte black (#0B0B0B), burnt orange (#FF6A00) accent
- Mobile-first responsive design
- Oswald font for headings, Inter for body text
- Premium aesthetic inspired by Harley-Davidson/Alpinestars

## Architecture
- **Frontend**: React 18 with Tailwind CSS, React Router, Zustand for state management
- **Backend**: FastAPI (Python) with mock product data
- **Cart**: In-memory cart storage (mock, no database persistence)

## What's Been Implemented (Jan 2026)

### Homepage Sections
- [x] Hero Section with motorcycle lifestyle image
- [x] Trust Bar (2-5 Day Delivery, COD, Easy Returns, Trusted by Riders)
- [x] Category Grid (Rider Gear, Accessories, Performance Parts, New Arrivals)
- [x] Best Sellers horizontal carousel (4 products)
- [x] Lifestyle Section ("From Dubai Highways to Desert Trails")
- [x] Problem-Solution Section (Phone mount promotion)
- [x] Featured Products Grid (4 products)
- [x] Customer Reviews Section (3 testimonials)
- [x] Brand Story Section ("Why McBear Moto?")
- [x] Footer with links and social icons

### Category Pages (NEW)
- [x] Rider Gear page (7 products)
- [x] Accessories page (5 products)
- [x] Performance Parts page (4 products)
- [x] New Arrivals page (6 products)
- [x] Breadcrumb navigation
- [x] Product grid layout

### Product Page
- [x] Product image gallery with thumbnails
- [x] Product info (name, price, discount, rating, reviews)
- [x] Delivery info badges
- [x] Quantity selector
- [x] Buy Now & Add to Cart CTAs
- [x] Customer Reviews section
- [x] Key Benefits list
- [x] Product Description & Specifications
- [x] Trust Badges (Secure Checkout, 14-Day Returns, Warranty)
- [x] FAQ Accordion

### E-commerce Functionality
- [x] Cart drawer with add/update/remove items
- [x] Cart persistence (localStorage)
- [x] Checkout page with shipping form
- [x] UAE emirate selection
- [x] Cash on Delivery & Card payment options
- [x] Order confirmation page
- [x] **Bundle Recommendations (NEW)** - "Complete Your Ride"
  - Complete Rider Bundle (20% off) - Helmet + Gloves + Body Armor
  - Essential Accessories Pack (18% off) - Phone Mount + Tank Bag + Tank Grips
  - Performance Upgrade Kit (21% off) - LED Lights + Racing Levers + Fender Extender

### UI/UX Features
- [x] Sticky header with transparent-to-solid scroll effect
- [x] Mobile menu
- [x] WhatsApp floating support button
- [x] Smooth animations and hover effects
- [x] Responsive design (mobile-first)

### Products (16 Mock Products)

**Rider Gear (7 products):**
1. Predator Gold Helmet - 899 AED (user image)
2. Impact Shield Body Armor - 749 AED (user image)
3. Scoyco Knee Guards X2 - 299 AED (user image)
4. Premium Leather Riding Gloves - 249 AED
5. Stealth Black Riding Jacket - 699 AED
6. Tactical Riding Boots - 549 AED
7. Classic Retro Helmet - 599 AED

**Accessories (5 products):**
1. Tactical Saddle Bag Pro - 449 AED (user image)
2. Anti-Vibration Phone Mount - 149 AED
3. Tank Grip Pads - 129 AED
4. Bluetooth Helmet Intercom - 399 AED
5. Waterproof Tank Bag - 329 AED

**Performance Parts (4 products):**
1. LED Auxiliary Lights Kit - 349 AED
2. Akrapovic Slip-On Exhaust - 1899 AED
3. Carbon Fiber Fender Extender - 189 AED
4. Racing Levers Set - 279 AED

## Prioritized Backlog

### P0 (Critical) - DONE
- [x] Core homepage sections
- [x] Product page
- [x] Cart functionality
- [x] Checkout flow
- [x] Category pages with products
- [x] Bundle recommendations

### P1 (High) - Next Phase
- [ ] Actual backend database (MongoDB)
- [ ] User authentication
- [ ] Order persistence
- [ ] Email notifications
- [ ] Real payment integration (Stripe/PayPal)

### P2 (Medium) - Future
- [ ] Product search functionality
- [ ] Product filtering/sorting
- [ ] Wishlist feature
- [ ] User reviews submission
- [ ] Order tracking
- [ ] Multiple product images per product

### P3 (Low) - Nice to Have
- [ ] Newsletter subscription
- [ ] Product comparison
- [ ] Recently viewed products
- [ ] Social sharing
- [ ] Product video demos

## Next Tasks
1. Add real database persistence with MongoDB
2. Implement user authentication
3. Integrate real payment gateway (Stripe)
4. Add product search and filtering
5. Email order confirmations

## Technical Notes
- Frontend runs on port 3000
- Backend runs on port 8001
- Uses `REACT_APP_BACKEND_URL` for API calls (set to http://localhost:8001)
- Cart ID stored in localStorage
- All product data is mock (in-memory)
- 16 products across 4 categories
- 3 bundle deals available on checkout
