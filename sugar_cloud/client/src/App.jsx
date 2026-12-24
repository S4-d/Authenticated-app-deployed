import { useState, useEffect } from "react";
import {
  getTreats,
  getBox,
  addToBox,
  updateBoxItem,
  removeBoxItem,
  placeOrder,
  getOrders,
  getUser,
  getToken,
  clearSession,
} from "./api";
import AuthForm from "./AuthForm";

const images = {
  macarons: "/Macaron2.png",
  donuts: "/Donut.png",
  "berry milk": "/StrawberryMilk.png",
  cookies: "/Cookie1.png",
};

const imageFor = (name) => images[name.toLowerCase().trim()];

export default function App() {
  const [user, setUser] = useState(getToken() ? getUser() : null);
  const [menu, setMenu] = useState([]);
  const [box, setBox] = useState([]);
  const [orders, setOrders] = useState([]);
  const [placed, setPlaced] = useState(null);
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [checkoutErrors, setCheckoutErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [message, setMessage] = useState("");

  const logout = () => {
    clearSession();
    setUser(null);
    setBox([]);
    setOrders([]);
    setPlaced(null);
    setMessage("");
    setCheckoutErrors([]);
  };

  const loadMenu = async () => {
    try {
      setMenu(await getTreats());
      setMenuError("");
    } catch {
      setMenuError("Could not load the menu. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  const loadBox = async () => {
    try {
      setBox(await getBox());
    } catch (err) {
      if (err.status === 401) return logout();
      setMessage("Could not load your box.");
    }
  };

  const loadOrders = async () => {
    try {
      setOrders(await getOrders());
    } catch (err) {
      if (err.status === 401) return logout();
    }
  };

  useEffect(() => {
    loadMenu();
  }, []);

  useEffect(() => {
    if (user) {
      loadBox();
      loadOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const run = async (fn) => {
    try {
      await fn();
      setMessage("");
    } catch (err) {
      if (err.status === 401) return logout();
      setMessage(err.errors?.[0] || "Something went wrong");
    }
  };

  const add = (treat) => {
    if (!user) {
      setMessage("Please sign in first to add treats to your box.");
      document.getElementById("box")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setPlaced(null);
    run(async () => {
      await addToBox(treat._id, 1);
      await loadBox();
    });
  };

  const changeQty = (item, delta) =>
    run(async () => {
      const q = item.quantity + delta;
      if (q < 1) await removeBoxItem(item._id);
      else await updateBoxItem(item._id, q);
      await loadBox();
    });

  const remove = (item) =>
    run(async () => {
      await removeBoxItem(item._id);
      await loadBox();
    });

  const checkout = async (e) => {
    e.preventDefault();
    setCheckoutErrors([]);
    try {
      const order = await placeOrder({ address, note });
      setPlaced(order);
      setAddress("");
      setNote("");
      await loadBox();
      await loadOrders();
    } catch (err) {
      if (err.status === 401) return logout();
      setCheckoutErrors(err.errors || ["Could not place the order"]);
    }
  };

  const count = box.reduce((n, i) => n + i.quantity, 0);
  const total = box.reduce((sum, i) => sum + i.treat.price * i.quantity, 0);
  const summary = (o) => o.items.map((i) => `${i.quantity} × ${i.name}`).join(", ");

  return (
    <>
      <header>
        <nav className="navbar">
          <a href="#top" className="logo">Sugar Cloud</a>
          <div className="nav-links">
            <a href="#treats">Treats</a>
            <a href="#story">Our Story</a>
            <a href="#box">My Box{user && count > 0 ? ` (${count})` : ""}</a>
            {user ? (
              <>
                <span>Hi, {user.name}</span>
                <a href="#top" className="nav-btn" onClick={logout}>Sign out</a>
              </>
            ) : (
              <a href="#box" className="nav-btn">Sign in</a>
            )}
          </div>
        </nav>
      </header>

      <section className="hero" id="top">
        <img src="/Macaron3.png" alt="" className="macaron" />
        <img src="/Cookie1.png" alt="" className="cookie" />
        <img src="/Cookie2.png" alt="" className="cookie2" />
        <div className="container">
          <span className="badge">Freshly Baked Daily</span>
          <h1>Treats baked to make your day sweeter.</h1>
          <p>
            Hand-piped macarons, fluffy strawberry cream puffs, and chocolate
            cookies delivered warm to your door.
          </p>
          <div className="hero-buttons">
            <a href="#treats" className="btn-primary">Build a Treat Box</a>
          </div>
        </div>
      </section>

      <section className="section" id="treats">
        <div className="container">
          <h2 className="section-title">Today's Menu</h2>
          <p className="section-subtitle">Made with no artificial flavors.</p>

          {loading && <p className="status-msg">Loading...</p>}
          {menuError && <p className="status-msg">{menuError}</p>}

          <div className="card-grid">
            {menu.map((t) => {
              const img = imageFor(t.name);
              return (
                <div className="card" key={t._id}>
                  <div className="card-icon">
                    {img ? (
                      <img src={img} alt={t.name} />
                    ) : (
                      <span className="card-emoji">{t.emoji}</span>
                    )}
                  </div>
                  <h3>{t.name}</h3>
                  <p>{t.description}</p>
                  <strong className="card-price">₹{t.price}</strong>
                  <div className="card-buttons">
                    <button onClick={() => add(t)}>Add to box</button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="box-wrap" id="box">
            <h2 className="section-title">My Treat Box</h2>
            {message && <p className="status-msg">{message}</p>}

            {!user ? (
              <AuthForm onAuth={setUser} />
            ) : (
              <>
                {placed && (
                  <div className="order-done">
                    <h3>Thank you, your order is placed! 🎉</h3>
                    <p>{summary(placed)}</p>
                    <p>
                      Total ₹{placed.total} · Delivering to {placed.address}
                    </p>
                    <p>Order #{placed._id.slice(-6).toUpperCase()}</p>
                  </div>
                )}

                {box.length === 0 ? (
                  !placed && (
                    <p className="status-msg">
                      Your box is empty. Add some treats from the menu above!
                    </p>
                  )
                ) : (
                  <>
                    <div className="box-list">
                      {box.map((item) => {
                        const img = imageFor(item.treat.name);
                        return (
                          <div className="box-item" key={item._id}>
                            {img ? (
                              <img src={img} alt={item.treat.name} />
                            ) : (
                              <span className="card-emoji">{item.treat.emoji}</span>
                            )}
                            <div className="box-info">
                              <strong>{item.treat.name}</strong>
                              <span>₹{item.treat.price} each</span>
                            </div>
                            <div className="qty-controls">
                              <button onClick={() => changeQty(item, -1)}>-</button>
                              <span>{item.quantity}</span>
                              <button onClick={() => changeQty(item, 1)}>+</button>
                            </div>
                            <button className="box-remove" onClick={() => remove(item)}>
                              Remove
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    <p className="box-total">
                      {count} treat{count === 1 ? "" : "s"} · Total ₹{total}
                    </p>

                    <form className="treat-form" onSubmit={checkout}>
                      <h3>Checkout</h3>
                      <input
                        placeholder="Delivery address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                      />
                      <input
                        placeholder="Note for the bakery (optional)"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                      {checkoutErrors.length > 0 && (
                        <ul className="form-errors">
                          {checkoutErrors.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      )}
                      <div className="form-buttons">
                        <button type="submit">Place order · ₹{total}</button>
                      </div>
                      <p className="checkout-note">No payment is taken online.</p>
                    </form>
                  </>
                )}

                {orders.length > 0 && (
                  <div className="orders">
                    <h3>My orders</h3>
                    {orders.map((o) => (
                      <div className="order-card" key={o._id}>
                        <strong>
                          #{o._id.slice(-6).toUpperCase()} ·{" "}
                          {new Date(o.createdAt).toLocaleDateString()}
                        </strong>
                        <span>{summary(o)}</span>
                        <span>
                          ₹{o.total} · {o.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="story-box" id="story" style={{ marginTop: "48px" }}>
            <h2>Baked in Small Batches</h2>
            <p>
              Every pastry is piped, glazed, and packed by hand in our pastel
              kitchen. Whether you are studying late or celebrating with
              friends, we box up a little box of happiness just for you.
            </p>
          </div>
        </div>
      </section>

      <section className="cta-section" id="order">
        <h2>Ready for a sugar rush?</h2>
        <p>Pick any 6 treats and get a free sticker sheet in your pastel gift box.</p>
        <a href="#box" className="btn-primary">Order Your 6-Piece Box — ₹599</a>
      </section>

      <footer>
        <div className="footer-links">
          <a href="#treats">Menu</a>
          <a href="#story">About</a>
          <a href="#top">Instagram</a>
          <a href="#order">Contact</a>
        </div>
        <p>© 2026 Sugar Cloud Bakery. All rights reserved.</p>
      </footer>
    </>
  );
}
