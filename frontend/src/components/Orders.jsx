import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Package, Calendar, CreditCard, ChevronRight } from 'lucide-react';
import './Orders.css';

const Orders = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchOrders = async () => {
            if (!userId) {
                navigate('/login');
                return;
            }

            try {
                setLoading(true);
                const response = await fetch(`http://localhost:9090/api/orders/user?userId=${userId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    throw new Error('Failed to fetch orders');
                }

                const data = await response.json();
                // Sort orders by date descending if possible
                setOrders(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
            } catch (err) {
                console.error('Error fetching orders:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [userId, token, navigate]);

    if (loading) {
        return (
            <div className="orders-container">
                <div className="loading-state">
                    <p>Loading your orders...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="orders-container">
            <header className="orders-header">
                <div>
                    <Link to="/products" className="back-to-shop">
                        <ArrowLeft size={18} />
                        Back to Shop
                    </Link>
                    <h1>My Orders</h1>
                </div>
            </header>

            {orders.length === 0 ? (
                <div className="no-orders">
                    <Package size={64} color="#d1d5db" style={{ marginBottom: '1.5rem' }} />
                    <h2>No orders yet</h2>
                    <p>You haven't placed any orders yet. Start shopping to see your orders here!</p>
                    <Link to="/products" className="browse-btn">
                        Browse Products
                    </Link>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map((order) => (
                        <div key={order.orderId} className="order-card">
                            <div className="order-card-header">
                                <div className="order-meta">
                                    <div className="meta-item">
                                        <span className="meta-label">Order ID</span>
                                        <span className="meta-value">#{order.orderId.slice(-8).toUpperCase()}</span>
                                    </div>
                                    <div className="meta-item">
                                        <span className="meta-label">Date Placed</span>
                                        <span className="meta-value">
                                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </span>
                                    </div>
                                    <div className="meta-item">
                                        <span className="meta-label">Total Amount</span>
                                        <span className="meta-value">₹{Number(order.totalAmount).toFixed(2)}</span>
                                    </div>
                                </div>
                                <div className={`status-badge status-${order.status.toLowerCase()}`}>
                                    {order.status}
                                </div>
                            </div>

                            <div className="order-items-list">
                                {order.orderItems && order.orderItems.map((item, idx) => (
                                    <div key={idx} className="order-item-row">
                                        <div className="order-item-image">
                                            <Package size={24} />
                                        </div>
                                        <div className="order-item-info">
                                            <h4>Product ID: {item.productId}</h4>
                                            <p>Quantity: {item.quantity} × ₹{Number(item.pricePerUnit).toFixed(2)}</p>
                                        </div>
                                        <div className="order-item-price">
                                            ₹{Number(item.totalPrice).toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Orders;
