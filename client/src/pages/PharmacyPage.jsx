import React, { useState, useEffect } from 'react';
import api from '../api/axios.js';
import Sidebar from '../components/Sidebar.jsx';
import { useCart } from '../context/CartContext.jsx';
import { ShoppingBag, Search, Plus, Minus, ShoppingCart, Star, X, CheckCircle, Package, TrendingUp, Trash2 } from 'lucide-react';

const PharmacyPage = () => {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState('All');
    const [showCart, setShowCart] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const { cart, addToCart, updateQuantity, removeItem, clearCart: clearCartItems } = useCart();

    useEffect(() => {
        fetchMedicines();
    }, [activeCategory]);

    const fetchMedicines = async () => {
        try {
            setLoading(true);
            const params = activeCategory !== 'All' ? `?category=${activeCategory}` : '';
            const { data } = await api.get(`/pharmacy/medicines${params}`);
            setMedicines(data.data);
        } catch (error) {
            console.error('Failed to fetch medicines', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = (medicine) => {
        addToCart(medicine, 1);
    };

    const getCartItemQuantity = (medicineId) => {
        const item = cart.items?.find(item => item.productId === medicineId);
        return item?.quantity || 0;
    };

    const getCartItemId = (medicineId) => {
        const item = cart.items?.find(item => item.productId === medicineId);
        return item?.cartItemId;
    };

    const categories = ['All', 'Pain Relief', 'Cold & Flu', 'Supplements', 'Digestive Health', 'First Aid', 'Personal Care', 'Antibiotics'];

    const filteredMedicines = medicines.filter(med =>
        med.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex h-screen bg-cloud">
            <Sidebar activeItem="Pharmacy" />

            <div className="flex-1 overflow-y-auto">
                {/* Hero Banner */}
                <div className="bg-gradient-hero text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-48 -mt-48"></div>
                    <div className="absolute bottom-0 left-0 w-72 h-72 bg-lime/10 rounded-full blur-3xl -ml-36 -mb-36"></div>

                    <div className="max-w-6xl mx-auto px-6 py-5 relative z-10">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                            <div className="space-y-4">
                                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-pill border border-white/20">
                                    <Package className="w-3.5 h-3.5" />
                                    <span className="text-xs font-medium">Trusted Healthcare Partner</span>
                                </div>
                                <h1 className="text-3xl font-display font-semibold leading-tight">
                                    Your Health,<br />
                                    <span className="text-lime">Delivered.</span>
                                </h1>
                                <p className="text-sm text-white/80 max-w-md">
                                    Trusted medicines delivered fast and safely. Order wellness essentials with confidence.
                                </p>

                                <div className="bg-white/95 backdrop-blur rounded-pill p-1.5 flex items-center gap-2 max-w-md shadow-elevated">
                                    <Search className="w-4 h-4 text-gray-400 ml-3" />
                                    <input
                                        type="text"
                                        placeholder="Search medicines, health products..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="flex-1 bg-transparent border-none outline-none text-text placeholder-gray-400 text-sm"
                                    />
                                    <button className="px-4 py-2 bg-gradient-hero text-white rounded-pill text-sm font-medium hover:shadow-primary transition-all">
                                        Search
                                    </button>
                                </div>
                            </div>

                            <div className="hidden lg:flex items-center justify-center">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-lime/20 rounded-full blur-3xl"></div>
                                    <div className="relative w-64 h-64 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                                        <ShoppingBag className="w-32 h-32 text-white/80" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Category Filters */}
                <div className="max-w-6xl mx-auto px-6 py-6">
                    <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-hide mb-6">
                        {categories.map(category => (
                            <button
                                key={category}
                                onClick={() => setActiveCategory(category)}
                                className={`px-4 py-2 rounded-pill text-sm font-medium whitespace-nowrap transition-all duration-300 ${activeCategory === category
                                    ? 'bg-gradient-hero text-white shadow-primary'
                                    : 'bg-white text-slate hover:bg-sand border border-gray-200 hover:border-primary'
                                    }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-lg text-text font-semibold">Available Medicines</h2>
                            <p className="text-sm text-slate">{filteredMedicines.length} products found</p>
                        </div>
                    </div>

                    {/* Products Grid */}
                    {loading ? (
                        <div className="flex items-center justify-center py-24">
                            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {filteredMedicines.map(medicine => {
                                const quantity = getCartItemQuantity(medicine._id);
                                const cartItemId = getCartItemId(medicine._id);

                                return (
                                    <div
                                        key={medicine._id}
                                        className="bg-white rounded-lg p-4 shadow-apollo border border-gray-100 hover:shadow-elevated hover:border-primary/30 transition-all duration-300 group"
                                    >
                                        <div className="relative mb-3">
                                            {medicine.inStock && (
                                                <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-pill bg-lime/90 text-primary-dark text-xs font-medium">
                                                    <TrendingUp className="w-2.5 h-2.5" />
                                                    In Stock
                                                </span>
                                            )}
                                            <div className="w-full h-36 bg-gradient-soft rounded-lg flex items-center justify-center mb-2 overflow-hidden">
                                                {medicine.image ? (
                                                    <img src={medicine.image} alt={medicine.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                                ) : (
                                                    <ShoppingBag className="w-20 h-20 text-primary/20" />
                                                )}
                                            </div>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-pill bg-primary/10 text-primary text-xs font-medium">
                                                {medicine.category}
                                            </span>
                                        </div>

                                        <div className="space-y-1.5 mb-3">
                                            <h3 className="text-base text-text font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                                                {medicine.name}
                                            </h3>
                                            <p className="text-xs text-slate line-clamp-2">
                                                {medicine.description || 'Quality healthcare product'}
                                            </p>

                                            <div className="flex items-center gap-2">
                                                <div className="flex items-center gap-1">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`w-4 h-4 ${i < Math.floor(medicine.rating || 4)
                                                                ? 'fill-lime text-lime'
                                                                : 'text-gray-300'
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="text-meta text-slate">
                                                    {medicine.rating || 4.0}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                            <div>
                                                <p className="text-heading text-text font-semibold">₹{medicine.price}</p>
                                                <p className="text-meta text-slate">Stock: {medicine.stock}</p>
                                            </div>
                                        </div>

                                        {quantity > 0 ? (
                                            <div className="flex items-center justify-between gap-2 mt-4 bg-gradient-soft rounded-pill p-2">
                                                <button
                                                    onClick={() => {
                                                        if (quantity === 1) {
                                                            // Remove item if quantity would become 0
                                                            removeItem(cartItemId);
                                                        } else {
                                                            // Decrease quantity
                                                            updateQuantity(cartItemId, quantity - 1);
                                                        }
                                                    }}
                                                    className="w-10 h-10 rounded-full bg-white hover:bg-gray-100 flex items-center justify-center transition-colors shadow-soft"
                                                >
                                                    <Minus className="w-4 h-4 text-primary" />
                                                </button>
                                                <span className="font-semibold text-text">{quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(cartItemId, quantity + 1)}
                                                    className="w-10 h-10 rounded-full bg-gradient-hero text-white hover:shadow-primary flex items-center justify-center transition-all"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex justify-center mt-4">
                                                <button
                                                    onClick={() => handleAddToCart(medicine)}
                                                    disabled={!medicine.inStock}
                                                    className="px-4 py-2 border border-primary text-primary font-medium text-sm flex items-center gap-2 transition-colors hover:bg-primary hover:text-white disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
                                                >
                                                    <ShoppingCart className="w-4 h-4" />
                                                    {medicine.inStock ? 'Add to Cart' : 'Out of Stock'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {filteredMedicines.length === 0 && !loading && (
                        <div className="text-center py-24">
                            <div className="w-24 h-24 rounded-full bg-gray-100 mx-auto mb-4 flex items-center justify-center">
                                <ShoppingBag className="w-12 h-12 text-gray-400" />
                            </div>
                            <h3 className="text-title text-text font-medium mb-2">No medicines found</h3>
                            <p className="text-body text-slate">Try adjusting your search or filters</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Floating Cart Button */}
            {cart.itemCount > 0 && (
                <button
                    onClick={() => setShowCart(true)}
                    className="fixed bottom-6 right-6 px-6 py-4 bg-gradient-hero text-white rounded-pill font-semibold shadow-elevated hover:shadow-hover transition-all flex items-center gap-3 group"
                >
                    <div className="relative">
                        <ShoppingCart className="w-6 h-6" />
                        <span className="absolute -top-2 -right-2 w-5 h-5 bg-lime text-primary-dark rounded-full flex items-center justify-center text-xs font-bold">
                            {cart.itemCount}
                        </span>
                    </div>
                    <span>View Cart</span>
                    <span className="font-mono">₹{cart.total?.toFixed(2)}</span>
                </button>
            )}

            {/* Cart Drawer */}
            {showCart && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-large max-w-2xl w-full max-h-[80vh] overflow-hidden shadow-elevated">
                        <div className="bg-gradient-hero text-white p-6 flex items-center justify-between">
                            <div className="flex-1">
                                <h2 className="text-heading font-semibold">Your Cart</h2>
                                <p className="text-white/80">{cart.itemCount} items</p>
                            </div>
                            <button onClick={() => setShowCart(false)} className="text-white/70 hover:text-white">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto max-h-96">
                            {cart.items?.map((item) => (
                                <div key={item.cartItemId} className="flex items-center gap-4 p-4 bg-gray-50 rounded-card mb-3">
                                    <div className="w-16 h-16 bg-white rounded-card flex items-center justify-center flex-shrink-0 overflow-hidden">
                                        {item.imageUrl ? (
                                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <ShoppingBag className="w-8 h-8 text-primary/30" />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-body font-semibold text-text">{item.name}</h4>
                                        <p className="text-body font-semibold text-primary mt-1">₹{item.price} each</p>
                                        {item.priceChanged && (
                                            <p className="text-xs text-orange-600">Price updated to ₹{item.currentPrice}</p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => {
                                                if (item.quantity === 1) {
                                                    // Remove item if quantity would become 0
                                                    removeItem(item.cartItemId);
                                                } else {
                                                    // Decrease quantity
                                                    updateQuantity(item.cartItemId, item.quantity - 1);
                                                }
                                            }}
                                            className="w-8 h-8 rounded-full bg-white hover:bg-gray-100 flex items-center justify-center shadow-soft"
                                        >
                                            <Minus className="w-4 h-4" />
                                        </button>
                                        <span className="w-8 text-center font-semibold">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                                            className="w-8 h-8 rounded-full bg-primary text-white hover:bg-primary-dark flex items-center justify-center shadow-soft"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="text-right flex flex-col gap-2">
                                        <p className="text-title font-semibold text-text">₹{item.subtotal?.toFixed(2)}</p>
                                        <button
                                            onClick={() => removeItem(item.cartItemId)}
                                            className="text-red-500 hover:text-red-700 text-sm"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-6 border-t border-gray-200 bg-gradient-soft">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-body text-slate">Subtotal</span>
                                <span className="text-body font-semibold text-text">₹{cart.subtotal?.toFixed(2)}</span>
                            </div>
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-body text-slate">Delivery Charges</span>
                                <span className="text-body font-semibold text-text">
                                    {cart.deliveryCharges === 0 ? 'FREE' : `₹${cart.deliveryCharges}`}
                                </span>
                            </div>
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                                <span className="text-heading font-semibold text-text">Total</span>
                                <span className="text-heading font-semibold text-primary">₹{cart.total?.toFixed(2)}</span>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => {
                                        if (confirm('Are you sure you want to clear your cart?')) {
                                            clearCartItems();
                                            setShowCart(false);
                                        }
                                    }}
                                    className="flex-1 px-4 py-3 bg-white text-red-600 border border-red-600 rounded-pill font-semibold hover:bg-red-50 transition-all"
                                >
                                    Clear Cart
                                </button>
                                <button className="flex-1 px-6 py-3 bg-gradient-hero text-white rounded-pill font-semibold hover:shadow-primary transition-all flex items-center justify-center gap-2">
                                    <CheckCircle className="w-5 h-5" />
                                    Proceed to Checkout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PharmacyPage;
