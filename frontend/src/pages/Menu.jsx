
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function Menu() {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    const fetchPizzas = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();

        if (search.trim()) {
          params.append("search", search.trim());
        }

        if (category !== "all") {
          params.append("category", category);
        }

        const query = params.toString();
        const endpoint = query
          ? `/pizzas?${query}`
          : "/pizzas";

        const data = await apiRequest(endpoint);

        setPizzas(data);
      } catch (err) {
        setError(err.message || "Unable to load pizzas.");
      } finally {
        setLoading(false);
      }
    };

    fetchPizzas();
  }, [search, category]);

  return (
    <main className="menu-page">
      <section className="menu-header">
        <p className="menu-label">FRESH FROM OUR OVEN</p>
        <h1>Explore Our Pizzas</h1>
        <p>
          Discover your favourite pizza, made fresh with delicious
          ingredients.
        </p>
      </section>

      <section className="menu-controls">
        <input
          type="text"
          placeholder="Search your favourite pizza..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="menu-filters">
          {["all", "veg", "non-veg"].map((item) => (
            <button
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item === "all"
                ? "All Pizzas"
                : item === "veg"
                  ? "Veg"
                  : "Non-Veg"}
            </button>
          ))}
        </div>
      </section>

      <section className="pizza-grid">
        {loading ? (
          <p className="menu-message">Loading delicious pizzas...</p>
        ) : error ? (
          <p className="menu-message error">{error}</p>
        ) : pizzas.length === 0 ? (
          <p className="menu-message">
            No pizzas found. Try another search.
          </p>
        ) : (
          pizzas.map((pizza) => (
            <article className="pizza-card" key={pizza._id}>
              <div className="pizza-image">
                {pizza.image ? (
                  <img src={pizza.image} alt={pizza.name} />
                ) : (
                  <div className="pizza-image-placeholder">
                    🍕
                  </div>
                )}
              </div>

              <div className="pizza-card-content">
                <span className="pizza-category">
                  {pizza.category === "veg" ? "🟢 Veg" : "🔴 Non-Veg"}
                </span>

                <h2>{pizza.name}</h2>
                <p>{pizza.description}</p>

                <div className="pizza-card-bottom">
                  <strong>₹{pizza.price}</strong>
                  <span>Freshly Made</span>
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
