import React from "react";
import "./Orders.css";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useEffect } from "react";
import { assets } from "../../assets/assets";
import { useContext } from "react";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";

const Orders = ({ url }) => {
  const navigate = useNavigate();
  const { token, admin } = useContext(StoreContext);
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  const fetchAllOrder = async () => {
    const response = await axios.get(url + "/api/order/list", {
      headers: { token },
    });
    if (response.data.success) {
      const newestFirst = [...(response.data.data || [])].sort((first, second) => Number(second.date || 0) - Number(first.date || 0));
      setOrders(newestFirst);
    }
  };

  const statusHandler = async (event, orderId) => {
    const response = await axios.post(
      url + "/api/order/status",
      {
        orderId,
        status: event.target.value,
      },
      { headers: { token } }
    );
    if (response.data.success) {
      toast.success(response.data.message);
      await fetchAllOrder();
    } else {
      toast.error(response.data.message);
    }
  };
  const cancelOrder = async (orderId) => {
    if (!window.confirm("Cancel this order?")) return;
    const response = await axios.post(url + "/api/order/cancel", { orderId }, { headers: { token } });
    if (response.data.success) {
      toast.success(response.data.message);
      await fetchAllOrder();
    } else {
      toast.error(response.data.message || "Could not cancel order");
    }
  };
  const statusTotal = (status) => orders.filter((order) => order.status === status).length;
  useEffect(() => {
    if (!admin && !token) {
      toast.error("Please Login First");
      navigate("/");
    }
    fetchAllOrder();
  }, []);

  return (
    <div className="order add">
      <div className="orders-header">
        <div>
          <p className="orders-eyebrow">LAZEEZ OPERATIONS</p>
          <h1>Orders</h1>
          <p className="orders-subtitle">Manage incoming orders and keep deliveries moving.</p>
        </div>
        <button className="orders-refresh" onClick={fetchAllOrder}>Refresh orders</button>
      </div>
      <div className="orders-summary">
        <div><span>Total orders</span><strong>{orders.length}</strong></div>
        <div><span>Placed</span><strong>{statusTotal("Placed")}</strong></div>
        <div><span>Preparing</span><strong>{statusTotal("Food Processing")}</strong></div>
        <div><span>On the way</span><strong>{statusTotal("Out for delivery")}</strong></div>
        <div><span>Delivered</span><strong>{statusTotal("Delivered")}</strong></div>
      </div>
      <div className="orders-filter-row" style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order ID or customer..."
          style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #d5d5de", minWidth: "220px" }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #d5d5de" }}
        >
          <option value="All">All Statuses</option>
          <option value="Placed">Placed</option>
          <option value="Food Processing">Food Processing</option>
          <option value="Out for delivery">Out for delivery</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>
      <div className="order-list">
        {orders
          .filter((order) => {
            const matchStatus = statusFilter === "All" || order.status === statusFilter;
            const q = search.trim().toLowerCase();
            const customer = `${order.address?.firstName || ""} ${order.address?.lastName || ""}`.toLowerCase();
            const matchQ = !q || String(order._id || "").toLowerCase().includes(q) || customer.includes(q);
            return matchStatus && matchQ;
          })
          .map((order, index) => (
          <div key={index} className="order-item">
            <div className="order-item-icon"><img src={assets.parcel_icon} alt="Order package" /></div>
            <div className="order-main-info">
              <div className="order-topline"><span className="order-id">Order #{String(order._id).slice(-6).toUpperCase()}</span><span className={`status-chip status-chip-${order.status === "Delivered" ? "delivered" : order.status === "Out for delivery" ? "delivery" : "processing"}`}>{order.status}</span></div>
              <p className="order-item-food">
                {order.items.map((item, index) => {
                  if (index === order.items.length - 1) {
                    return item.name + " x " + item.quantity;
                  } else {
                    return item.name + " x " + item.quantity + ", ";
                  }
                })}
              </p>
              <p className="order-item-name">
                {order.address.firstName + " " + order.address.lastName}
              </p>
              <div className="order-item-address">
                <p>{order.address.street + ","}</p>
                <p>
                  {order.address.city +
                    ", " +
                    order.address.state +
                    ", " +
                    order.address.country +
                    ", " +
                    order.address.zipcode}
                </p>
              </div>
              <p className="order-item-phone">{order.address.phone}</p>
            </div>
            <div className="order-meta"><span>ITEMS</span><strong>{order.items.length}</strong><span>AMOUNT</span><strong>&#8377;{order.amount}</strong></div>
            <div className="order-action"><label htmlFor={`status-${order._id}`}>Update status</label><select id={`status-${order._id}`} onChange={(event) => statusHandler(event, order._id)} value={order.status}><option value="Placed">Placed</option><option value="Food Processing">Food Processing</option><option value="Out for delivery">Out for delivery</option><option value="Delivered">Delivered</option><option value="Cancelled">Cancelled</option></select>{order.status !== "Delivered" && order.status !== "Cancelled" && <button className="admin-cancel-button" onClick={() => cancelOrder(order._id)}>Cancel order</button>}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
