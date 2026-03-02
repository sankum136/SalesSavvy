import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Trash2, Plus, Minus, Package } from 'lucide-react';
import './Cart.css';

const Cart = () => {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [total, setTotal] = useState(0);

    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('token');

    // Make headers reusable
    const getHeaders = () => {
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        return headers;
    };

    const fetchCartItems = async () => {
        if (!userId) {
            navigate('/login');
            return;
        }

        try {
            setLoading(true);
            const res = await fetch(`http://localhost:9090/api/cart/items?userId=${userId}`, {
                headers: getHeaders(),
            });

            if (!res.ok) throw new Error(`Failed to fetch cart: ${res.status}`);

            const data = await res.json();
            setCartItems(data);

            // Also fetch total
            const totalRes = await fetch(`http://localhost:9090/api/cart/total?userId=${userId}`, {
                headers: getHeaders(),
            });
            if (totalRes.ok) {
                const totalData = await totalRes.json();
                setTotal(totalData);
            }
        } catch (err) {
            console.error('Error fetching cart:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCartItems();
    }, [userId]);

    const handleUpdateQuantity = async (productId, currentQuantity, change) => {
        const newQuantity = currentQuantity + change;
        if (newQuantity < 1) return;

        try {
            const formData = new URLSearchParams();
            formData.append('userId', userId);
            formData.append('productId', productId);
            formData.append('quantity', newQuantity);

            const res = await fetch(`http://localhost:9090/api/cart/update`, {
                method: 'GET', // Following backend controller mapping @GetMapping("/update")
                headers: getHeaders()
            });

            // Wait, backed Controller uses @GetMapping("/update") with URL params
            const getRes = await fetch(`http://localhost:9090/api/cart/update?userId=${userId}&productId=${productId}&quantity=${newQuantity}`, {
                method: 'GET',
                headers: getHeaders()
            });

            if (getRes.ok) {
                fetchCartItems(); // refresh cart
            } else {
                alert('Failed to update quantity');
            }
        } catch (err) {
            console.error('Error updating quantity:', err);
            alert('Failed to connect to the server to update quantity.');
        }
    };

    const handleRemoveItem = async (productId) => {
        try {
            // Backend endpoint is @DeleteMapping("/remove") with @RequestParam
            const res = await fetch(`http://localhost:9090/api/cart/remove?userId=${userId}&productId=${productId}`, {
                method: 'DELETE',
                headers: getHeaders()
            });

            if (res.ok) {
                fetchCartItems(); // refresh cart
            } else {
                alert('Failed to remove item');
            }
        } catch (err) {
            console.error('Error removing item:', err);
            alert('Failed to connect to the server to remove item.');
        }
    };

    const getImageUrl = (product) => {
        if (!product) return null;
        if (product.image) return product.image;
        if (product.images && product.images.length > 0) return product.images[0].imageUrl;
        return null;
    };

    const handleCheckout = async () => {
        if (!userId) {
            navigate('/login');
            return;
        }

        try {
            // 1. Create order on the backend
            const res = await fetch(`http://localhost:9090/api/orders/create?userId=${userId}`, {
                method: 'POST',
                headers: getHeaders()
            });

            if (!res.ok) {
                const errorData = await res.text();
                throw new Error(errorData || 'Failed to create order');
            }

            const orderData = await res.json();
            // orderData contains: razorpayOrderId, amount, currency, keyId

            // 2. Open Razorpay Checkout
            const options = {
                key: orderData.keyId,
                amount: orderData.amount * 100, // already handled in backend? No, backend sends total amount, Razorpay expects paise
                currency: orderData.currency,
                name: "Savvy Shop",
                description: "Purchase of items in cart",
                order_id: orderData.razorpayOrderId,
                handler: function (response) {
                    console.log("Payment Success:", response);
                    alert("Payment Successful! Order ID: " + orderData.razorpayOrderId);
                    // You would typically call a backend verify endpoint here
                    navigate('/products');
                },
                prefill: {
                    name: "User Name", // Ideally get from user profile
                    email: "user@example.com",
                    contact: "9999999999"
                },
                theme: {
                    color: "#4f46e5"
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response) {
                console.error("Payment Failed:", response.error);
                alert("Payment Failed: " + response.error.description);
            });
            rzp.open();

        } catch (err) {
            console.error('Payment error:', err);
            alert('Payment failed: ' + err.message);
        }
    };

    if (loading) {
        return <div className="cart-container"><p style={{ padding: '2rem' }}>Loading cart...</p></div>;
    }

    if (error) {
        return (
            <div className="cart-container">
                <button className="back-btn" onClick={() => navigate('/products')}>
                    <ArrowLeft size={20} /> Back to Shop
                </button>
                <div className="empty-cart">
                    <p>Error loading cart: {error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-container">
            <div className="cart-header">
                <div>
                    <button className="back-btn" onClick={() => navigate('/products')}>
                        <ArrowLeft size={18} /> Continue Shopping
                    </button>
                    <h1>Your Shopping Cart</h1>
                </div>
            </div>

            {cartItems.length === 0 ? (
                <div className="empty-cart">
                    <ShoppingCart size={64} color="#d1d5db" />
                    <h2>Your cart is empty</h2>
                    <p>Looks like you haven't added anything to your cart yet.</p>
                    <button className="continue-shopping-btn" onClick={() => navigate('/products')}>
                        Browse Products
                    </button>
                </div>
            ) : (
                <div className="cart-content">
                    <div className="cart-items-section">
                        {cartItems.map((item) => {
                            const imageUrl = getImageUrl(item.product);
                            return (
                                <div key={item.id} className="cart-item">
                                    {imageUrl ? (
                                        <img src={imageUrl} alt={item.product?.name} className="cart-item-image" />
                                    ) : (
                                        <div className="no-image-placeholder">
                                            <Package size={32} />
                                        </div>
                                    )}

                                    <div className="cart-item-details">
                                        <h3 className="cart-item-title">{item.product?.name || 'Unknown Product'}</h3>
                                        <p className="cart-item-price">
                                            ₹{item.product?.price ? Number(item.product.price).toFixed(2) : '—'}
                                        </p>

                                        <div className="cart-item-actions">
                                            <div className="quantity-control">
                                                <button
                                                    className="qty-btn"
                                                    onClick={() => handleUpdateQuantity(item.product.id, item.quantity, -1)}
                                                >
                                                    <Minus size={14} />
                                                </button>
                                                <span className="qty-display">{item.quantity}</span>
                                                <button
                                                    className="qty-btn"
                                                    onClick={() => handleUpdateQuantity(item.product.id, item.quantity, 1)}
                                                >
                                                    <Plus size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        className="remove-btn"
                                        onClick={() => handleRemoveItem(item.product.id)}
                                        title="Remove item"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    <div className="cart-summary">
                        <h2>Order Summary</h2>
                        <div className="summary-row">
                            <span>Items ({cartItems.length})</span>
                            <span>₹{Number(total).toFixed(2)}</span>
                        </div>
                        <div className="summary-row">
                            <span>Shipping</span>
                            <span>Free</span>
                        </div>
                        <div className="summary-row total">
                            <span>Total</span>
                            <span>₹{Number(total).toFixed(2)}</span>
                        </div>

                        <button className="checkout-btn" onClick={handleCheckout}>
                            Pay Now
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Cart;
