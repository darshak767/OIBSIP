
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";

const fallbackFeatured = [
  {
    _id: "margherita",
    name: "Margherita Classic",
    description: "Fresh mozzarella, rich tomato sauce and fragrant basil.",
    price: 199,
    category: "veg",
    image:
      "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=800&q=85",
  },
  {
    _id: "farmhouse",
    name: "Farmhouse Delight",
    description: "Loaded with capsicum, onion, tomato and fresh cheese.",
    price: 299,
    category: "veg",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=85",
  },
  {
    _id: "cheese-burst",
    name: "Cheese Burst",
    description: "A golden crust filled with rich, melted cheese.",
    price: 349,
    category: "veg",
    image:
      "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=800&q=85",
  },
];

const features = [
  {
    icon: "🍕",
    title: "Fresh Ingredients",
    description: "Quality ingredients and fresh toppings in every pizza.",
  },
  {
    icon: "⚡",
    title: "Quick Delivery",
    description: "We prepare your order fresh and get it to your doorstep.",
  },
  {
    icon: "👨‍🍳",
    title: "Made With Care",
    description: "Every pizza is prepared with attention to taste and quality.",
  },
];

export default function Home() {
  const [featuredPizzas, setFeaturedPizzas] = useState(fallbackFeatured);

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const data = await apiRequest("/pizzas");
        if (Array.isArray(data) && data.length > 0) {
          setFeaturedPizzas(data.slice(0, 3));
        }
      } catch {
        // Keep fallback featured pizzas if API is unreachable
      }
    };

    loadFeatured();
  }, []);

  return (
    <main className="home-page">
      {/* HERO SECTION */}
      <section className="hero-section" id="home">
        <div className="hero-content">
          <div className="hero-label">
            <span>✦</span> FRESHLY BAKED. ALWAYS DELICIOUS.
          </div>

          <h1>
            GOOD FOOD.
            <br />
            GOOD MOOD.
            <br />
            <span>GREAT PIZZA.</span>
          </h1>

          <p>
            Your favourite pizza, made fresh with delicious ingredients.
            Discover your next favourite slice at PizzaHub.
          </p>

          <div className="hero-actions">
            <Link to="/menu" className="hero-primary-btn">
              Browse Menu <span>→</span>
            </Link>
            <Link to="/custom-pizza" className="hero-secondary-btn">
              Build Your Own Pizza
            </Link>
          </div>

          <div className="hero-stats">
            <div>
              <strong>100%</strong>
              <span>Freshly Made</span>
            </div>
            <div>
              <strong>25 min</strong>
              <span>Fast Delivery*</span>
            </div>
            <div>
              <strong>4.9/5</strong>
              <span>Pizza Happiness</span>
            </div>
          </div>
          <small className="hero-disclaimer">
            *Illustrative delivery target; actual delivery time may vary.
          </small>
        </div>

        <div className="hero-image-area">
          <div className="hero-image-glow"></div>
          <img
            className="hero-image"
            src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=90"
            alt="Freshly baked pizza with delicious toppings"
          />
          <div className="hero-floating-card">
            <span>🔥</span>
            <div>
              <strong>Made Fresh</strong>
              <small>Just for you</small>
            </div>
          </div>
        </div>

        <div className="hero-scroll">SCROLL TO DISCOVER ↓</div>
      </section>

      {/* FEATURED PIZZAS */}
      <section className="featured-section section-padding" id="featured">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">OUR SPECIALITY</span>
            <h2>
              PIZZA THAT <span>HITS DIFFERENT.</span>
            </h2>
          </div>
          <p>
            From classic favourites to cheesy creations, find the perfect
            pizza for every craving.
          </p>
        </div>

        <div className="pizza-grid">
          {featuredPizzas.map((pizza) => (
            <article className="pizza-card" key={pizza._id || pizza.name}>
              <div className="pizza-card-image">
                <img src={pizza.image} alt={pizza.name} loading="lazy" />
                <span className="pizza-tag">
                  {pizza.category === "non-veg" ? "NON-VEG" : "VEG"}
                </span>
              </div>

              <div className="pizza-card-content">
                <h3>{pizza.name}</h3>
                <p>{pizza.description}</p>

                <div className="pizza-card-bottom">
                  <strong>₹{pizza.price}</strong>
                  <Link to="/menu" className="pizza-add-btn">
                    Order Now <span>→</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="why-section section-padding" id="why-us">
        <div className="why-heading">
          <span className="section-eyebrow">THE PIZZAHUB DIFFERENCE</span>
          <h2>
            MORE THAN PIZZA.
            <br />
            <span>IT'S AN EXPERIENCE.</span>
          </h2>
          <p>
            Great pizza starts with great ingredients, careful preparation
            and a passion for good food.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <div className="feature-card" key={feature.title}>
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* OFFER BANNER */}
      <section className="offer-section section-padding">
        <div className="offer-content">
          <span className="section-eyebrow">A LITTLE EXTRA HAPPINESS</span>
          <h2>
            YOUR NEXT
            <br />
            PIZZA NIGHT <span>STARTS HERE.</span>
          </h2>
          <p>
            Create your account and get ready to explore our delicious pizza
            collection.
          </p>
          <Link to="/register" className="hero-primary-btn">
            Join PizzaHub <span>→</span>
          </Link>
        </div>

        <div className="offer-image">
          <img
            src="https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85"
            alt="Delicious cheesy pizza"
            loading="lazy"
          />
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonial-section section-padding">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">GOOD FOOD, GOOD FEELINGS</span>
            <h2>
              MADE FOR <span>PIZZA LOVERS.</span>
            </h2>
          </div>
        </div>

        <div className="testimonial-grid">
          <article className="testimonial-card">
            <div className="stars">★★★★★</div>
            <p>
              "A great pizza starts with a great crust. I love the idea of
              having so many flavours in one place!"
            </p>
            <strong>Pizza Lover</strong>
            <small>Pizza enthusiast</small>
          </article>

          <article className="testimonial-card">
            <div className="stars">★★★★★</div>
            <p>
              "Fresh toppings, delicious cheese and a satisfying bite.
              Pizza is always a good idea!"
            </p>
            <strong>Food Explorer</strong>
            <small>Pizza enthusiast</small>
          </article>

          <article className="testimonial-card">
            <div className="stars">★★★★★</div>
            <p>
              "A simple way to discover your favourite pizza and enjoy
              something delicious."
            </p>
            <strong>Pizza Fan</strong>
            <small>Pizza enthusiast</small>
          </article>
        </div>
        <small className="testimonial-note">
          Sample testimonial content for the website design. Replace with
          genuine customer feedback after launch.
        </small>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              🍕 PizzaHub<span>.</span>
            </Link>
            <p>
              Good food. Good mood. Great pizza.
              <br />
              Made for every pizza lover.
            </p>
          </div>

          <div className="footer-links">
            <h4>EXPLORE</h4>
            <Link to="/">Home</Link>
            <Link to="/menu">Our Pizzas</Link>
            <Link to="/custom-pizza">Build Your Pizza</Link>
            <Link to="/cart">Cart</Link>
          </div>

          <div className="footer-links">
            <h4>YOUR ACCOUNT</h4>
            <Link to="/dashboard">My Orders</Link>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            <Link to="/admin/login">Admin Panel</Link>
          </div>

          <div className="footer-links">
            <h4>DELIVERY & SUPPORT</h4>
            <span>Daily: 10:00 AM – 11:00 PM</span>
            <span>support@pizzahub.local</span>
            <span>Hot & Fresh Doorstep Delivery</span>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} PizzaHub. All rights reserved.</p>
          <span>MADE WITH ❤️ FOR PIZZA LOVERS</span>
        </div>
      </footer>
    </main>
  );
}
