import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { create } from 'zustand';
import { 
  ShoppingCart, Menu, X, Search, Star, ChevronRight, ChevronDown, ChevronUp,
  Truck, CreditCard, RotateCcw, Shield, Plus, Minus, Trash2, MessageCircle,
  Phone, Mail, MapPin, Facebook, Instagram, Youtube, Check
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL || '';

// Scroll to section helper
const scrollToSection = (sectionId) => {
  const element = document.getElementById(sectionId);
  if (element) {
    const headerOffset = 80;
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  }
};

// NavLink component for scroll navigation
function NavScrollLink({ to, children, className, onClick, ...props }) {
  const navigate = useNavigate();
  const location = useLocation();
  
  const handleClick = (e) => {
    e.preventDefault();
    if (onClick) onClick();
    
    if (to.startsWith('/#')) {
      const sectionId = to.substring(2);
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => scrollToSection(sectionId), 100);
      } else {
        scrollToSection(sectionId);
      }
    } else {
      navigate(to);
    }
  };
  
  return (
    <a href={to} onClick={handleClick} className={className} {...props}>
      {children}
    </a>
  );
}

// Zustand store for cart
const useCartStore = create((set, get) => ({
  cartId: localStorage.getItem('mcbear_cart_id') || null,
  cart: { items: [], total: 0, itemCount: 0 },
  isCartOpen: false,
  
  initCart: async () => {
    let cartId = get().cartId;
    if (!cartId) {
      const res = await fetch(`${API_URL}/api/cart`, { method: 'POST' });
      const data = await res.json();
      cartId = data.cartId;
      localStorage.setItem('mcbear_cart_id', cartId);
      set({ cartId, cart: data.cart });
    } else {
      const res = await fetch(`${API_URL}/api/cart/${cartId}`);
      const data = await res.json();
      set({ cart: data.cart });
    }
  },
  
  addToCart: async (productId, quantity = 1) => {
    const cartId = get().cartId;
    const res = await fetch(`${API_URL}/api/cart/${cartId}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity })
    });
    const data = await res.json();
    set({ cart: data.cart, isCartOpen: true });
  },
  
  addBundle: async (bundleId) => {
    const cartId = get().cartId;
    const res = await fetch(`${API_URL}/api/cart/${cartId}/add-bundle/${bundleId}`, {
      method: 'POST'
    });
    const data = await res.json();
    set({ cart: data.cart });
    return data;
  },
  
  updateQuantity: async (productId, quantity) => {
    const cartId = get().cartId;
    const res = await fetch(`${API_URL}/api/cart/${cartId}/update`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity })
    });
    const data = await res.json();
    set({ cart: data.cart });
  },
  
  removeItem: async (productId) => {
    const cartId = get().cartId;
    const res = await fetch(`${API_URL}/api/cart/${cartId}/item/${productId}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    set({ cart: data.cart });
  },
  
  toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
  closeCart: () => set({ isCartOpen: false })
}));

// Header Component
function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { cart, toggleCart } = useCartStore();
  
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  return (
    <>
    <header 
      data-testid="main-header"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-matte-black/95 backdrop-blur-xl border-b border-white/10' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" data-testid="logo-link" className="flex items-center">
            <img 
              src="https://customer-assets.emergentagent.com/job_78a02953-d3a8-4c49-8d91-f89804375b17/artifacts/bezi5g1t_McBear%20Moto.jpg" 
              alt="McBear Moto" 
              className="h-10 md:h-12 w-auto object-contain object-left"
              style={{ maxWidth: '60px', objectPosition: 'left center' }}
            />
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" data-testid="nav-home" className="text-white hover:text-burnt-orange transition-colors font-medium">Home</Link>
            <NavScrollLink to="/#categories" data-testid="nav-gear" className="text-white hover:text-burnt-orange transition-colors font-medium">Gear</NavScrollLink>
            <NavScrollLink to="/#best-sellers" data-testid="nav-best-sellers" className="text-white hover:text-burnt-orange transition-colors font-medium">Best Sellers</NavScrollLink>
            <NavScrollLink to="/#about" data-testid="nav-about" className="text-white hover:text-burnt-orange transition-colors font-medium">About</NavScrollLink>
          </nav>
          
          {/* Actions */}
          <div className="flex items-center space-x-4">
            <button 
              data-testid="search-btn" 
              onClick={() => setIsSearchOpen(true)}
              className="text-white hover:text-burnt-orange transition-colors p-2"
            >
              <Search size={22} />
            </button>
            <button 
              data-testid="cart-btn"
              onClick={toggleCart}
              className="relative text-white hover:text-burnt-orange transition-colors p-2"
            >
              <ShoppingCart size={22} />
              {cart.itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-burnt-orange text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cart.itemCount}
                </span>
              )}
            </button>
            <button 
              data-testid="mobile-menu-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-white p-2"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div data-testid="mobile-menu" className="md:hidden bg-charcoal border-t border-white/10">
          <nav className="flex flex-col p-4 space-y-4">
            <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-burnt-orange transition-colors font-medium py-2">Home</Link>
            <NavScrollLink to="/#categories" onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-burnt-orange transition-colors font-medium py-2">Gear</NavScrollLink>
            <NavScrollLink to="/#best-sellers" onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-burnt-orange transition-colors font-medium py-2">Best Sellers</NavScrollLink>
            <NavScrollLink to="/#about" onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-burnt-orange transition-colors font-medium py-2">About</NavScrollLink>
          </nav>
        </div>
      )}
    </header>
    
    {/* Search Modal */}
    {isSearchOpen && (
      <SearchModal onClose={() => setIsSearchOpen(false)} />
    )}
    </>
  );
}

// Search Modal Component
function SearchModal({ onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  useEffect(() => {
    const searchProducts = async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }
      
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/products`);
        const data = await res.json();
        const filtered = data.products.filter(p => 
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.category.toLowerCase().includes(query.toLowerCase()) ||
          p.description.toLowerCase().includes(query.toLowerCase())
        );
        setResults(filtered.slice(0, 6));
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    };
    
    const debounce = setTimeout(searchProducts, 300);
    return () => clearTimeout(debounce);
  }, [query]);
  
  const handleProductClick = (slug) => {
    navigate(`/product/${slug}`);
    onClose();
  };
  
  return (
    <>
      <div className="fixed inset-0 bg-black/80 z-50" onClick={onClose} />
      <div data-testid="search-modal" className="fixed top-0 left-0 right-0 z-50 bg-charcoal border-b border-white/10 p-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-metallic-grey" size={20} />
              <input
                type="text"
                placeholder="Search products..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
                data-testid="search-input"
                className="w-full bg-matte-black border border-white/20 pl-12 pr-4 py-3 text-white placeholder-metallic-grey focus:border-burnt-orange focus:outline-none text-lg"
              />
            </div>
            <button 
              onClick={onClose}
              data-testid="close-search-btn"
              className="text-white hover:text-burnt-orange p-2"
            >
              <X size={24} />
            </button>
          </div>
          
          {loading && (
            <p className="text-metallic-grey text-center py-4">Searching...</p>
          )}
          
          {!loading && query.length >= 2 && results.length === 0 && (
            <p className="text-metallic-grey text-center py-4">No products found for "{query}"</p>
          )}
          
          {results.length > 0 && (
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {results.map((product) => (
                <button
                  key={product.id}
                  onClick={() => handleProductClick(product.slug)}
                  data-testid={`search-result-${product.id}`}
                  className="w-full flex items-center gap-4 p-3 bg-matte-black hover:bg-white/5 border border-white/10 transition-colors text-left"
                >
                  <img src={product.images[0]} alt={product.name} className="w-16 h-16 object-cover" />
                  <div className="flex-1">
                    <h3 className="font-medium text-white">{product.name}</h3>
                    <p className="text-metallic-grey text-sm capitalize">{product.category.replace('-', ' ')}</p>
                  </div>
                  <span className="text-burnt-orange font-bold">{product.price} AED</span>
                </button>
              ))}
            </div>
          )}
          
          {query.length < 2 && (
            <div className="text-center py-8">
              <p className="text-metallic-grey mb-4">Popular searches:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {['Helmet', 'Gloves', 'Jacket', 'Boots', 'Phone Mount'].map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-4 py-2 bg-matte-black border border-white/20 text-white hover:border-burnt-orange transition-colors text-sm"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// Cart Drawer Component
function CartDrawer() {
  const { cart, isCartOpen, closeCart, updateQuantity, removeItem } = useCartStore();
  const navigate = useNavigate();
  
  if (!isCartOpen) return null;
  
  return (
    <>
      <div data-testid="cart-overlay" className="fixed inset-0 bg-black/60 z-50" onClick={closeCart} />
      <div data-testid="cart-drawer" className="fixed right-0 top-0 h-full w-full max-w-md bg-charcoal z-50 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2 className="font-heading text-xl uppercase tracking-wide">Your Cart</h2>
          <button data-testid="close-cart-btn" onClick={closeCart} className="text-white hover:text-burnt-orange p-2">
            <X size={24} />
          </button>
        </div>
        
        {cart.items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShoppingCart size={64} className="text-metallic-grey mb-4" />
            <p className="text-text-secondary mb-4">Your cart is empty</p>
            <button 
              data-testid="continue-shopping-btn"
              onClick={closeCart}
              className="bg-burnt-orange hover:bg-burnt-orange-hover text-white font-bold py-3 px-6 uppercase tracking-wider transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {cart.items.map((item) => (
                <div key={item.productId} data-testid={`cart-item-${item.productId}`} className="flex gap-4 bg-matte-black p-4 rounded">
                  <img src={item.product.images[0]} alt={item.product.name} className="w-20 h-20 object-cover" />
                  <div className="flex-1">
                    <h3 className="font-medium text-sm mb-1">{item.product.name}</h3>
                    <p className="text-burnt-orange font-bold">{item.product.price} AED</p>
                    <div className="flex items-center mt-2 space-x-2">
                      <button 
                        data-testid={`decrease-qty-${item.productId}`}
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center border border-white/20 hover:border-burnt-orange transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button 
                        data-testid={`increase-qty-${item.productId}`}
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center border border-white/20 hover:border-burnt-orange transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                      <button 
                        data-testid={`remove-item-${item.productId}`}
                        onClick={() => removeItem(item.productId)}
                        className="ml-auto text-metallic-grey hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="border-t border-white/10 p-4 space-y-4">
              <div className="flex justify-between text-lg">
                <span>Subtotal</span>
                <span data-testid="cart-total" className="font-bold">{cart.total} AED</span>
              </div>
              <p className="text-sm text-text-secondary">Shipping calculated at checkout</p>
              <button 
                data-testid="checkout-btn"
                onClick={() => { closeCart(); navigate('/checkout'); }}
                className="w-full bg-burnt-orange hover:bg-burnt-orange-hover text-white font-bold py-4 uppercase tracking-wider transition-colors"
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

// Hero Section
function HeroSection() {
  return (
    <section data-testid="hero-section" className="relative h-[85vh] md:h-screen min-h-[600px] flex items-end">
      <div className="absolute inset-0">
        <img 
          src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=1920&q=80" 
          alt="Motorcycle rider on desert highway"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-matte-black via-matte-black/50 to-transparent" />
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24 w-full">
        <div className="max-w-2xl animate-fade-in-up">
          <p className="text-burnt-orange text-xs uppercase tracking-[0.2em] font-bold mb-4">By Riders, For Riders</p>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tighter font-bold mb-4 leading-tight">
            Built for Riders.<br />Tested on UAE Roads.
          </h1>
          <p className="text-text-secondary text-lg mb-8 max-w-lg">
            Premium gear & accessories engineered for the UAE climate. From Dubai highways to desert trails.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <NavScrollLink 
              to="/#best-sellers"
              data-testid="hero-shop-gear-btn"
              className="bg-burnt-orange hover:bg-burnt-orange-hover text-white font-bold py-4 px-8 uppercase tracking-wider transition-colors text-center"
            >
              Shop Gear
            </NavScrollLink>
            <NavScrollLink 
              to="/#categories"
              data-testid="hero-explore-btn"
              className="bg-transparent border border-metallic-grey hover:border-white text-white font-bold py-4 px-8 uppercase tracking-wider transition-colors text-center"
            >
              Explore Accessories
            </NavScrollLink>
          </div>
        </div>
      </div>
    </section>
  );
}

// Trust Bar
function TrustBar() {
  const trustItems = [
    { icon: Truck, title: '2-5 Day Delivery', subtitle: 'Across UAE' },
    { icon: CreditCard, title: 'Cash on Delivery', subtitle: 'Available' },
    { icon: RotateCcw, title: 'Easy Returns', subtitle: '14-day policy' },
    { icon: Shield, title: 'Trusted by Riders', subtitle: '5000+ customers' }
  ];
  
  return (
    <section data-testid="trust-bar" className="bg-charcoal border-y border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {trustItems.map((item, index) => (
            <div key={index} data-testid={`trust-item-${index}`} className="flex flex-col items-center text-center space-y-2">
              <item.icon className="text-burnt-orange" size={28} />
              <div>
                <p className="font-bold text-white text-sm">{item.title}</p>
                <p className="text-metallic-grey text-xs">{item.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Category Grid
function CategoryGrid() {
  const categories = [
    { name: 'Rider Gear', image: 'https://images.unsplash.com/photo-1760273054941-84f7077ce6b9?w=800&q=80', link: '/category/rider-gear' },
    { name: 'Accessories', image: 'https://images.unsplash.com/photo-1761162840933-7b4e909485d9?w=800&q=80', link: '/category/accessories' },
    { name: 'Performance Parts', image: 'https://images.unsplash.com/photo-1741417634505-08a1615455aa?w=800&q=80', link: '/category/performance-parts' },
    { name: 'New Arrivals', image: 'https://images.unsplash.com/photo-1759776421981-c4ad3c596a10?w=800&q=80', link: '/category/new-arrivals' }
  ];
  
  return (
    <section id="categories" data-testid="category-grid" className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight font-bold mb-8 text-center">
          Shop by Category
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat, index) => (
            <Link 
              key={index}
              to={cat.link}
              data-testid={`category-${index}`}
              className={`relative overflow-hidden group ${index === 0 ? 'md:col-span-2 md:row-span-2' : ''}`}
            >
              <div className={`relative ${index === 0 ? 'h-64 md:h-full min-h-[300px]' : 'h-40 md:h-48'}`}>
                <img 
                  src={cat.image} 
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-matte-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
                  <h3 className="font-heading text-lg md:text-xl uppercase font-bold text-white group-hover:text-burnt-orange transition-colors">
                    {cat.name}
                  </h3>
                  <ChevronRight className="text-burnt-orange mt-1 transform group-hover:translate-x-2 transition-transform" size={20} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// Product Card
function ProductCard({ product }) {
  const { addToCart } = useCartStore();
  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  
  return (
    <div 
      data-testid={`product-card-${product.id}`}
      className="bg-charcoal border border-white/10 overflow-hidden group hover:-translate-y-1 hover:border-burnt-orange/50 transition-all duration-300"
    >
      <Link to={`/product/${product.slug}`} className="block relative">
        <div className="aspect-square overflow-hidden">
          <img 
            src={product.images[0]} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-burnt-orange text-white text-xs font-bold px-2 py-1">
            -{discount}%
          </span>
        )}
      </Link>
      <div className="p-4">
        <Link to={`/product/${product.slug}`}>
          <h3 className="font-heading text-sm uppercase font-semibold text-white mb-2 hover:text-burnt-orange transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              size={12} 
              className={i < Math.floor(product.rating) ? 'text-burnt-orange fill-burnt-orange' : 'text-metallic-grey'} 
            />
          ))}
          <span className="text-xs text-metallic-grey ml-1">({product.reviewCount})</span>
        </div>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-burnt-orange font-bold">{product.price} AED</span>
          {product.originalPrice && (
            <span className="text-metallic-grey line-through text-sm">{product.originalPrice} AED</span>
          )}
        </div>
        <button 
          data-testid={`add-to-cart-${product.id}`}
          onClick={() => addToCart(product.id)}
          className="w-full bg-burnt-orange hover:bg-burnt-orange-hover text-white font-bold py-2.5 text-sm uppercase tracking-wider transition-colors"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}

// Best Sellers Section
function BestSellers({ products }) {
  const bestSellers = products.filter(p => p.bestSeller);
  
  return (
    <section id="best-sellers" data-testid="best-sellers" className="py-16 md:py-24 bg-charcoal">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight font-bold">
            Best Sellers
          </h2>
          <Link to="/category/rider-gear" className="text-burnt-orange hover:text-burnt-orange-hover font-medium flex items-center gap-1">
            View All <ChevronRight size={18} />
          </Link>
        </div>
        <div className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar gap-4 pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
          {bestSellers.map((product) => (
            <div key={product.id} className="snap-start shrink-0 w-[260px] md:w-[280px]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Lifestyle Section
function LifestyleSection() {
  return (
    <section data-testid="lifestyle-section" className="relative h-[60vh] md:h-[70vh] flex items-center justify-center">
      <div className="absolute inset-0">
        <img 
          src="https://images.unsplash.com/photo-1558981852-426c6c22a060?w=1920&q=80"
          alt="Motorcycle on UAE desert highway"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-matte-black/50" />
      </div>
      <div className="relative z-10 text-center px-4">
        <p className="text-burnt-orange text-xs uppercase tracking-[0.2em] font-bold mb-4">The Rider's Life</p>
        <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight font-bold mb-4">
          From Dubai Highways<br />to Desert Trails
        </h2>
        <p className="text-text-secondary max-w-lg mx-auto">
          Gear tested in the toughest conditions. Built to withstand UAE's extreme heat and endless adventures.
        </p>
      </div>
    </section>
  );
}

// Problem Solution Section
function ProblemSolutionSection() {
  return (
    <section data-testid="problem-solution" className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="order-2 md:order-1">
            <p className="text-burnt-orange text-xs uppercase tracking-[0.2em] font-bold mb-4">Common Problem</p>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight font-bold mb-4">
              Phone Slipping During Rides?
            </h2>
            <p className="text-text-secondary mb-6">
              Standard mounts vibrate and shake, damaging your phone's camera over time. Our anti-vibration mounts use aerospace-grade dampening technology to keep your phone stable and safe.
            </p>
            <ul className="space-y-3 mb-8">
              {['Protects camera from vibration damage', '360° adjustable viewing angle', 'One-hand operation', 'Fits all phone sizes'].map((item, i) => (
                <li key={i} className="flex items-center gap-3">
                  <Check className="text-burnt-orange shrink-0" size={18} />
                  <span className="text-text-secondary">{item}</span>
                </li>
              ))}
            </ul>
            <Link 
              to="/product/anti-vibration-phone-mount"
              data-testid="problem-solution-cta"
              className="inline-block bg-burnt-orange hover:bg-burnt-orange-hover text-white font-bold py-3 px-6 uppercase tracking-wider transition-colors"
            >
              Shop Phone Mounts
            </Link>
          </div>
          <div className="order-1 md:order-2">
            <img 
              src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80"
              alt="Anti-vibration phone mount"
              className="w-full aspect-square object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// Featured Products Grid
function FeaturedProducts({ products }) {
  const featured = products.filter(p => p.featured).slice(0, 4);
  
  return (
    <section data-testid="featured-products" className="py-16 md:py-24 bg-charcoal">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight font-bold mb-8 text-center">
          Featured Products
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

// Reviews Section
function ReviewsSection() {
  const reviews = [
    { author: 'Ahmed K.', location: 'Dubai', rating: 5, text: 'Best helmet I\'ve owned. The ventilation is incredible even in 45°C heat. Worth every dirham!', product: 'Predator Gold Helmet' },
    { author: 'Mohammad R.', location: 'Abu Dhabi', rating: 5, text: 'Premium quality, fast delivery. Arrived in 3 days. Highly recommend McBear Moto!', product: 'Tactical Saddle Bag Pro' },
    { author: 'Faisal M.', location: 'Sharjah', rating: 5, text: 'Had a lowside last month. The armor took the impact perfectly. This gear saves lives!', product: 'Impact Shield Body Armor' }
  ];
  
  return (
    <section data-testid="reviews-section" className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight font-bold mb-8 text-center">
          What Riders Say
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((review, index) => (
            <div key={index} data-testid={`review-${index}`} className="bg-charcoal border border-white/10 p-6">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className="text-burnt-orange fill-burnt-orange" />
                ))}
              </div>
              <p className="text-text-secondary mb-4 italic">"{review.text}"</p>
              <div className="border-t border-white/10 pt-4">
                <p className="font-bold text-white">{review.author}</p>
                <p className="text-metallic-grey text-sm">{review.location} • {review.product}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Brand Story Section
function BrandStory() {
  return (
    <section id="about" data-testid="brand-story" className="py-16 md:py-24 bg-charcoal">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <img 
              src="https://images.unsplash.com/photo-1558981359-219d6364c9c8?w=800&q=80"
              alt="McBear Moto founders"
              className="w-full aspect-video md:aspect-square object-cover"
            />
          </div>
          <div>
            <p className="text-burnt-orange text-xs uppercase tracking-[0.2em] font-bold mb-4">Our Story</p>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight font-bold mb-4">
              Why McBear Moto?
            </h2>
            <p className="text-text-secondary mb-4">
              Founded by UAE riders who were tired of overpriced, underperforming gear. We test every product in the harshest desert conditions before it reaches your doorstep.
            </p>
            <p className="text-text-secondary mb-6">
              Our mission is simple: premium quality gear at fair prices, with customer service that actually cares. Because we're riders too.
            </p>
            <div className="flex gap-8">
              <div>
                <p className="font-heading text-3xl font-bold text-burnt-orange">5000+</p>
                <p className="text-metallic-grey text-sm">Happy Riders</p>
              </div>
              <div>
                <p className="font-heading text-3xl font-bold text-burnt-orange">100%</p>
                <p className="text-metallic-grey text-sm">UAE Tested</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Footer
function Footer() {
  return (
    <footer data-testid="footer" className="bg-matte-black border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <img 
              src="https://customer-assets.emergentagent.com/job_78a02953-d3a8-4c49-8d91-f89804375b17/artifacts/bezi5g1t_McBear%20Moto.jpg" 
              alt="McBear Moto" 
              className="h-12 mb-4"
            />
            <p className="text-metallic-grey text-sm mb-4">Premium motorcycle gear & accessories for UAE riders.</p>
            <div className="flex gap-4">
              <a href="#" data-testid="social-facebook" className="text-metallic-grey hover:text-burnt-orange transition-colors"><Facebook size={20} /></a>
              <a href="#" data-testid="social-instagram" className="text-metallic-grey hover:text-burnt-orange transition-colors"><Instagram size={20} /></a>
              <a href="#" data-testid="social-youtube" className="text-metallic-grey hover:text-burnt-orange transition-colors"><Youtube size={20} /></a>
            </div>
          </div>
          
          <div>
            <h4 className="font-heading text-sm uppercase tracking-wide font-bold mb-4">Shop</h4>
            <ul className="space-y-2">
              <li><Link to="/category/rider-gear" className="text-metallic-grey hover:text-burnt-orange transition-colors text-sm">Rider Gear</Link></li>
              <li><Link to="/category/accessories" className="text-metallic-grey hover:text-burnt-orange transition-colors text-sm">Accessories</Link></li>
              <li><Link to="/category/performance-parts" className="text-metallic-grey hover:text-burnt-orange transition-colors text-sm">Performance Parts</Link></li>
              <li><Link to="/#best-sellers" className="text-metallic-grey hover:text-burnt-orange transition-colors text-sm">Best Sellers</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading text-sm uppercase tracking-wide font-bold mb-4">Support</h4>
            <ul className="space-y-2">
              <li><Link to="/shipping" className="text-metallic-grey hover:text-burnt-orange transition-colors text-sm">Shipping & Delivery</Link></li>
              <li><Link to="/returns" className="text-metallic-grey hover:text-burnt-orange transition-colors text-sm">Returns & Exchanges</Link></li>
              <li><Link to="/contact" className="text-metallic-grey hover:text-burnt-orange transition-colors text-sm">Contact Us</Link></li>
              <li><Link to="/faq" className="text-metallic-grey hover:text-burnt-orange transition-colors text-sm">FAQs</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading text-sm uppercase tracking-wide font-bold mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-metallic-grey text-sm">
                <Phone size={16} className="text-burnt-orange" />
                +971 50 123 4567
              </li>
              <li className="flex items-center gap-2 text-metallic-grey text-sm">
                <Mail size={16} className="text-burnt-orange" />
                hello@mcbearmoto.ae
              </li>
              <li className="flex items-start gap-2 text-metallic-grey text-sm">
                <MapPin size={16} className="text-burnt-orange shrink-0 mt-0.5" />
                Dubai, UAE
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/10 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-metallic-grey text-sm">© 2024 McBear Moto. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="text-metallic-grey hover:text-burnt-orange transition-colors text-sm">Privacy Policy</Link>
            <Link to="/terms" className="text-metallic-grey hover:text-burnt-orange transition-colors text-sm">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

// WhatsApp Button
function WhatsAppButton() {
  return (
    <a 
      href="https://wa.me/971501234567"
      target="_blank"
      rel="noopener noreferrer"
      data-testid="whatsapp-btn"
      className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform pulse-ring"
    >
      <MessageCircle size={28} className="text-white" />
    </a>
  );
}

// Home Page
function HomePage({ products }) {
  return (
    <>
      <HeroSection />
      <TrustBar />
      <CategoryGrid />
      <BestSellers products={products} />
      <LifestyleSection />
      <ProblemSolutionSection />
      <FeaturedProducts products={products} />
      <ReviewsSection />
      <BrandStory />
    </>
  );
}

// Category Page
function CategoryPage({ products }) {
  const { category } = useParams();
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  
  useEffect(() => {
    let filtered = products;
    let name = 'All Products';
    
    if (category === 'rider-gear') {
      filtered = products.filter(p => p.category === 'rider-gear');
      name = 'Rider Gear';
    } else if (category === 'accessories') {
      filtered = products.filter(p => p.category === 'accessories');
      name = 'Accessories';
    } else if (category === 'performance-parts') {
      filtered = products.filter(p => p.category === 'performance-parts');
      name = 'Performance Parts';
    } else if (category === 'new-arrivals') {
      filtered = products.filter(p => p.newArrival === true);
      name = 'New Arrivals';
    }
    
    setFilteredProducts(filtered);
    setCategoryName(name);
  }, [category, products]);
  
  return (
    <div data-testid="category-page" className="pt-20 md:pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm mb-6">
          <Link to="/" className="text-metallic-grey hover:text-burnt-orange">Home</Link>
          <ChevronRight size={14} className="text-metallic-grey" />
          <span className="text-white">{categoryName}</span>
        </div>
        
        <h1 className="font-heading text-3xl sm:text-4xl uppercase font-bold mb-8">{categoryName}</h1>
        
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-metallic-grey mb-4">No products found in this category</p>
            <Link to="/" className="text-burnt-orange hover:underline">Browse All Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Product Page
function ProductPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [openFaq, setOpenFaq] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCartStore();
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products/${slug}`);
        const data = await res.json();
        setProduct(data.product);
        
        const reviewsRes = await fetch(`${API_URL}/api/products/${data.product.id}/reviews`);
        const reviewsData = await reviewsRes.json();
        setReviews(reviewsData.reviews);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);
  
  const faqs = [
    { q: 'What is the delivery time?', a: 'We deliver within 2-5 business days across the UAE. Same-day delivery available in Dubai for orders placed before 2 PM.' },
    { q: 'Do you accept returns?', a: 'Yes! We offer a 14-day return policy for unused items in original packaging. Contact our support team to initiate a return.' },
    { q: 'Is Cash on Delivery available?', a: 'Absolutely! COD is available for all orders within the UAE. No additional fees.' },
    { q: 'Do products come with warranty?', a: 'All our products come with manufacturer warranty. Duration varies by product - check the product description for details.' }
  ];
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-burnt-orange">Loading...</div>
      </div>
    );
  }
  
  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-20">
        <h1 className="text-2xl font-heading uppercase mb-4">Product Not Found</h1>
        <Link to="/" className="text-burnt-orange hover:underline">Return Home</Link>
      </div>
    );
  }
  
  const handleBuyNow = () => {
    addToCart(product.id, quantity);
    navigate('/checkout');
  };
  
  return (
    <div data-testid="product-page" className="pt-20 md:pt-24">
      {/* Product Media & Info */}
      <section className="py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            {/* Images */}
            <div>
              <div className="aspect-square bg-charcoal mb-4 overflow-hidden">
                <img 
                  src={product.images[selectedImage]} 
                  alt={product.name}
                  data-testid="product-main-image"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto hide-scrollbar">
                {product.images.map((img, i) => (
                  <button 
                    key={i}
                    data-testid={`product-thumbnail-${i}`}
                    onClick={() => setSelectedImage(i)}
                    className={`w-20 h-20 shrink-0 border-2 transition-colors ${selectedImage === i ? 'border-burnt-orange' : 'border-transparent'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
            
            {/* Info */}
            <div>
              <p className="text-burnt-orange text-xs uppercase tracking-[0.2em] font-bold mb-2">{product.category.replace('-', ' ')}</p>
              <h1 data-testid="product-title" className="font-heading text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight font-bold mb-4">
                {product.name}
              </h1>
              
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} className={i < Math.floor(product.rating) ? 'text-burnt-orange fill-burnt-orange' : 'text-metallic-grey'} />
                  ))}
                </div>
                <span className="text-metallic-grey text-sm">({product.reviewCount} reviews)</span>
              </div>
              
              <div className="flex items-baseline gap-3 mb-6">
                <span data-testid="product-price" className="text-3xl font-bold text-burnt-orange">{product.price} AED</span>
                {product.originalPrice && (
                  <span className="text-metallic-grey line-through text-lg">{product.originalPrice} AED</span>
                )}
              </div>
              
              <p className="text-text-secondary mb-6">{product.shortDescription}</p>
              
              {/* Delivery Info */}
              <div className="bg-charcoal border border-white/10 p-4 mb-6 space-y-2">
                <div className="flex items-center gap-2">
                  <Truck className="text-burnt-orange" size={18} />
                  <span className="text-sm">{product.deliveryDays} day delivery in UAE</span>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="text-burnt-orange" size={18} />
                  <span className="text-sm">Cash on Delivery available</span>
                </div>
              </div>
              
              {/* Quantity */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm font-medium">Quantity:</span>
                <div className="flex items-center border border-white/20">
                  <button 
                    data-testid="decrease-quantity"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-charcoal transition-colors"
                  >
                    <Minus size={16} />
                  </button>
                  <span data-testid="product-quantity" className="w-12 text-center">{quantity}</span>
                  <button 
                    data-testid="increase-quantity"
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 flex items-center justify-center hover:bg-charcoal transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
              
              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  data-testid="buy-now-btn"
                  onClick={handleBuyNow}
                  className="flex-1 bg-burnt-orange hover:bg-burnt-orange-hover text-white font-bold py-4 uppercase tracking-wider transition-colors"
                >
                  Buy Now
                </button>
                <button 
                  data-testid="add-to-cart-btn"
                  onClick={() => addToCart(product.id, quantity)}
                  className="flex-1 bg-transparent border border-metallic-grey hover:border-white text-white font-bold py-4 uppercase tracking-wider transition-colors"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Reviews */}
      <section data-testid="product-reviews" className="py-12 bg-charcoal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl uppercase tracking-tight font-bold mb-6">Customer Reviews</h2>
          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="bg-matte-black border border-white/10 p-6">
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} className={i < review.rating ? 'text-burnt-orange fill-burnt-orange' : 'text-metallic-grey'} />
                    ))}
                    {review.verified && (
                      <span className="ml-2 text-xs text-burnt-orange flex items-center gap-1">
                        <Check size={12} /> Verified Purchase
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold mb-2">{review.title}</h4>
                  <p className="text-text-secondary text-sm mb-3">{review.content}</p>
                  <p className="text-metallic-grey text-xs">{review.author} • {review.date}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-metallic-grey">No reviews yet. Be the first to review this product!</p>
          )}
        </div>
      </section>
      
      {/* Key Benefits */}
      <section data-testid="product-benefits" className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl uppercase tracking-tight font-bold mb-6">Key Benefits</h2>
          <ul className="grid md:grid-cols-2 gap-4">
            {product.benefits.map((benefit, i) => (
              <li key={i} className="flex items-start gap-3 bg-charcoal border border-white/10 p-4">
                <Check className="text-burnt-orange shrink-0 mt-0.5" size={18} />
                <span className="text-text-secondary">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      
      {/* Product Description */}
      <section data-testid="product-description" className="py-12 bg-charcoal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl uppercase tracking-tight font-bold mb-6">Product Details</h2>
          <p className="text-text-secondary mb-8">{product.description}</p>
          
          <h3 className="font-heading text-lg uppercase font-bold mb-4">Specifications</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {Object.entries(product.specs).map(([key, value]) => (
              <div key={key} className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-metallic-grey">{key}</span>
                <span className="text-white font-medium">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Trust Badges */}
      <section data-testid="trust-badges" className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col items-center text-center p-4 bg-charcoal border border-white/10">
              <Shield className="text-burnt-orange mb-2" size={24} />
              <span className="text-xs font-medium">Secure Checkout</span>
            </div>
            <div className="flex flex-col items-center text-center p-4 bg-charcoal border border-white/10">
              <RotateCcw className="text-burnt-orange mb-2" size={24} />
              <span className="text-xs font-medium">14-Day Returns</span>
            </div>
            <div className="flex flex-col items-center text-center p-4 bg-charcoal border border-white/10">
              <Check className="text-burnt-orange mb-2" size={24} />
              <span className="text-xs font-medium">Warranty Included</span>
            </div>
          </div>
        </div>
      </section>
      
      {/* FAQ */}
      <section data-testid="product-faq" className="py-12 bg-charcoal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl uppercase tracking-tight font-bold mb-6">Frequently Asked Questions</h2>
          <div className="space-y-2">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-white/10">
                <button 
                  data-testid={`faq-${i}`}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-matte-black/50 transition-colors"
                >
                  <span className="font-medium">{faq.q}</span>
                  {openFaq === i ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4 text-text-secondary text-sm">{faq.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// Checkout Page
function CheckoutPage() {
  const { cart, addBundle } = useCartStore();
  const [bundles, setBundles] = useState([]);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', city: '', emirate: 'Dubai', notes: '',
    paymentMethod: 'cod'
  });
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [addingBundle, setAddingBundle] = useState(null);
  
  useEffect(() => {
    const fetchBundles = async () => {
      try {
        const res = await fetch(`${API_URL}/api/bundles`);
        const data = await res.json();
        setBundles(data.bundles);
      } catch (error) {
        console.error('Error fetching bundles:', error);
      }
    };
    fetchBundles();
  }, []);
  
  const handleAddBundle = async (bundleId) => {
    setAddingBundle(bundleId);
    await addBundle(bundleId);
    setAddingBundle(null);
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    setOrderPlaced(true);
  };
  
  if (orderPlaced) {
    return (
      <div data-testid="order-confirmation" className="min-h-screen flex items-center justify-center pt-20 px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-burnt-orange rounded-full flex items-center justify-center mx-auto mb-6">
            <Check size={40} className="text-white" />
          </div>
          <h1 className="font-heading text-3xl uppercase font-bold mb-4">Order Confirmed!</h1>
          <p className="text-text-secondary mb-6">
            Thank you for your order. We'll send you a confirmation email with tracking details shortly.
          </p>
          <Link 
            to="/"
            className="inline-block bg-burnt-orange hover:bg-burnt-orange-hover text-white font-bold py-3 px-6 uppercase tracking-wider transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div data-testid="checkout-page" className="pt-20 md:pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading text-2xl sm:text-3xl uppercase font-bold mb-8">Checkout</h1>
        
        {/* Complete Your Ride - Bundle Recommendations */}
        {bundles.length > 0 && (
          <div data-testid="bundle-recommendations" className="mb-8">
            <div className="bg-gradient-to-r from-burnt-orange/20 to-transparent border border-burnt-orange/30 p-6 mb-6">
              <h2 className="font-heading text-xl uppercase font-bold mb-2 flex items-center gap-2">
                <span className="text-burnt-orange">Complete Your Ride</span> - Save Up To 21%
              </h2>
              <p className="text-text-secondary text-sm mb-4">Bundle these popular items together and save!</p>
              
              <div className="grid md:grid-cols-3 gap-4">
                {bundles.map((bundle) => (
                  <div 
                    key={bundle.id} 
                    data-testid={`bundle-${bundle.id}`}
                    className="bg-charcoal border border-white/10 p-4 hover:border-burnt-orange/50 transition-all"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-burnt-orange text-white text-xs font-bold px-2 py-1">
                        SAVE {bundle.discountPercent}%
                      </span>
                    </div>
                    <h3 className="font-heading text-sm uppercase font-bold mb-1">{bundle.name}</h3>
                    <p className="text-metallic-grey text-xs mb-3">{bundle.description}</p>
                    
                    <div className="flex gap-1 mb-3">
                      {bundle.productDetails?.slice(0, 3).map((product, idx) => (
                        <img 
                          key={idx} 
                          src={product.images[0]} 
                          alt={product.name}
                          className="w-12 h-12 object-cover border border-white/10"
                        />
                      ))}
                    </div>
                    
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-burnt-orange font-bold">{bundle.bundlePrice} AED</span>
                      <span className="text-metallic-grey line-through text-sm">{bundle.originalTotal} AED</span>
                    </div>
                    
                    <button
                      data-testid={`add-bundle-${bundle.id}`}
                      onClick={() => handleAddBundle(bundle.id)}
                      disabled={addingBundle === bundle.id}
                      className="w-full bg-burnt-orange hover:bg-burnt-orange-hover disabled:bg-metallic-grey text-white font-bold py-2 text-xs uppercase tracking-wider transition-colors"
                    >
                      {addingBundle === bundle.id ? 'Adding...' : 'Add Bundle to Cart'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-charcoal border border-white/10 p-6">
              <h2 className="font-heading text-lg uppercase font-bold mb-4">Shipping Information</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder="First Name *"
                  required
                  data-testid="checkout-firstname"
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  className="bg-matte-black border border-white/20 px-4 py-3 text-white placeholder-metallic-grey focus:border-burnt-orange focus:outline-none"
                />
                <input 
                  type="text" 
                  placeholder="Last Name *"
                  required
                  data-testid="checkout-lastname"
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  className="bg-matte-black border border-white/20 px-4 py-3 text-white placeholder-metallic-grey focus:border-burnt-orange focus:outline-none"
                />
              </div>
              <input 
                type="email" 
                placeholder="Email *"
                required
                data-testid="checkout-email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full bg-matte-black border border-white/20 px-4 py-3 text-white placeholder-metallic-grey focus:border-burnt-orange focus:outline-none mt-4"
              />
              <input 
                type="tel" 
                placeholder="Phone *"
                required
                data-testid="checkout-phone"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-matte-black border border-white/20 px-4 py-3 text-white placeholder-metallic-grey focus:border-burnt-orange focus:outline-none mt-4"
              />
              <input 
                type="text" 
                placeholder="Address *"
                required
                data-testid="checkout-address"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                className="w-full bg-matte-black border border-white/20 px-4 py-3 text-white placeholder-metallic-grey focus:border-burnt-orange focus:outline-none mt-4"
              />
              <div className="grid sm:grid-cols-2 gap-4 mt-4">
                <input 
                  type="text" 
                  placeholder="City *"
                  required
                  data-testid="checkout-city"
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                  className="bg-matte-black border border-white/20 px-4 py-3 text-white placeholder-metallic-grey focus:border-burnt-orange focus:outline-none"
                />
                <select 
                  data-testid="checkout-emirate"
                  value={formData.emirate}
                  onChange={(e) => setFormData({...formData, emirate: e.target.value})}
                  className="bg-matte-black border border-white/20 px-4 py-3 text-white focus:border-burnt-orange focus:outline-none"
                >
                  <option value="Dubai">Dubai</option>
                  <option value="Abu Dhabi">Abu Dhabi</option>
                  <option value="Sharjah">Sharjah</option>
                  <option value="Ajman">Ajman</option>
                  <option value="RAK">Ras Al Khaimah</option>
                  <option value="Fujairah">Fujairah</option>
                  <option value="UAQ">Umm Al Quwain</option>
                </select>
              </div>
              <textarea 
                placeholder="Order Notes (optional)"
                data-testid="checkout-notes"
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                rows={3}
                className="w-full bg-matte-black border border-white/20 px-4 py-3 text-white placeholder-metallic-grey focus:border-burnt-orange focus:outline-none mt-4 resize-none"
              />
            </div>
            
            <div className="bg-charcoal border border-white/10 p-6">
              <h2 className="font-heading text-lg uppercase font-bold mb-4">Payment Method</h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 border border-white/20 cursor-pointer hover:border-burnt-orange transition-colors">
                  <input 
                    type="radio" 
                    name="payment" 
                    value="cod"
                    checked={formData.paymentMethod === 'cod'}
                    onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                    className="accent-burnt-orange"
                  />
                  <div>
                    <span className="font-medium">Cash on Delivery</span>
                    <p className="text-metallic-grey text-sm">Pay when you receive your order</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 border border-white/20 cursor-pointer hover:border-burnt-orange transition-colors">
                  <input 
                    type="radio" 
                    name="payment" 
                    value="card"
                    checked={formData.paymentMethod === 'card'}
                    onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                    className="accent-burnt-orange"
                  />
                  <div>
                    <span className="font-medium">Credit/Debit Card</span>
                    <p className="text-metallic-grey text-sm">Secure online payment</p>
                  </div>
                </label>
              </div>
            </div>
            
            <button 
              type="submit"
              data-testid="place-order-btn"
              disabled={cart.items.length === 0}
              className="w-full bg-burnt-orange hover:bg-burnt-orange-hover disabled:bg-metallic-grey disabled:cursor-not-allowed text-white font-bold py-4 uppercase tracking-wider transition-colors"
            >
              Place Order
            </button>
          </form>
          
          {/* Order Summary */}
          <div>
            <div className="bg-charcoal border border-white/10 p-6 sticky top-24">
              <h2 className="font-heading text-lg uppercase font-bold mb-4">Order Summary</h2>
              {cart.items.length === 0 ? (
                <p className="text-metallic-grey">Your cart is empty</p>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.items.map((item) => (
                      <div key={item.productId} className="flex gap-4">
                        <img src={item.product.images[0]} alt={item.product.name} className="w-16 h-16 object-cover" />
                        <div className="flex-1">
                          <h3 className="text-sm font-medium">{item.product.name}</h3>
                          <p className="text-metallic-grey text-sm">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-bold">{item.product.price * item.quantity} AED</p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-white/10 pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-metallic-grey">Subtotal</span>
                      <span>{cart.total} AED</span>
                    </div>
                    {cart.bundleDiscount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-burnt-orange">Bundle Savings</span>
                        <span className="text-burnt-orange">-{cart.bundleDiscount} AED</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-metallic-grey">Shipping</span>
                      <span className="text-burnt-orange">FREE</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold pt-2 border-t border-white/10">
                      <span>Total</span>
                      <span data-testid="checkout-total">{cart.bundleDiscount ? cart.total - cart.bundleDiscount : cart.total} AED</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main App Component
function App() {
  const [products, setProducts] = useState([]);
  const initCart = useCartStore((state) => state.initCart);
  
  useEffect(() => {
    initCart();
    
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products`);
        const data = await res.json();
        setProducts(data.products);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };
    fetchProducts();
  }, [initCart]);
  
  return (
    <Router>
      <div className="min-h-screen bg-matte-black">
        <Header />
        <CartDrawer />
        <main>
          <Routes>
            <Route path="/" element={<HomePage products={products} />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/category/:category" element={<CategoryPage products={products} />} />
          </Routes>
        </main>
        <Footer />
        <WhatsAppButton />
      </div>
    </Router>
  );
}

export default App;
