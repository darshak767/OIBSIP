import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api";

const INITIAL_FORM = {
  name: "",
  category: "vegetable",
  price: "",
  stockQuantity: "",
  lowStockThreshold: "10",
};

export default function AdminInventory() {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadIngredients = useCallback(async () => {
    const data = await apiRequest("/admin/ingredients");
    setIngredients(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/admin/ingredients")
      .then((data) => {
        if (active) setIngredients(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load ingredients.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const price = Number(form.price);
    const stockQuantity = Number(form.stockQuantity);
    const lowStockThreshold = Number(form.lowStockThreshold);

    if (!Number.isFinite(price) || price < 0) {
      setError("Price must be a non-negative number.");
      return;
    }
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      setError("Stock quantity must be a non-negative whole number.");
      return;
    }
    if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
      setError("Low-stock threshold must be a non-negative whole number.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: form.name,
        category: form.category,
        price,
        stockQuantity,
        lowStockThreshold,
      };

      if (editingId) {
        await apiRequest(`/admin/ingredients/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setSuccess("Ingredient updated successfully.");
      } else {
        await apiRequest("/admin/ingredients", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Ingredient added successfully.");
      }

      resetForm();
      await loadIngredients();
    } catch (err) {
      setError(err.message || "Unable to save ingredient.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setError("");
    setSuccess("");
    setForm({
      name: item.name,
      category: item.category,
      price: String(item.price),
      stockQuantity: String(item.stockQuantity),
      lowStockThreshold: String(item.lowStockThreshold ?? 10),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      await apiRequest(`/admin/ingredients/${item._id}`, { method: "DELETE" });
      if (editingId === item._id) resetForm();
      setSuccess("Ingredient deleted successfully.");
      await loadIngredients();
    } catch (err) {
      setError(err.message || "Failed to delete ingredient.");
    }
  };

  const lowStockItems = ingredients.filter(
    (item) => item.stockQuantity <= item.lowStockThreshold
  );

  const visibleIngredients =
    categoryFilter === "all"
      ? ingredients
      : ingredients.filter((item) => item.category === categoryFilter);

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Inventory Management</h1>
          <p className="subtitle">
            Manage custom pizza ingredients, pricing, and stock alerts.
          </p>
        </div>
      </div>

      {lowStockItems.length > 0 && (
        <div className="alert error" style={{ marginBottom: "18px" }}>
          <strong>Low-Stock Alert:</strong> {lowStockItems.length} ingredient(s)
          are at or below their threshold (
          {lowStockItems.map((i) => `${i.name}: ${i.stockQuantity}`).join(", ")}).
        </div>
      )}

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <section className="admin-card" style={{ marginBottom: "24px" }}>
        <h2>{editingId ? "Edit Ingredient" : "Add Ingredient"}</h2>
        <form className="admin-form-grid" onSubmit={handleSubmit}>
          <div>
            <label>Ingredient Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Jalapenos"
              required
            />
          </div>

          <div>
            <label>Category</label>
            <select name="category" value={form.category} onChange={handleChange}>
              <option value="base">Base</option>
              <option value="sauce">Sauce</option>
              <option value="cheese">Cheese</option>
              <option value="vegetable">Vegetable</option>
            </select>
          </div>

          <div>
            <label>Price (₹)</label>
            <input
              name="price"
              type="number"
              min="0"
              value={form.price}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Stock Quantity</label>
            <input
              name="stockQuantity"
              type="number"
              min="0"
              step="1"
              value={form.stockQuantity}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label>Low-Stock Threshold</label>
            <input
              name="lowStockThreshold"
              type="number"
              min="0"
              step="1"
              value={form.lowStockThreshold}
              onChange={handleChange}
              required
            />
          </div>

          <div className="admin-form-actions" style={{ alignSelf: "end" }}>
            <button type="submit" className="hero-primary-btn" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Ingredient"
                  : "Add Ingredient"}
            </button>
            {editingId && (
              <button type="button" className="refresh-btn" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-card">
        <div className="admin-toolbar">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            <option value="base">Base</option>
            <option value="sauce">Sauce</option>
            <option value="cheese">Cheese</option>
            <option value="vegetable">Vegetable</option>
          </select>
        </div>

        {loading ? (
          <p className="admin-message">Loading inventory...</p>
        ) : visibleIngredients.length === 0 ? (
          <p className="admin-empty">No ingredients found.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Threshold</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleIngredients.map((item) => {
                  const isOut = item.stockQuantity === 0;
                  const isLow = item.stockQuantity <= item.lowStockThreshold;
                  return (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.name}</strong>
                      </td>
                      <td style={{ textTransform: "capitalize" }}>{item.category}</td>
                      <td>₹{item.price}</td>
                      <td>{item.stockQuantity}</td>
                      <td>{item.lowStockThreshold}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            isOut
                              ? "status-cancelled"
                              : isLow
                                ? "status-preparing"
                                : "status-delivered"
                          }`}
                        >
                          {isOut ? "Unavailable" : isLow ? "Low Stock" : "In Stock"}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="refresh-btn"
                            onClick={() => handleEdit(item)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="danger-btn"
                            onClick={() => handleDelete(item)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
