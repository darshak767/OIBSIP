import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../services/api";

const INITIAL_FORM = {
  name: "",
  description: "",
  price: "",
  category: "veg",
  image: "",
  isAvailable: true,
};

export default function AdminPizzas() {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadPizzas = useCallback(async () => {
    const params = new URLSearchParams();
    if (search.trim()) params.append("search", search.trim());
    if (categoryFilter !== "all") params.append("category", categoryFilter);
    const query = params.toString();
    const data = await apiRequest(`/admin/pizzas${query ? `?${query}` : ""}`);
    setPizzas(Array.isArray(data) ? data : []);
  }, [search, categoryFilter]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (search.trim()) params.append("search", search.trim());
    if (categoryFilter !== "all") params.append("category", categoryFilter);
    const query = params.toString();

    apiRequest(`/admin/pizzas${query ? `?${query}` : ""}`)
      .then((data) => {
        if (active) setPizzas(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load pizzas.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, categoryFilter]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const parsedPrice = Number(form.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Please enter a valid non-negative price.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        ...form,
        price: parsedPrice,
      };

      if (editingId) {
        await apiRequest(`/admin/pizzas/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setSuccess("Pizza updated successfully.");
      } else {
        await apiRequest("/admin/pizzas", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Pizza added successfully.");
      }

      resetForm();
      await loadPizzas();
    } catch (err) {
      setError(err.message || "Unable to save pizza.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (pizza) => {
    setEditingId(pizza._id);
    setError("");
    setSuccess("");
    setForm({
      name: pizza.name,
      description: pizza.description,
      price: String(pizza.price),
      category: pizza.category,
      image: pizza.image || "",
      isAvailable: pizza.isAvailable,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleAvailability = async (pizza) => {
    try {
      setError("");
      setSuccess("");
      await apiRequest(`/admin/pizzas/${pizza._id}`, {
        method: "PUT",
        body: JSON.stringify({ isAvailable: !pizza.isAvailable }),
      });
      setSuccess(
        `${pizza.name} marked as ${!pizza.isAvailable ? "available" : "unavailable"}.`
      );
      await loadPizzas();
    } catch (err) {
      setError(err.message || "Failed to update availability.");
    }
  };

  const handleDelete = async (pizza) => {
    if (!window.confirm(`Delete "${pizza.name}"? This cannot be undone.`)) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      await apiRequest(`/admin/pizzas/${pizza._id}`, { method: "DELETE" });
      if (editingId === pizza._id) resetForm();
      setSuccess("Pizza deleted successfully.");
      await loadPizzas();
    } catch (err) {
      setError(err.message || "Failed to delete pizza.");
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Pizza Management</h1>
          <p className="subtitle">Add, edit, or toggle menu availability.</p>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <section className="admin-card" style={{ marginBottom: "24px" }}>
        <h2>{editingId ? "Edit Pizza" : "Add New Pizza"}</h2>
        <form className="admin-form-grid" onSubmit={handleSubmit}>
          <div>
            <label>Pizza Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Farmhouse Delight"
              required
            />
          </div>

          <div>
            <label>Price (₹)</label>
            <input
              name="price"
              type="number"
              min="0"
              step="1"
              value={form.price}
              onChange={handleChange}
              placeholder="299"
              required
            />
          </div>

          <div>
            <label>Category</label>
            <select name="category" value={form.category} onChange={handleChange}>
              <option value="veg">Veg</option>
              <option value="non-veg">Non-Veg</option>
            </select>
          </div>

          <div>
            <label>Image URL</label>
            <input
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="https://..."
            />
          </div>

          <div className="admin-form-full">
            <label>Description</label>
            <textarea
              name="description"
              rows="2"
              value={form.description}
              onChange={handleChange}
              placeholder="Fresh mozzarella, crisp capsicum..."
              required
            />
          </div>

          <div className="admin-checkbox-row">
            <label>
              <input
                type="checkbox"
                name="isAvailable"
                checked={form.isAvailable}
                onChange={handleChange}
              />
              Available on Customer Menu
            </label>
          </div>

          <div className="admin-form-actions">
            <button type="submit" className="hero-primary-btn" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Pizza" : "Add Pizza"}
            </button>
            {editingId && (
              <button type="button" className="refresh-btn" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-card">
        <div className="admin-toolbar">
          <input
            type="text"
            placeholder="Search pizzas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            <option value="veg">Veg</option>
            <option value="non-veg">Non-Veg</option>
          </select>
        </div>

        {loading ? (
          <p className="admin-message">Loading pizzas...</p>
        ) : pizzas.length === 0 ? (
          <p className="admin-empty">No pizzas found.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pizzas.map((pizza) => (
                  <tr key={pizza._id}>
                    <td>
                      <strong>{pizza.name}</strong>
                      <div className="table-subtext">{pizza.description}</div>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          pizza.category === "non-veg"
                            ? "status-cancelled"
                            : "status-delivered"
                        }`}
                      >
                        {pizza.category}
                      </span>
                    </td>
                    <td>₹{pizza.price}</td>
                    <td>
                      <button
                        type="button"
                        className={`status-badge ${
                          pizza.isAvailable ? "status-delivered" : "status-cancelled"
                        }`}
                        style={{ border: 0, cursor: "pointer" }}
                        onClick={() => handleToggleAvailability(pizza)}
                      >
                        {pizza.isAvailable ? "Available" : "Unavailable"}
                      </button>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="refresh-btn"
                          onClick={() => handleEdit(pizza)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="danger-btn"
                          onClick={() => handleDelete(pizza)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
