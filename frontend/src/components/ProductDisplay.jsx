import React, { useState, useEffect } from 'react';
import {
    ShoppingCart,
    Heart,
    Share2,
    Search,
    Star,
    LogOut,
    Package,
    ArrowRight,
    User,
    Settings,
    ChevronDown,
    Sparkles,
    Laptop,
    Smartphone,
    Headphones,
    Watch,
    Camera,
    Shirt,
    Tag,
    Tv,
    Monitor,
    Check
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './ProductDisplay.css';

const ProductDisplay = () => {
    const navigate = useNavigate();

    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [toastMessage, setToastMessage] = useState('');
    const [addingProductId, setAddingProductId] = useState(null);
    const [addedProductId, setAddedProductId] = useState(null);

    const storedName = localStorage.getItem('userName');
    const userName =
        storedName && storedName !== 'undefined'
            ? storedName
            : 'Guest User';

    const initials = userName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    // ✅ Fetch products
    useEffect(() => {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        fetch('http://localhost:9090/api/products', { headers })
            .then(res => {
                console.log('Products API status:', res.status);
                if (!res.ok) throw new Error(`Server error: ${res.status}`);
                return res.json();
            })
            .then(data => {
                console.log('Products API response:', data);
                // Handle various response shapes from Spring
                let productList = [];
                if (Array.isArray(data)) {
                    productList = data;
                } else if (data && Array.isArray(data.content)) {
                    productList = data.content; // Spring Page<T>
                } else if (data && Array.isArray(data.value)) {
                    productList = data.value;
                } else if (data && data._embedded) {
                    // Spring HATEOAS
                    const firstKey = Object.keys(data._embedded)[0];
                    productList = data._embedded[firstKey] || [];
                }
                console.log(`Loaded ${productList.length} products`);
                setProducts(productList);
                setLoading(false);
            })
            .catch(err => {
                console.error('Products fetch error:', err);
                setError(err.message);
                setLoading(false);
            });
    }, []);

    const categories = [
        'All',
        ...new Set(
            products
                .map(p => {
                    if (!p.category) return null;
                    return typeof p.category === 'string'
                        ? p.category
                        : p.category.name;
                })
                .filter(Boolean)
        )
    ];

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase());

        const productCategory =
            !product.category
                ? null
                : typeof product.category === 'string'
                    ? product.category
                    : product.category.name;

        const matchesCategory =
            activeCategory === 'All' ||
            productCategory === activeCategory;

        return matchesSearch && matchesCategory;
    });

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userName');
        localStorage.removeItem('userId');
        navigate('/login');
    };

    const handleAddToCart = (productId) => {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            alert('Please login to add items to your cart.');
            navigate('/login');
            return;
        }

        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const params = new URLSearchParams();
        params.append('userId', userId);
        params.append('productId', productId);
        params.append('quantity', 1);

        setAddingProductId(productId);

        fetch('http://localhost:9090/api/cart/add', {
            method: 'POST',
            headers,
            body: params
        })
            .then(async res => {
                setAddingProductId(null);
                if (res.ok) {
                    setAddedProductId(productId);
                    setToastMessage('Product successfully added to cart!');
                    setTimeout(() => {
                        setAddedProductId(null);
                        setToastMessage('');
                    }, 3000);
                } else {
                    const errorText = await res.text();
                    setToastMessage(`Failed to add: ${errorText}`);
                    setTimeout(() => setToastMessage(''), 3000);
                }
            })
            .catch(err => {
                setAddingProductId(null);
                console.error('Error adding to cart:', err);
                setToastMessage('Network error. Please try again.');
                setTimeout(() => setToastMessage(''), 3000);
            });
    };

    // ✅ Safe image resolver
    const getImageUrl = (product) => {
        if (product.image) return product.image;

        if (product.images && product.images.length > 0) {
            return product.images[0].imageUrl;
        }

        return null;
    };

    // ✅ Resolve category icon
    const getCategoryIcon = (categoryName) => {
        if (!categoryName || categoryName === 'All') return <Package size={16} />;
        const name = categoryName.toLowerCase();
        if (name.includes('laptop') || name.includes('computer')) return <Laptop size={16} />;
        if (name.includes('phone') || name.includes('mobile')) return <Smartphone size={16} />;
        if (name.includes('headphone') || name.includes('audio')) return <Headphones size={16} />;
        if (name.includes('watch') || name.includes('wearable')) return <Watch size={16} />;
        if (name.includes('camera') || name.includes('photo')) return <Camera size={16} />;
        if (name.includes('shirt') || name.includes('cloth') || name.includes('apparel')) return <Shirt size={16} />;
        if (name.includes('tv') || name.includes('television')) return <Tv size={16} />;
        if (name.includes('monitor') || name.includes('display')) return <Monitor size={16} />;

        return <Tag size={16} />;
    };

    return (
        <div className="products-container">

            {/* NAVBAR */}
            <nav className="products-navbar">
                <div className="nav-logo">
                    <Package size={28} />
                    <span>SavvyStore</span>
                </div>

                <div className="search-bar">
                    <Search size={20} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="nav-actions">
                    <button className="cart-btn" onClick={() => navigate('/cart')}>
                        <ShoppingCart size={22} />
                        <span className="cart-badge">Cart</span>
                    </button>

                    <div className="profile-container">
                        <button
                            className={`profile-btn ${showProfileDropdown ? 'active' : ''}`}
                            onClick={() =>
                                setShowProfileDropdown(!showProfileDropdown)
                            }
                        >
                            <div className="avatar-wrapper">
                                <div className="avatar">{initials}</div>
                                <div className="status-indicator"></div>
                            </div>
                            <span className="user-name">{userName}</span>
                            <ChevronDown size={16} />
                        </button>

                        {showProfileDropdown && (
                            <div className="profile-dropdown">
                                {localStorage.getItem('userRole') === 'ADMIN' && (
                                    <button
                                        className="dropdown-item"
                                        onClick={() => navigate('/admin')}
                                    >
                                        <Settings size={18} />
                                        <span>Admin Dashboard</span>
                                    </button>
                                )}
                                <button
                                    className="dropdown-item"
                                    onClick={() => navigate('/orders')}
                                >
                                    <Package size={18} />
                                    <span>My Orders</span>
                                </button>
                                <button
                                    className="dropdown-item logout"
                                    onClick={handleLogout}
                                >
                                    <LogOut size={18} />
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            {/* HEADER */}
            <header className="products-header">
                <h1>
                    Premium Collection
                    <Sparkles className="heading-icon" size={32} color="#f59e0b" />
                </h1>

                <div className="category-filters">
                    {categories.map(category => (
                        <button
                            key={category}
                            className={`filter-chip ${activeCategory === category ? 'active' : ''}`}
                            onClick={() => setActiveCategory(category)}
                        >
                            <span className="chip-icon-wrapper">{getCategoryIcon(category)}</span>
                            {category}
                        </button>
                    ))}
                </div>
            </header >

            {/* PRODUCTS GRID */}
            < main className="products-grid" >

                {loading && <p>Loading products...</p>}

                {
                    error && (
                        <div className="error-state">
                            <p>Error: {error}</p>
                            <p>Make sure backend is running on port 9090.</p>
                        </div>
                    )
                }

                {
                    !loading && !error &&
                    filteredProducts.map(product => {

                        const imageUrl = getImageUrl(product);

                        return (
                            <div key={product.id} className="product-card">

                                <div className="product-image-container">
                                    {imageUrl ? (
                                        <img
                                            src={imageUrl}
                                            alt={product.name}
                                            loading="lazy"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src =
                                                    "https://via.placeholder.com/300x200?text=No+Image";
                                            }}
                                        />
                                    ) : (
                                        <div className="no-image">
                                            <Package size={48} />
                                        </div>
                                    )}

                                    <div className="product-overlay">
                                        <button className="overlay-btn" title="Add to Wishlist">
                                            <Heart size={20} />
                                        </button>
                                        <button className="overlay-btn" title="Share">
                                            <Share2 size={20} />
                                        </button>
                                    </div>

                                    <div className="image-badge">
                                        {product.category
                                            ? (typeof product.category === 'string' ? product.category : product.category.name)
                                            : 'Featured'}
                                    </div>
                                </div>

                                <div className="product-info">
                                    <div className="product-top">
                                        <span className="product-category" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                            {getCategoryIcon(
                                                product.category
                                                    ? (typeof product.category === 'string' ? product.category : product.category.name)
                                                    : 'General'
                                            )}
                                            {product.category
                                                ? (typeof product.category === 'string' ? product.category : product.category.name)
                                                : 'General'}
                                        </span>
                                        <div className="product-rating">
                                            <Star size={14} fill="#f59e0b" color="#f59e0b" />
                                            <span>4.8</span>
                                        </div>
                                    </div>

                                    <h3 className="product-name">{product.name}</h3>
                                    <p className="product-desc">{product.description || "No description available for this beautiful premium product."}</p>

                                    <div className="product-attributes">
                                        <span className="attr-badge">
                                            <Package size={12} /> {product.brand || 'Savvy Brand'}
                                        </span>
                                        <span className="attr-badge" style={{ color: '#10b981', borderColor: '#bbf7d0', backgroundColor: '#f0fdf4' }}>
                                            In Stock
                                        </span>
                                    </div>

                                    <div className="product-footer">
                                        <span className="product-price">
                                            <span className="currency-symbol">₹</span>
                                            {product.price
                                                ? Number(product.price).toFixed(2)
                                                : '—'}
                                        </span>

                                        <button
                                            className={`add-to-cart-btn ${addedProductId === product.id ? 'added' : ''} ${addingProductId === product.id ? 'adding' : ''}`}
                                            onClick={() => handleAddToCart(product.id)}
                                            disabled={addingProductId === product.id}
                                        >
                                            {addedProductId === product.id ? (
                                                <>
                                                    <Check size={16} /> Added
                                                </>
                                            ) : addingProductId === product.id ? (
                                                <>
                                                    <span className="btn-spinner"></span> Adding
                                                </>
                                            ) : (
                                                <>
                                                    <ShoppingCart size={16} /> Add
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                }
            </main >

            {!loading && filteredProducts.length === 0 && (
                <div className="no-results">
                    <Search size={48} />
                    <h3>No products found</h3>
                </div>
            )}

            {
                toastMessage && (
                    <div className="toast-notification">
                        <ShoppingCart size={20} />
                        <span>{toastMessage}</span>
                    </div>
                )
            }
        </div >
    );
};

export default ProductDisplay;