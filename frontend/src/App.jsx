import { useEffect, useMemo, useState } from "react";
import {
  
  Search,
  ShoppingCart,
  Heart,
  Menu,
  Star,
  Sparkles,
  ChevronDown,
  X,
  Plus,
  Minus,
  Trash2
} from "lucide-react";
import Checkout from "./checkout.jsx";
import Auth from "./Auth.jsx";

const API =
  import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const money = n =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(n) || 0);

export default function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [authUser, setAuthUser] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem("ss_user") || "null");
  } catch {
    return null;
  }
});

const [showAuth, setShowAuth] = useState(false);
const [authToken, setAuthToken] = useState(
  () => localStorage.getItem("ss_token") || ""
);

const handleAuthSuccess = (data) => {
  localStorage.setItem("ss_token", data.token);
  localStorage.setItem("ss_user", JSON.stringify(data.user));

  setAuthToken(data.token);
  setAuthUser(data.user);
  setShowAuth(false);
};
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ss_cart") || "[]");
      return Array.isArray(saved)
        ? saved.map(item => ({
            ...item,
            quantity: Math.max(1, Number(item.quantity) || 1)
          }))
        : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
const [myOrders, setMyOrders] = useState([]);
const [ordersLoading, setOrdersLoading] = useState(false);
const [ordersError, setOrdersError] = useState("");
const [showAdmin, setShowAdmin] = useState(false);
const [adminOrders, setAdminOrders] = useState([]);
const [adminLoading, setAdminLoading] = useState(false);
const [adminError, setAdminError] = useState("");
const [updatingOrderId, setUpdatingOrderId] = useState("");
const [showProductsAdmin, setShowProductsAdmin] = useState(false);
const [adminProducts, setAdminProducts] = useState([]);
const [productLoading, setProductLoading] = useState(false);
const [productError, setProductError] = useState("");
const [showProductForm, setShowProductForm] = useState(false);
const [editingProduct, setEditingProduct] = useState(null);
const [savingProduct, setSavingProduct] = useState(false);
const [productForm, setProductForm] = useState({
  name: "",
  description: "",
  brand: "",
  category: "",
  price: "",
  originalPrice: "",
  discount: "",
  image: "",
  stock: "",
  rating: "",
  tags: "",
  featured: false,
  isActive: true
});
useEffect(() => {
  if (!showOrders || !authToken) return;

  const fetchOrders = async () => {
    setOrdersLoading(true);
    setOrdersError("");

    try {
      const response = await fetch(`${API}/orders/mine`, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch orders");
      }

      setMyOrders(data.orders || []);
    } catch (error) {
      setOrdersError(error.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  fetchOrders();
}, [showOrders, authToken]);

// Fetch all orders for Admin
useEffect(() => {
  if (!showAdmin || !authToken) return;

  const fetchAdminOrders = async () => {
    setAdminLoading(true);
    setAdminError("");

    try {
      const response = await fetch(`${API}/orders/all`, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch all orders");
      }

      setAdminOrders(data.orders || []);
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setAdminLoading(false);
    }
  };

  fetchAdminOrders();
}, [showAdmin, authToken]);




  
  useEffect(() => {
    localStorage.setItem("ss_cart", JSON.stringify(cart));
  }, [cart]);
// Fetch all products for Admin
useEffect(() => {
  if (!showProductsAdmin || !authToken) return;

  const fetchAdminProducts = async () => {
    setProductLoading(true);
    setProductError("");

    try {
      const response = await fetch(`${API}/products/admin/all`, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch products");
      }

      setAdminProducts(data.products || []);
    } catch (error) {
      setProductError(error.message);
    } finally {
      setProductLoading(false);
    }
  };

  fetchAdminProducts();
}, [showProductsAdmin, authToken]);
  useEffect(() => {
    fetch(`${API}/products/categories`)
      .then(r => {
        if (!r.ok) throw new Error("Categories unavailable");
        return r.json();
      })
      .then(setCategories)
      .catch(() => {});

    fetch(`${API}/recommendations?sessionId=shopsphere-demo`)
      .then(r => {
        if (!r.ok) throw new Error("Recommendations unavailable");
        return r.json();
      })
      .then(d => setRecommended(d.products || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    const params = new URLSearchParams({
      q: query,
      category,
      sort,
      page: String(page),
      limit: "24"
    });

    fetch(`${API}/products?${params}`, {
      signal: controller.signal
    })
      .then(async r => {
        if (!r.ok) throw new Error("Could not load catalogue");
        return r.json();
      })
      .then(d => {
        setProducts(d.products || []);
        setTotal(d.total || 0);
        setPages(d.pages || 1);
      })
      .catch(e => {
        if (e.name !== "AbortError") {
          setError(
            "Cannot connect to the API. Start the backend and check MongoDB."
          );
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [query, category, sort, page]);

  const cartCount = useMemo(
    () => cart.reduce((n, item) => n + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total + (Number(item.price) || 0) * item.quantity,
        0
      ),
    [cart]
  );

  const addToCart = product => {
    setCart(old => {
      const found = old.find(item => item._id === product._id);

      if (found) {
        return old.map(item =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...old, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, change) => {
    setCart(old =>
      old
        .map(item =>
          item._id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const removeFromCart = id => {
    setCart(old => old.filter(item => item._id !== id));
  };

  const selectCategory = value => {
  setCategory(value);
  setPage(1);

  setTimeout(() => {
    document
      .getElementById("catalogue")
      ?.scrollIntoView({ behavior: "smooth" });
  }, 100);
};

const toggleWish = id => {
   
    setWishlist(old =>
      old.includes(id)
        ? old.filter(item => item !== id)
        : [...old, id]
    );
  };

  const wishlistProducts = [
    ...products,
    ...recommended
  ].filter(
    (product, index, array) =>
      wishlist.includes(product._id) &&
      array.findIndex(p => p._id === product._id) === index
  );
// Checkout condition
// Order Confirmation Page
if (orderConfirmation) {
  return (
    <div className="confirmation-page">
      <div className="confirmation-card">
        <div className="success-icon">✓</div>

        <h1>Order Placed Successfully!</h1>
        <p>Thank you for shopping with ShopSphere.</p>

        <div className="order-id">
          <span>Order ID</span>
          <strong>{orderConfirmation._id}</strong>
        </div>

        <div className="confirmation-details">
          <div>
            <span>Order Status</span>
            <strong>{orderConfirmation.status || "Placed"}</strong>
          </div>

          <div>
            <span>Payment Method</span>
            <strong>{orderConfirmation.paymentMethod || "COD"}</strong>
          </div>

          <div>
            <span>Total Amount</span>
            <strong>
              ₹{Number(orderConfirmation.totalAmount || 0).toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

        <h3>Delivery Address</h3>
        <p>
          {orderConfirmation.customer?.name}<br />
          {orderConfirmation.deliveryAddress?.address}<br />
          {orderConfirmation.deliveryAddress?.city},{" "}
          {orderConfirmation.deliveryAddress?.state} -{" "}
          {orderConfirmation.deliveryAddress?.pincode}
        </p>

        <button
          className="primary"
          onClick={() => setOrderConfirmation(null)}
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
if (showAuth) {
  return (
    <Auth
      API={API}
      onAuthSuccess={handleAuthSuccess}
      onBack={() => setShowAuth(false)}
    />
  );
}
if (showCheckout) {
  return (
    <Checkout
      cart={cart}
      onBack={() => setShowCheckout(false)}
     
onPlaceOrder={async (form) => {
  try {
    const token = localStorage.getItem("ss_token");

    if (!token) {
      throw new Error("Please log in before placing an order.");
    }

    const orderPayload = {
      customer: {
        name: form.name,
        email: form.email,
        phone: form.phone
      },
      deliveryAddress: {
        address: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pincode
      },
      items: cart.map(item => ({
        productId: item._id,
        quantity: item.quantity
      }))
    };

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    };

    let orderData;

    if (form.paymentMethod === "COD") {
      const response = await fetch(`${API}/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...orderPayload,
          paymentMethod: "COD"
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order could not be placed.");
      }

      orderData = data.order;
    }

    else if (form.paymentMethod === "ONLINE") {
    if (!window.Razorpay) {
  await new Promise((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existingScript) {
      existingScript.addEventListener("load", resolve, { once: true });
      existingScript.addEventListener(
        "error",
        () => reject(new Error("Unable to load Razorpay Checkout.")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = resolve;
    script.onerror = () =>
      reject(new Error("Unable to load Razorpay Checkout."));

    document.body.appendChild(script);
  });
}

      const createResponse = await fetch(`${API}/payments/create-order`, {
        method: "POST",
        headers,
        body: JSON.stringify(orderPayload)
      });

      const paymentData = await createResponse.json();

      if (!createResponse.ok) {
        throw new Error(paymentData.message || "Unable to create payment order.");
      }

      orderData = await new Promise((resolve, reject) => {
        const options = {
          key: paymentData.keyId,
          amount: paymentData.amount,
          currency: paymentData.currency,
          name: "ShopSphere",
          description: "Order Payment",
          order_id: paymentData.razorpayOrderId,

          prefill: {
            name: form.name,
            email: form.email,
            contact: form.phone
          },

          handler: async function (razorpayResponse) {
            try {
              const verifyResponse = await fetch(`${API}/payments/verify`, {
                method: "POST",
                headers,
                body: JSON.stringify(razorpayResponse)
              });

              const verifyData = await verifyResponse.json();

              if (!verifyResponse.ok || !verifyData.verified) {
                throw new Error(
                  verifyData.message || "Payment verification failed."
                );
              }

              resolve(verifyData.order);
            } catch (error) {
              reject(error);
            }
          },

          modal: {
            ondismiss: () => {
              reject(new Error("Payment cancelled. Order not confirmed."));
            }
          },

          theme: {
            color: "#2563eb"
          }
        };

        const razorpay = new window.Razorpay(options);

        razorpay.on("payment.failed", response => {
          reject(new Error(
            response.error?.description || "Payment failed."
          ));
        });

        razorpay.open();
      });
    }

    else {
      throw new Error("Invalid payment method.");
    }

    setCart([]);
    setShowCheckout(false);

    setOrderConfirmation({
      ...orderData,
      customer: orderData.customer,
      deliveryAddress: orderData.deliveryAddress
    });

} catch (error) {
  alert(error.message || "Something went wrong.");
  throw error;
}
}}
    />
  );
}

const updateOrderStatus = async (orderId, newStatus) => {
  setUpdatingOrderId(orderId);
  setAdminError("");

  try {
    const response = await fetch(`${API}/orders/${orderId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({ status: newStatus })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update order status");
    }

    setAdminOrders((currentOrders) =>
      currentOrders.map((order) =>
        order._id === orderId
          ? { ...order, status: newStatus }
          : order
      )
    );

  } catch (error) {
    setAdminError(error.message);
  } finally {
    setUpdatingOrderId("");
  }
};
// Open product form for adding a new product
const handleAddProduct = () => {
  setEditingProduct(null);

  setProductForm({
    name: "",
    description: "",
    brand: "",
    category: "",
    price: "",
    originalPrice: "",
    discount: "",
    image: "",
    stock: "",
    rating: "",
    tags: "",
    featured: false,
    isActive: true
  });

  setShowProductForm(true);
  setProductError("");
};

// Open product form for editing an existing product
const handleEditProduct = (product) => {
  setEditingProduct(product);

  setProductForm({
    name: product.name || "",
    description: product.description || "",
    brand: product.brand || "",
    category: product.category || "",
    price: product.price ?? "",
    originalPrice: product.originalPrice ?? "",
    discount: product.discount ?? "",
    image: product.image || "",
    stock: product.stock ?? "",
    rating: product.rating ?? "",
    tags: Array.isArray(product.tags)
      ? product.tags.join(", ")
      : "",
    featured: product.featured || false,
    isActive: product.isActive !== false
  });

  setShowProductForm(true);
  setProductError("");
};

// Delete product
const handleDeleteProduct = async (productId) => {
  const confirmed = window.confirm("Are you sure you want to delete this product?");
  if (!confirmed) return;

  try {
    setProductError("");

    const response = await fetch(`${API}/products/${productId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${authToken}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to delete product");
    }

    setAdminProducts(currentProducts =>
      currentProducts.filter(product => product._id !== productId)
    );
  } catch (error) {
    setProductError(error.message);
  }
};
// Save new or edited product
const handleSaveProduct = async (productData) => {
  setSavingProduct(true);
  setProductError("");

  try {
    const isEditing = Boolean(editingProduct);

    const response = await fetch(
      isEditing
        ? `${API}/products/${editingProduct._id}`
        : `${API}/products`,
      {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`
        },
       body: JSON.stringify({
  ...productData,
  price: Number(productData.price),
  originalPrice: productData.originalPrice === ""
    ? undefined
    : Number(productData.originalPrice),
  discount: Number(productData.discount || 0),
  stock: Number(productData.stock || 0),
  rating: Number(productData.rating || 0),
  tags: typeof productData.tags === "string"
    ? productData.tags.split(",").map(tag => tag.trim()).filter(Boolean)
    : productData.tags
})
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to save product");
    }

   const refreshResponse = await fetch(`${API}/products/admin/all`, {
  headers: {
    Authorization: `Bearer ${authToken}`
  }
});

const refreshData = await refreshResponse.json();

if (!refreshResponse.ok) {
  throw new Error(refreshData.message || "Unable to refresh products");
}

setAdminProducts(refreshData.products || []);

    setShowProductForm(false);
    setEditingProduct(null);
    setShowProductsAdmin(true);

  } catch (error) {
    setProductError(error.message);
  } finally {
    setSavingProduct(false);
  }
};
  return (
    <div>
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">S</span> ShopSphere
        </div>

        <div className="search">
          <Search size={19} />
          <input
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search for products, brands and more"
          />
        </div>

        <button
          className="icon-btn"
          aria-label="Wishlist"
          onClick={() => setShowWishlist(true)}
        >
          <Heart />
          <span>Wishlist ({wishlist.length})</span>
        </button>
<button
  className="icon-btn"
  onClick={() => {
    if (authUser) {
      setShowOrders(true);
      setShowWishlist(false);
      setShowCart(false);
    } else {
      setShowAuth(true);
    }
  }}
>
  <span>My Orders</span>
</button>

{authUser?.role === "admin" && (
  <button
    className="icon-btn"
 onClick={() => {
  setShowAdmin(true);
  setShowProductsAdmin(true);
  setShowOrders(false);
  setShowCart(false);
}}
  >
    Admin Panel
  </button>
)}

<button
  className="icon-btn"
  onClick={() => {
    if (authUser) {
      localStorage.removeItem("ss_token");
      localStorage.removeItem("ss_user");
      setAuthUser(null);
      setAuthToken("");
    } else {
      setShowAuth(true);
    }
  }}
>
  {authUser ? "Logout" : "Login"}
</button>

        <button
          className="cart-btn"
          onClick={() => setShowCart(true)}
        >
          <ShoppingCart />
          Cart <b>{cartCount}</b>
        </button>
      </header>


       
<nav className="category-nav">
  <button
    className={!category ? "active" : ""}
    onClick={() => selectCategory("")}
  >
    <Menu size={16} /> All
  </button>

  {categories.map(c => (
    <button
      key={c}
      className={category === c ? "active" : ""}
      onClick={() => selectCategory(c)}
    >
      {c}
    </button>
  ))}
</nav>


      <main>
        {showAdmin && (
  <section className="section orders-section">
    <div className="section-head">
      <div>
        <span className="eyebrow">SHOP MANAGEMENT</span>
        <h2>Admin Panel</h2>
        <p>Manage customer orders and update their status.</p>
      </div>

      <button
        className="add-btn"
        onClick={() => setShowAdmin(false)}
      >
        Back to Shopping
      </button>
    </div>

    {adminLoading ? (
      <div className="loading">Loading all orders...</div>
    ) : adminError ? (
      <div className="notice">{adminError}</div>
    ) : adminOrders.length === 0 ? (
      <div className="loading">No orders found.</div>
    ) : (
      <div className="orders-list">
        {adminOrders.map((order) => (
          <div className="order-card" key={order._id}>
            <div className="order-card-head">
              <div>
                <strong>Order #{order._id.slice(-8)}</strong>
              <p>Customer: {order.customer?.name || order.user?.name || "Unknown"}</p>
                <p>Email: {order.customer?.email || order.user?.email || "Not available"}</p>
                <p>
                  Date: {new Date(order.createdAt).toLocaleDateString()}
                </p>
                <p>Phone: {order.customer?.phone || "Not available"}</p>

<p>Payment: {order.paymentMethod}</p>

<p>Total Amount: ₹{order.totalAmount}</p>

<p>
  Delivery Address: {order.deliveryAddress?.address},{" "}
  {order.deliveryAddress?.city}, {order.deliveryAddress?.state} -{" "}
  {order.deliveryAddress?.pincode}
</p>

<strong>Ordered Items:</strong>

{order.items?.map((item, index) => (
  <p key={index}>
    {item.name} × {item.quantity} = ₹{item.price * item.quantity}
  </p>
))}
              </div>

              <div>
                <span className="order-status">{order.status}</span>

                <select
                  value={order.status}
                  disabled={updatingOrderId === order._id}
                  onChange={(e) =>
                    updateOrderStatus(order._id, e.target.value)
                  }
                >
                  <option value="Placed">Placed</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </section>
)}

{showAdmin && showProductsAdmin && (
  <section className="section admin-products">
    <div className="admin-products-header">
      <div>
        <span className="eyebrow">SHOP MANAGEMENT</span>
        <h2>Manage Products</h2>
        <p>Add, edit or remove products from your store.</p>
      </div>

      <button
        className="add-btn"
        onClick={handleAddProduct}
      >
        + Add Product
      </button>
    </div>

    {productError && (
      <div className="notice">{productError}</div>
    )}

    {showProductForm && (
      <form
        className="admin-product-form"
        onSubmit={(e) => {
          e.preventDefault();
          handleSaveProduct(productForm);
        }}
      >
        <h3>{editingProduct ? "Edit Product" : "Add New Product"}</h3>

        <input
          placeholder="Product Name"
          value={productForm.name}
          onChange={e => setProductForm({
            ...productForm, name: e.target.value
          })}
          required
        />

        <textarea
          placeholder="Product Description"
          value={productForm.description}
          onChange={e => setProductForm({
            ...productForm, description: e.target.value
          })}
        />

        <input
          placeholder="Brand"
          value={productForm.brand}
          onChange={e => setProductForm({
            ...productForm, brand: e.target.value
          })}
        />

        <input
          placeholder="Category"
          value={productForm.category}
          onChange={e => setProductForm({
            ...productForm, category: e.target.value
          })}
          required
        />

        <input
          type="number"
          placeholder="Price"
          min="0"
          step="0.01"
          value={productForm.price}
          onChange={e => setProductForm({
            ...productForm, price: e.target.value
          })}
          required
        />

        <input
          type="number"
          placeholder="Original Price"
          min="0"
          step="0.01"
          value={productForm.originalPrice}
          onChange={e => setProductForm({
            ...productForm, originalPrice: e.target.value
          })}
        />

        <input
          type="number"
          placeholder="Discount (%)"
          min="0"
          max="100"
          value={productForm.discount}
          onChange={e => setProductForm({
            ...productForm, discount: e.target.value
          })}
        />

        <input
          placeholder="Product Image URL"
          value={productForm.image}
          onChange={e => setProductForm({
            ...productForm, image: e.target.value
          })}
        />

        <input
          type="number"
          placeholder="Stock Quantity"
          min="0"
          step="1"
          value={productForm.stock}
          onChange={e => setProductForm({
            ...productForm, stock: e.target.value
          })}
        />

        <input
          type="number"
          placeholder="Rating (0-5)"
          min="0"
          max="5"
          step="0.1"
          value={productForm.rating}
          onChange={e => setProductForm({
            ...productForm, rating: e.target.value
          })}
        />

        <input
          placeholder="Tags (comma separated)"
          value={productForm.tags}
          onChange={e => setProductForm({
            ...productForm, tags: e.target.value
          })}
        />

        <label>
          <input
            type="checkbox"
            checked={productForm.featured}
            onChange={e => setProductForm({
              ...productForm, featured: e.target.checked
            })}
          />
          Featured Product
        </label>

        <label>
          <input
            type="checkbox"
            checked={productForm.isActive}
            onChange={e => setProductForm({
              ...productForm, isActive: e.target.checked
            })}
          />
          Active Product
        </label>

        <button
          type="submit"
          className="add-btn"
          disabled={savingProduct}
        >
          {savingProduct
            ? "Saving..."
            : editingProduct
              ? "Update Product"
              : "Add Product"}
        </button>

        <button
          type="button"
          onClick={() => {
            setShowProductForm(false);
            setEditingProduct(null);
            setProductError("");
          }}
        >
          Cancel
        </button>
      </form>
    )}

    {productLoading ? (
      <div className="loading">Loading products...</div>
    ) : adminProducts.length === 0 ? (
      <div className="loading">No products found.</div>
    ) : (
      <div className="admin-products-grid">
        {adminProducts.map(product => (
          <div className="admin-product-card" key={product._id}>
            <img
              src={product.image || "https://placehold.co/300x200?text=Product"}
              alt={product.name}
            />

            <h3>{product.name}</h3>
            <p>{money(product.price)}</p>
            <p>Category: {product.category}</p>
            <p>Stock: {product.stock}</p>
            <p>Status: {product.isActive ? "Active" : "Inactive"}</p>

            <div className="admin-product-actions">
              <button
                type="button"
                onClick={() => handleEditProduct(product)}
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDeleteProduct(product._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </section>
)}

        {showOrders && (
  <section className="section orders-section">
    <div className="section-head">
      <div>
        <span className="eyebrow">YOUR ACCOUNT</span>
        <h2>My Orders</h2>
        <p>Track your recent purchases</p>
      </div>

      <button
        className="add-btn"
        onClick={() => setShowOrders(false)}
      >
        Continue Shopping
      </button>
    </div>

    {ordersLoading ? (
      <div className="loading">Loading your orders...</div>
    ) : ordersError ? (
      <div className="notice">{ordersError}</div>
    ) : myOrders.length === 0 ? (
      <div className="loading">
        You haven't placed any orders yet.
      </div>
    ) : (
      <div className="orders-list">
        {myOrders.map(order => (
          <div className="order-card" key={order._id}>
            <div className="order-card-header">
              <div>
                <small>ORDER ID</small>
                <strong>{order._id}</strong>
              </div>

              <span className="order-status">
                {order.status || "Placed"}
              </span>
            </div>

            <div className="order-card-details">
              <p>
                <strong>Order Date:</strong>{" "}
                {new Date(order.createdAt).toLocaleDateString("en-IN")}
              </p>

              <p>
                <strong>Payment:</strong> {order.paymentMethod}
              </p>

              <p>
                <strong>Total:</strong> {money(order.totalAmount)}
              </p>
            </div>

            <div className="order-products">
              {order.items?.map((item, index) => (
                <p key={index}>
                  {item.name} × {item.quantity}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
    )}
  </section>
)}
        <section className="hero">
          <div>
            <span className="eyebrow">
              THE BIG SHOPPING DESTINATION
            </span>

            <h1>
              Find what you
              <br />
              <em>love.</em>
            </h1>

            <p>
              Discover everyday essentials, tech, fashion and more
              — all in one place.
            </p>

            <button
              className="primary"
              onClick={() =>
                document
                  .getElementById("catalogue")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Explore products <span>→</span>
            </button>
          </div>

          <div className="hero-art">
            <div className="orb orb-one"></div>
            <div className="orb orb-two"></div>

            <div className="hero-card">
              <span>SHOP THE</span>
              <strong>
                NEW
                <br />
                SEASON
              </strong>
              <small>Fresh finds. Great prices.</small>
            </div>
          </div>
        </section>

        <section className="benefits">
          <div>
            🚚 <span><b>Fast delivery</b><small>Across India</small></span>
          </div>
          <div>
            🔒 <span><b>Secure checkout</b><small>Protected payments</small></span>
          </div>
          <div>
            ↩️ <span><b>Easy returns</b><small>On eligible products</small></span>
          </div>
          <div>
            ✨ <span><b>Personal picks</b><small>Recommendations for you</small></span>
          </div>
        </section>

        {recommended.length > 0 && (
          <section className="section">
            <div className="section-head">
              <div>
                <span className="eyebrow">CURATED FOR YOU</span>
                <h2>
                  <Sparkles size={22} /> Recommended picks
                </h2>
              </div>
            </div>

            <div className="mini-grid">
              {recommended.slice(0, 4).map(p => (
                <ProductCard
                  key={p._id}
                  p={p}
                  add={addToCart}
                  wished={wishlist.includes(p._id)}
                  wish={toggleWish}
                  onSelect={setSelectedProduct}
                />
              ))}
            </div>
          </section>
        )}

        <section className="section" id="catalogue">
          <div className="section-head">
            <div>
              <span className="eyebrow">EXPLORE THE COLLECTION</span>
              <h2>Shop all products</h2>
              <p>{total.toLocaleString("en-IN")} products to discover</p>
            </div>

            <label className="sort">
              Sort by
              <select
                value={sort}
                onChange={e => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="newest">Newest</option>
                <option value="price_low">Price: low to high</option>
                <option value="price_high">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
              <ChevronDown size={15} />
            </label>
          </div>

          {error && <div className="notice">{error}</div>}

          {loading ? (
            <div className="loading">
              Loading ShopSphere catalogue…
            </div>
          ) : (
            <div className="product-grid">
              {products.map(p => (
                <ProductCard
                  key={p._id}
                  p={p}
                  add={addToCart}
                  wished={wishlist.includes(p._id)}
                  wish={toggleWish}
                  onSelect={setSelectedProduct}
                />
              ))}
            </div>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="loading">
              No products found. Try another search.
            </div>
          )}

          <div className="pagination">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {Math.max(pages, 1)}
            </span>

            <button
              disabled={page >= pages}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </button>
          </div>
        </section>
      </main>

      <footer>
        <div className="brand">
          <span className="brand-mark">S</span> ShopSphere
        </div>
        <p>Discover more. Shop smarter.</p>
        <small>
          Educational demo marketplace · Product data and prices are illustrative.
        </small>
      </footer>

      {/* CART DRAWER */}
      {showCart && (
        <div
          className="modal-overlay"
          onClick={() => setShowCart(false)}
        >
          <div
            className="cart-drawer"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>Shopping Cart ({cartCount})</h2>
              <button
                onClick={() => setShowCart(false)}
                aria-label="Close cart"
              >
                <X />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-state">
                <ShoppingCart size={42} />
                <h3>Your cart is empty</h3>
                <p>Add some products to get started.</p>
                <button
                  className="add-btn"
                  onClick={() => setShowCart(false)}
                >
                  Continue shopping
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map(item => (
                    <div className="cart-item" key={item._id}>
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={e => {
                          e.currentTarget.src =
                            "https://placehold.co/150x150?text=Product";
                        }}
                      />

                      <div className="cart-item-info">
                        <h3>{item.name}</h3>
                        <p>{money(item.price)}</p>

                        <div className="quantity-controls">
                          <button
                            onClick={() =>
                              updateQuantity(item._id, -1)
                            }
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() =>
                              updateQuantity(item._id, 1)
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>

                      <button
                        className="remove-btn"
                        onClick={() => removeFromCart(item._id)}
                        aria-label="Remove product"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div className="cart-total">
                    <span>Total</span>
                    <strong>{money(cartTotal)}</strong>
                  </div>

               <button
  className="add-btn"
  onClick={() => {
    setShowCart(false);
    setShowCheckout(true);
  }}
>
  Proceed to Checkout
</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* PRODUCT DETAILS MODAL */}
      {selectedProduct && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="product-modal"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close product details"
            >
              <X />
            </button>

            <img
              src={selectedProduct.image}
              alt={selectedProduct.name}
              onError={e => {
                e.currentTarget.src =
                  "https://placehold.co/600x600?text=ShopSphere";
              }}
            />

            <div className="product-modal-info">
              <small>
                {selectedProduct.brand} · {selectedProduct.category}
              </small>

              <h2>{selectedProduct.name}</h2>

              <p>
                <Star size={15} fill="currentColor" />
                {selectedProduct.rating} ({selectedProduct.numReviews} reviews)
              </p>

              <h2>{money(selectedProduct.price)}</h2>

              <p>
                {selectedProduct.description ||
                  "Explore this product from ShopSphere."}
              </p>

              <button
                className="add-btn"
                onClick={() => {
                  addToCart(selectedProduct);
                  setSelectedProduct(null);
                  setShowCart(true);
                }}
              >
                Add to cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WISHLIST MODAL */}
      {showWishlist && (
        <div
          className="modal-overlay"
          onClick={() => setShowWishlist(false)}
        >
          <div
            className="cart-drawer"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>My Wishlist ({wishlist.length})</h2>
              <button
                onClick={() => setShowWishlist(false)}
                aria-label="Close wishlist"
              >
                <X />
              </button>
            </div>

            {wishlistProducts.length === 0 ? (
              <div className="empty-state">
                <Heart size={42} />
                <h3>Your wishlist is empty</h3>
                <p>Save your favourite products here.</p>
              </div>
            ) : (
              <div className="cart-items">
                {wishlistProducts.map(item => (
                  <div className="cart-item" key={item._id}>
                    <img src={item.image} alt={item.name} />

                    <div className="cart-item-info">
                      <h3>{item.name}</h3>
                      <p>{money(item.price)}</p>

                      <button
                        className="add-btn"
                        onClick={() => {
                          addToCart(item);
                          setShowWishlist(false);
                          setShowCart(true);
                        }}
                      >
                        Add to cart
                      </button>
                    </div>

                    <button
                      className="remove-btn"
                      onClick={() => toggleWish(item._id)}
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
function ProductCard({ p, add, wished, wish, onSelect }) {
  return (
    <article
      className="product-card"
      onClick={() => onSelect(p)}
      style={{ cursor: "pointer" }}
    >
      <div className="product-image">
        <img
          src={p.image}
          alt={p.name}
          loading="lazy"
          onError={e => {
            e.currentTarget.src =
              "https://placehold.co/600x600/f2f0ec/555?text=ShopSphere";
          }}
        />

        <button
          className={`wish ${wished ? "selected" : ""}`}
          onClick={e => {
            e.stopPropagation();
            wish(p._id);
          }}
          aria-label="Toggle wishlist"
        >
          <Heart
            size={18}
            fill={wished ? "currentColor" : "none"}
          />
        </button>

        {p.discount > 0 && (
          <span className="discount">
            {p.discount}% OFF
          </span>
        )}
      </div>

      <div className="product-info">
        <small>{p.brand} · {p.category}</small>
        <h3>{p.name}</h3>

        <div className="rating">
          <Star size={13} fill="currentColor" />
          {p.rating}
          <span>({p.numReviews})</span>
        </div>

        <div className="price">
          {money(p.price)}
          <del>{money(p.originalPrice)}</del>
        </div>

        <button
          className="add-btn"
          onClick={e => {
            e.stopPropagation();
            add(p);
          }}
        >
          Add to cart
        </button>
      </div>
    </article>
  );
}