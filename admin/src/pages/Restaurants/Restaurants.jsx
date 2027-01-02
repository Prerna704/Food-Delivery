import React, { useContext, useEffect, useState } from "react";
import "./Restaurants.css";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";

const initialForm = {
  name: "",
  cuisines: "",
  description: "",
  deliveryTime: "30-35 mins",
  distance: "2.5 km",
  priceForTwo: "400",
  location: "Connaught Place, New Delhi",
  offer: "",
  isVegOnly: false,
  isOpen: true,
};

const Restaurants = ({ url }) => {
  const { token, admin } = useContext(StoreContext);
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRestaurants = async () => {
    try {
      const response = await axios.get(`${url}/api/restaurant/list`);
      if (response.data?.success) {
        setRestaurants(response.data.data || []);
      }
    } catch {
      toast.error("Failed to load restaurants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!admin && !token) {
      toast.error("Please Login First");
      navigate("/");
      return;
    }
    fetchRestaurants();
  }, [admin, token]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      if (editingId) {
        const res = await axios.post(
          `${url}/api/restaurant/update`,
          { id: editingId, ...form },
          { headers: { token } }
        );
        if (res.data?.success) {
          toast.success("Restaurant updated");
          setEditingId(null);
          setForm(initialForm);
          fetchRestaurants();
        } else {
          toast.error(res.data?.message || "Update failed");
        }
      } else {
        const res = await axios.post(
          `${url}/api/restaurant/add`,
          form,
          { headers: { token } }
        );
        if (res.data?.success) {
          toast.success("Restaurant added");
          setForm(initialForm);
          fetchRestaurants();
        } else {
          toast.error(res.data?.message || "Add failed");
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Operation failed");
    }
  };

  const startEdit = (rest) => {
    setEditingId(rest._id);
    setForm({
      name: rest.name || "",
      cuisines: Array.isArray(rest.cuisines) ? rest.cuisines.join(", ") : rest.cuisines || "",
      description: rest.description || "",
      deliveryTime: rest.deliveryTime || "30-35 mins",
      distance: rest.distance || "2.5 km",
      priceForTwo: String(rest.priceForTwo || 400),
      location: rest.location || "",
      offer: rest.offer || "",
      isVegOnly: Boolean(rest.isVegOnly),
      isOpen: rest.isOpen !== false,
    });
  };

  const toggleOpen = async (rest) => {
    try {
      const res = await axios.post(
        `${url}/api/restaurant/update`,
        { id: rest._id, isOpen: rest.isOpen === false },
        { headers: { token } }
      );
      if (res.data?.success) {
        toast.success(`Marked ${rest.name} as ${rest.isOpen === false ? "Open" : "Closed"}`);
        fetchRestaurants();
      }
    } catch {
      toast.error("Could not update restaurant status");
    }
  };

  const removeRestaurant = async (id) => {
    if (!window.confirm("Remove this restaurant?")) return;
    try {
      const res = await axios.post(
        `${url}/api/restaurant/remove`,
        { id },
        { headers: { token } }
      );
      if (res.data?.success) {
        toast.success("Restaurant removed");
        fetchRestaurants();
      }
    } catch {
      toast.error("Could not remove restaurant");
    }
  };

  return (
    <div className="admin-restaurants">
      <div className="admin-rest-header">
        <div>
          <p className="orders-eyebrow">LAZEEZ PARTNER KITCHENS</p>
          <h1>Manage Restaurants</h1>
        </div>
        {editingId && (
          <button
            type="button"
            className="admin-btn-secondary"
            onClick={() => {
              setEditingId(null);
              setForm(initialForm);
            }}
          >
            Cancel Edit
          </button>
        )}
      </div>

      <form className="admin-rest-form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Restaurant" : "Add New Restaurant"}</h2>
        <div className="admin-rest-grid">
          <input
            type="text"
            placeholder="Restaurant Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Cuisines (comma separated, e.g. Pizza, Pasta)"
            value={form.cuisines}
            onChange={(e) => setForm({ ...form, cuisines: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Location (e.g. Saket, New Delhi)"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <input
            type="number"
            placeholder="Price for two (₹)"
            value={form.priceForTwo}
            onChange={(e) => setForm({ ...form, priceForTwo: e.target.value })}
          />
          <input
            type="text"
            placeholder="Delivery Time (e.g. 25-30 mins)"
            value={form.deliveryTime}
            onChange={(e) => setForm({ ...form, deliveryTime: e.target.value })}
          />
          <input
            type="text"
            placeholder="Offer banner (e.g. ₹50 OFF above ₹350)"
            value={form.offer}
            onChange={(e) => setForm({ ...form, offer: e.target.value })}
          />
        </div>
        <textarea
          rows="2"
          placeholder="Short description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <div className="admin-rest-checks">
          <label>
            <input
              type="checkbox"
              checked={form.isVegOnly}
              onChange={(e) => setForm({ ...form, isVegOnly: e.target.checked })}
            />
            Pure Veg Kitchen
          </label>
          <label>
            <input
              type="checkbox"
              checked={form.isOpen}
              onChange={(e) => setForm({ ...form, isOpen: e.target.checked })}
            />
            Currently Open
          </label>
          <button type="submit" className="admin-btn-primary">
            {editingId ? "Save Changes" : "Add Restaurant"}
          </button>
        </div>
      </form>

      {loading ? (
        <p>Loading restaurants...</p>
      ) : (
        <div className="admin-rest-list">
          {restaurants.map((rest) => (
            <div key={rest._id} className="admin-rest-card">
              <div>
                <div className="admin-rest-card-title">
                  <strong>{rest.name}</strong>
                  <span className={rest.isOpen !== false ? "pill-open" : "pill-closed"}>
                    {rest.isOpen !== false ? "Open" : "Closed"}
                  </span>
                  <span className="pill-rating">★ {Number(rest.rating || 4.5).toFixed(1)}</span>
                </div>
                <p className="admin-rest-meta">
                  {(rest.cuisines || []).join(", ")} · ₹{rest.priceForTwo || 400} for two ·{" "}
                  {rest.deliveryTime}
                </p>
                <small>{rest.location}</small>
                {rest.offer && <p className="admin-rest-offer">Offer: {rest.offer}</p>}
              </div>
              <div className="admin-rest-actions">
                <button type="button" onClick={() => startEdit(rest)}>
                  Edit
                </button>
                <button type="button" onClick={() => toggleOpen(rest)}>
                  {rest.isOpen !== false ? "Set Closed" : "Set Open"}
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() => removeRestaurant(rest._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Restaurants;
