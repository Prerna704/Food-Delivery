import React, { useContext, useEffect, useState } from "react";
import "./List.css";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";

const List = ({ url }) => {
  const navigate = useNavigate();
  const { token, admin } = useContext(StoreContext);
  const [list, setList] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({ name: "", category: "", price: "" });

  const fetchList = async () => {
    try {
      const response = await axios.get(`${url}/api/food/list`);
      if (response.data.success) {
        setList(response.data.data || []);
      } else {
        toast.error("Error loading food items");
      }
    } catch {
      toast.error("Error loading food items");
    }
  };

  const removeFood = async (foodId) => {
    const response = await axios.post(
      `${url}/api/food/remove`,
      { id: foodId },
      { headers: { token } }
    );
    await fetchList();
    if (response.data.success) {
      toast.success(response.data.message);
    } else {
      toast.error("Error");
    }
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setEditValues({
      name: item.name || "",
      category: item.category || "",
      price: String(item.price || ""),
    });
  };

  const saveEdit = async (foodId) => {
    try {
      const response = await axios.post(
        `${url}/api/food/update`,
        {
          id: foodId,
          name: editValues.name,
          category: editValues.category,
          price: Number(editValues.price),
        },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success("Dish updated");
        setEditingId(null);
        await fetchList();
      } else {
        toast.error(response.data.message || "Update failed");
      }
    } catch {
      toast.error("Failed to update dish");
    }
  };

  useEffect(() => {
    if (!admin && !token) {
      toast.error("Please Login First");
      navigate("/");
    }
    fetchList();
  }, []);

  const filtered = list.filter((item) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      String(item.name || "").toLowerCase().includes(q) ||
      String(item.category || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="list add flex-col">
      <div className="list-header-bar">
        <p>All Food List ({filtered.length})</p>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search dish or category..."
        />
      </div>
      <div className="list-table">
        <div className="list-table-format title">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b>Action</b>
        </div>
        {filtered.map((item, index) => {
          const isEditing = editingId === item._id;
          return (
            <div key={item._id || index} className="list-table-format">
              <img src={`${url}/images/` + item.image} alt="" />
              {isEditing ? (
                <>
                  <input
                    type="text"
                    value={editValues.name}
                    onChange={(e) => setEditValues({ ...editValues, name: e.target.value })}
                  />
                  <input
                    type="text"
                    value={editValues.category}
                    onChange={(e) => setEditValues({ ...editValues, category: e.target.value })}
                  />
                  <input
                    type="number"
                    value={editValues.price}
                    onChange={(e) => setEditValues({ ...editValues, price: e.target.value })}
                  />
                  <div className="list-actions-row">
                    <button type="button" onClick={() => saveEdit(item._id)}>
                      Save
                    </button>
                    <button type="button" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p>{item.name}</p>
                  <p>{item.category}</p>
                  <p>₹{item.price}</p>
                  <div className="list-actions-row">
                    <button type="button" onClick={() => startEdit(item)}>
                      Edit
                    </button>
                    <button type="button" className="danger" onClick={() => removeFood(item._id)}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default List;
