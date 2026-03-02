import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({ users: 0, products: 0, orders: 0 });
    const [products, setProducts] = useState([]);
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Form State for new/edit product
    const [showProductForm, setShowProductForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [productForm, setProductForm] = useState({
        name: '',
        description: '',
        price: '',
        image: '',
        brand: '',
        category: { id: 1 } // Default category
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        const token = localStorage.getItem('token');
        const headers = {
            'Authorization': `Bearer ${token}`
        };
        const baseURL = 'http://localhost:9090';

        try {
            const statsRes = await axios.get(`${baseURL}/api/admin/stats`, { headers });
            const productsRes = await axios.get(`${baseURL}/api/admin/products`, { headers });
            const usersRes = await axios.get(`${baseURL}/api/admin/users`, { headers });
            const ordersRes = await axios.get(`${baseURL}/api/admin/orders`, { headers });

            setStats(statsRes.data);
            setProducts(productsRes.data);
            setUsers(usersRes.data);
            setOrders(ordersRes.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching admin data:', error);
            setLoading(false);
        }
    };

    const handleProductSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };
        const baseURL = 'http://localhost:9090';

        try {
            if (editingProduct) {
                await axios.put(`${baseURL}/api/admin/products/${editingProduct.id}`, productForm, { headers });
            } else {
                await axios.post(`${baseURL}/api/admin/products`, productForm, { headers });
            }
            setShowProductForm(false);
            setEditingProduct(null);
            fetchData();
        } catch (error) {
            console.error('Error saving product:', error);
        }
    };

    const deleteProduct = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            const token = localStorage.getItem('token');
            const headers = { 'Authorization': `Bearer ${token}` };
            const baseURL = 'http://localhost:9090';

            try {
                await axios.delete(`${baseURL}/api/admin/products/${id}`, { headers });
                fetchData();
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
    };

    if (loading) return <div className="admin-loading">Loading Dashboard...</div>;

    return (
        <div className="admin-dashboard">
            <aside className="admin-sidebar">
                <div className="admin-logo">
                    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '10px' }}>
                        <rect width="32" height="32" rx="8" fill="url(#admin-logo-grad)" />
                        <path d="M10 16L14 20L22 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        <defs>
                            <linearGradient id="admin-logo-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#818CF8" />
                                <stop offset="1" stopColor="#C084FC" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <span>SAVVY ADMIN</span>
                </div>
                <nav className="admin-nav">
                    <div className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
                        <span className="nav-icon">📊</span> Overview
                    </div>
                    <div className={`nav-item ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>
                        <span className="nav-icon">📦</span> Products
                    </div>
                    <div className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
                        <span className="nav-icon">📜</span> Orders
                    </div>
                    <div className={`nav-item ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
                        <span className="nav-icon">👥</span> Users
                    </div>
                </nav>
            </aside>

            <main className="admin-main">
                <header className="admin-header">
                    <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Dashboard</h1>
                    <p>Manage your store data and performance here.</p>
                </header>

                {activeTab === 'overview' && (
                    <div className="overview-section">
                        <div className="stats-grid">
                            <div className="stat-card">
                                <span className="stat-label">Total Users</span>
                                <span className="stat-value">{stats.users}</span>
                            </div>
                            <div className="stat-card">
                                <span className="stat-label">Total Products</span>
                                <span className="stat-value">{stats.products}</span>
                            </div>
                            <div className="stat-card">
                                <span className="stat-label">Total Orders</span>
                                <span className="stat-value">{stats.orders}</span>
                            </div>
                        </div>

                        <div className="admin-section">
                            <div className="section-header">
                                <h2>Recent Orders</h2>
                            </div>
                            <div className="admin-table-container">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Order ID</th>
                                            <th>Customer</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.slice(-5).reverse().map(order => (
                                            <tr key={order.id}>
                                                <td>#{order.id}</td>
                                                <td>{order.user?.name || 'Guest'}</td>
                                                <td>₹{order.totalAmount}</td>
                                                <td>{order.status}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'products' && (
                    <div className="admin-section">
                        <div className="section-header">
                            <h2>Inventory</h2>
                            <button className="btn-add" onClick={() => {
                                setEditingProduct(null);
                                setProductForm({ name: '', description: '', price: '', image: '', brand: '', category: { id: 1 } });
                                setShowProductForm(true);
                            }}>+ Add Product</button>
                        </div>

                        {showProductForm ? (
                            <form className="admin-form" onSubmit={handleProductSubmit}>
                                <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                                <div className="form-group">
                                    <label>Product Name</label>
                                    <input type="text" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>Price</label>
                                    <input type="number" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>Brand</label>
                                    <input type="text" value={productForm.brand} onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Image URL</label>
                                    <input type="text" value={productForm.image} onChange={(e) => setProductForm({ ...productForm, image: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
                                </div>
                                <div className="admin-form-actions">
                                    <button type="submit" className="btn-add">Save Product</button>
                                    <button type="button" className="btn-delete" style={{ marginLeft: '1rem' }} onClick={() => setShowProductForm(false)}>Cancel</button>
                                </div>
                            </form>
                        ) : (
                            <div className="admin-table-container">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Image</th>
                                            <th>Name</th>
                                            <th>Brand</th>
                                            <th>Price</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.map(product => (
                                            <tr key={product.id}>
                                                <td><img src={product.image} alt={product.name} style={{ width: '40px', borderRadius: '4px' }} /></td>
                                                <td>{product.name}</td>
                                                <td>{product.brand}</td>
                                                <td>₹{product.price}</td>
                                                <td>
                                                    <button className="btn-edit" onClick={() => {
                                                        setEditingProduct(product);
                                                        setProductForm(product);
                                                        setShowProductForm(true);
                                                    }}>Edit</button>
                                                    <button className="btn-delete" onClick={() => deleteProduct(product.id)}>Delete</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'users' && (
                    <div className="admin-section">
                        <div className="section-header">
                            <h2>User Management</h2>
                        </div>
                        <div className="admin-table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(user => (
                                        <tr key={user.id}>
                                            <td>#{user.id}</td>
                                            <td>{user.name}</td>
                                            <td>{user.email}</td>
                                            <td>{user.role}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div className="admin-section">
                        <div className="section-header">
                            <h2>All Orders</h2>
                        </div>
                        <div className="admin-table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Date</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(order => (
                                        <tr key={order.id}>
                                            <td>#{order.id}</td>
                                            <td>{order.user?.name}</td>
                                            <td>{new Date(order.orderDate).toLocaleDateString()}</td>
                                            <td>₹{order.totalAmount}</td>
                                            <td>{order.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;
