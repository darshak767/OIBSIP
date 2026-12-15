import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useCart } from "../context/CartContext";

export default function CustomPizza() {
  const [ingredients, setIngredients] = useState({
    base: [],
    sauce: [],
    cheese: [],
    vegetable: [],
  });

  const [selected, setSelected] = useState({
    base: "",
    sauce: "",
    cheese: "",
    vegetables: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchIngredients = async () => {
      try {
        const data = await apiRequest("/ingredients");
        setIngredients(data);
      } catch (err) {
        setError(err.message || "Unable to load ingredients.");
      } finally {
        setLoading(false);
      }
    };

    fetchIngredients();
  }, []);

  const handleSingleSelection = (category, id) => {
    setSelected((previous) => ({
      ...previous,
      [category]: id,
    }));
  };

  const handleVegetableSelection = (id) => {
    setSelected((previous) => {
      const alreadySelected = previous.vegetables.includes(id);

      return {
        ...previous,
        vegetables: alreadySelected
          ? previous.vegetables.filter((item) => item !== id)
          : [...previous.vegetables, id],
      };
    });
  };

  const findIngredient = (id) => {
    return Object.values(ingredients)
      .flat()
      .find((item) => item._id === id);
  };

  const selectedIngredients = [
    selected.base,
    selected.sauce,
    selected.cheese,
    ...selected.vegetables,
  ]
    .filter(Boolean)
    .map(findIngredient)
    .filter(Boolean);

  const totalPrice = selectedIngredients.reduce(
    (total, ingredient) => total + ingredient.price,
    0,
  );

  const renderOptions = (category, multiple = false) => {
    return ingredients[category].map((ingredient) => {
      const isSelected = multiple
        ? selected.vegetables.includes(ingredient._id)
        : selected[category] === ingredient._id;

      return (
        <button
          type="button"
          key={ingredient._id}
          className={`ingredient-option ${isSelected ? "selected" : ""}`}
          onClick={() =>
            multiple
              ? handleVegetableSelection(ingredient._id)
              : handleSingleSelection(category, ingredient._id)
          }
        >
          <span>{ingredient.name}</span>
          <strong>+₹{ingredient.price}</strong>
          {isSelected && <span className="selected-check">✓</span>}
        </button>
      );
    });
  };

  if (loading) {
    return <p className="builder-message">Loading ingredients...</p>;
  }

  if (error) {
    return <p className="builder-message builder-error">{error}</p>;
  }

  return (
    <main className="custom-builder">
      <section className="builder-header">
        <p className="menu-label">CREATE YOUR OWN</p>
        <h1>Build Your Dream Pizza 🍕</h1>
        <p>Choose your favourite ingredients and create your perfect pizza.</p>
      </section>

      <div className="builder-layout">
        <section className="builder-options">
          <div className="ingredient-section">
            <h2>1. Choose Your Base</h2>
            <p>Select one pizza base.</p>
            <div className="ingredient-list">{renderOptions("base")}</div>
          </div>

          <div className="ingredient-section">
            <h2>2. Choose Your Sauce</h2>
            <p>Select one sauce.</p>
            <div className="ingredient-list">{renderOptions("sauce")}</div>
          </div>

          <div className="ingredient-section">
            <h2>3. Choose Your Cheese</h2>
            <p>Select one cheese.</p>
            <div className="ingredient-list">{renderOptions("cheese")}</div>
          </div>

          <div className="ingredient-section">
            <h2>4. Add Your Vegetables</h2>
            <p>You can select multiple vegetables.</p>
            <div className="ingredient-list">
              {renderOptions("vegetable", true)}
            </div>
          </div>
        </section>

        <aside className="builder-summary">
          <h2>Your Pizza</h2>
          <div className="builder-pizza-icon">🍕</div>

          {selectedIngredients.length === 0 ? (
            <p className="summary-empty">
              Your selected ingredients will appear here.
            </p>
          ) : (
            <div className="summary-items">
              {selectedIngredients.map((ingredient) => (
                <div key={ingredient._id} className="summary-item">
                  <span>{ingredient.name}</span>
                  <strong>₹{ingredient.price}</strong>
                </div>
              ))}
            </div>
          )}

          <div className="summary-total">
            <span>Total Price</span>
            <strong>₹{totalPrice}</strong>
          </div>

          <p className="summary-note">
            Select a base, sauce and cheese to complete your pizza.
          </p>

          <button
            type="button"
            className="builder-add-button"
            disabled={!selected.base || !selected.sauce || !selected.cheese}
            onClick={() => {
              addToCart({
                productKey: `custom-${[
                  selected.base,
                  selected.sauce,
                  selected.cheese,
                  ...selected.vegetables,
                ]
                  .sort()
                  .join("-")}`,
                type: "custom",
                name: "Custom Pizza",
                unitPrice: totalPrice,
                image: "",
                details: selectedIngredients.map((item) => item.name).join(", "),
                customPizza: {
                  base: selected.base,
                  sauce: selected.sauce,
                  cheese: selected.cheese,
                  vegetables: selected.vegetables,
                },
              });

              setAdded(true);
            }}
          >
            Add Custom Pizza to Cart
          </button>

          {added && (
            <div className="alert success" style={{ marginTop: "14px" }}>
              Custom pizza added to cart!{" "}
              <Link to="/cart" style={{ textDecoration: "underline" }}>
                View Cart
              </Link>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
