
import { useState } from "react";
import { ArrowLeft, ShoppingBag, MapPin, User } from "lucide-react";

const money = n =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(n) || 0);

export default function Checkout({ cart, onBack, onPlaceOrder }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: ""
  });

  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [submitting, setSubmitting] = useState(false);

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const handleChange = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (submitting) return;

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      setError("Please enter a valid 10-digit Indian phone number.");
      return;
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await onPlaceOrder({
        ...form,
        paymentMethod
      });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="checkout-page">

      <button
        type="button"
        className="checkout-back"
        onClick={onBack}
        disabled={submitting}
      >
        <ArrowLeft size={18} /> Back to shopping
      </button>

      <h1>Checkout</h1>
      <p className="checkout-subtitle">
        Complete your details to place your order.
      </p>

      <div className="checkout-layout">

        <form className="checkout-form" onSubmit={handleSubmit}>

          <h2><User size={20} /> Customer Details</h2>

          <label>Full Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="10-digit mobile number"
            maxLength={10}
            required
          />

          <h2><MapPin size={20} /> Delivery Address</h2>

          <label>Full Address</label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="House number, street, area"
            required
          />

          <label>City</label>
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="Enter your city"
            required
          />

          <label>State</label>
          <input
            name="state"
            value={form.state}
            onChange={handleChange}
            placeholder="Enter your state"
            required
          />

          <label>PIN Code</label>
          <input
            name="pincode"
            value={form.pincode}
            onChange={handleChange}
            placeholder="6-digit PIN code"
            maxLength={6}
            required
          />

          <div className="payment-options">
            <h2>Payment Method</h2>

            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={paymentMethod === "COD"}
                onChange={e => setPaymentMethod(e.target.value)}
                disabled={submitting}
              />
              Cash on Delivery
            </label>

            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="ONLINE"
                checked={paymentMethod === "ONLINE"}
                onChange={e => setPaymentMethod(e.target.value)}
                disabled={submitting}
              />
              Pay Online (Razorpay)
            </label>
          </div>

          {error && <p className="checkout-error">{error}</p>}

          <button
            type="submit"
            className="place-order-btn"
            disabled={submitting}
          >
            {submitting
              ? "Processing..."
              : paymentMethod === "ONLINE"
                ? `Pay Now · ${money(total)}`
                : `Place Order · ${money(total)}`}
          </button>

        </form>

        <div className="order-summary">

          <h2><ShoppingBag size={20} /> Order Summary</h2>

          {cart.map(item => (
            <div className="checkout-item" key={item._id}>
              <img src={item.image} alt={item.name} />

              <div>
                <h3>{item.name}</h3>
                <p>Quantity: {item.quantity}</p>
                <strong>
                  {money(item.price * item.quantity)}
                </strong>
              </div>
            </div>
          ))}

          <div className="summary-total">
            <span>Subtotal</span>
            <strong>{money(total)}</strong>
          </div>

          <div className="summary-total">
            <span>Delivery</span>
            <strong>Free</strong>
          </div>

          <div className="summary-total grand-total">
            <span>Total Amount</span>
            <strong>{money(total)}</strong>
          </div>

        </div>

      </div>
    </div>
  );
}
