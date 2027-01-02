import React, { useContext, useEffect, useState } from "react";
import "./MyOrders.css";
import { StoreContext } from "../../context/StoreContext";
import axios from "axios";
import { assets } from "../../assets/frontend_assets/assets";
import { toast } from "react-toastify";
import { useNavigate, useSearchParams } from "react-router-dom";

const TRACKING_STEPS = [
  { key: "Placed", label: "Order Placed" },
  { key: "Food Processing", label: "Preparing" },
  { key: "Out for delivery", label: "Out for Delivery" },
  { key: "Delivered", label: "Delivered" },
];

const MyOrders = () => {
  const { url, token, reorderItems } = useContext(StoreContext);
  const [data, setData] = useState([]);
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get("tab") === "history" ? "history" : "active");
  const [trackingOrderId, setTrackingOrderId] = useState(null);
  const navigate = useNavigate();

  const fetchOrders = async () => {
    try {
      const response = await axios.post(
        url + "/api/order/userorders",
        {},
        { headers: { token } }
      );
      if (response.data?.success) {
        setData(Array.isArray(response.data.data) ? response.data.data : []);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    }
  };

  const cancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      const response = await axios.post(
        url + "/api/order/cancel",
        { orderId },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        await fetchOrders();
      } else {
        toast.error(response.data.message || "Could not cancel order");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not cancel order");
    }
  };

  const handleReorder = async (order) => {
    const added = await reorderItems(order.items || []);
    if (added) {
      navigate("/cart");
    }
  };

  useEffect(() => {
    if (token) {
      fetchOrders();
      const refreshTimer = setInterval(fetchOrders, 20000);
      return () => clearInterval(refreshTimer);
    } else {
      setData([]);
      toast.error("Please login first");
      navigate("/");
    }
  }, [token, navigate]);

  const activeOrders = data.filter((order) => !["Delivered", "Cancelled"].includes(order.status));
  const historyOrders = data.filter((order) => ["Delivered", "Cancelled"].includes(order.status));
  const ordersToShow = tab === "active" ? activeOrders : historyOrders;

  const getTrackingSteps = (status) => {
    if (status === "Cancelled") {
      return TRACKING_STEPS.map((step, index) => ({
        label: step.label,
        complete: index === 0,
        current: false,
      }));
    }
    const idx = TRACKING_STEPS.findIndex((s) => s.key === status);
    const activeIndex = idx === -1 ? 1 : idx;
    return TRACKING_STEPS.map((step, index) => ({
      label: step.label,
      complete: activeIndex >= index,
      current: activeIndex === index,
    }));
  };

  return (
    <div className="my-orders">
      <div className="orders-heading">
        <div>
          <p className="orders-kicker">YOUR LAZEEZ ACCOUNT</p>
          <h2>Orders & Live Tracking</h2>
          <p className="orders-subtitle">Track active meals, view order history, or reorder in one click.</p>
        </div>
        <div className="orders-count">
          <strong>{ordersToShow.length}</strong>
          <span>{tab === "active" ? "active orders" : "past orders"}</span>
        </div>
      </div>

      <div className="orders-tabs">
        <button
          type="button"
          className={tab === "active" ? "tab-btn active" : "tab-btn"}
          onClick={() => setTab("active")}
        >
          Active Orders ({activeOrders.length})
        </button>
        <button
          type="button"
          className={tab === "history" ? "tab-btn active" : "tab-btn"}
          onClick={() => setTab("history")}
        >
          Order History ({historyOrders.length})
        </button>
      </div>

      <div className="container">
        {!ordersToShow.length && (
          <div className="orders-empty-state">
            <div className="orders-empty-icon">📦</div>
            <h3>{tab === "active" ? "No active orders" : "No order history yet"}</h3>
            <p>
              {tab === "active"
                ? "Your delicious order updates will appear here."
                : "Complete your first order and it will show up here."}
            </p>
            <button type="button" onClick={() => navigate("/restaurants")}>
              Browse Restaurants
            </button>
          </div>
        )}

        {ordersToShow.map((order, index) => (
          <div key={order._id || index} className="my-orders-order">
            <div className="order-parcel">
              <img src={assets.parcel_icon} alt="Order package" />
            </div>
            <div className="order-summary">
              <div className="order-summary-top">
                <span>ORDER #{String(order._id).slice(-6).toUpperCase()}</span>
                <small>
                  {new Date(order.date).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </small>
              </div>
              <p className="order-items-list">
                {(order.items || [])
                  .map((item) => `${item.name} × ${item.quantity}`)
                  .join(", ")}
              </p>
            </div>

            <div className="order-amount">
              <span>TOTAL</span>
              <strong>₹{order.amount}</strong>
              <small>{(order.items || []).length} items</small>
            </div>

            <div className="order-status">
              <span
                className={
                  order.status === "Delivered"
                    ? "status-dot delivered"
                    : order.status === "Cancelled"
                    ? "status-dot cancelled"
                    : "status-dot"
                }
              >
                ●
              </span>
              <b>{order.status}</b>
            </div>

            <div className="order-actions-col">
              <button
                type="button"
                className="track-order-btn"
                onClick={() => setTrackingOrderId(trackingOrderId === order._id ? null : order._id)}
              >
                {trackingOrderId === order._id ? "Hide Details" : "Track Order"}
              </button>
              <button
                type="button"
                className="reorder-btn"
                onClick={() => handleReorder(order)}
              >
                ↻ Reorder
              </button>
              {tab === "active" && (
                <button
                  type="button"
                  className="cancel-order-btn"
                  onClick={() => cancelOrder(order._id)}
                >
                  Cancel
                </button>
              )}
            </div>

            {trackingOrderId === order._id && (
              <div className="tracking-panel">
                <div className="tracking-map" aria-label="Delivery route map">
                  <span className="map-road map-road-one" />
                  <span className="map-road map-road-two" />
                  <span className="map-road map-road-three" />
                  <span className="map-pin restaurant-pin">R</span>
                  <span className="map-pin courier-pin">●</span>
                  <span className="map-pin home-pin">H</span>
                  <span className="moving-bike" aria-label="Delivery bike moving">
                    🛵
                  </span>
                  <span className="map-label map-label-restaurant">
                    {order.tracking?.restaurant || "Lazeez Kitchen"}
                  </span>
                  <span className="map-label map-label-home">Your location</span>
                </div>

                <div className="tracking-details">
                  <div className="tracking-heading">
                    <div>
                      <p className="tracking-kicker">LIVE ORDER TRACKING</p>
                      <h3>
                        {order.status === "Delivered"
                          ? "Order delivered"
                          : order.status === "Cancelled"
                          ? "Order cancelled"
                          : "Preparing & arriving soon"}
                      </h3>
                    </div>
                    <strong>
                      {order.status === "Delivered"
                        ? "Delivered"
                        : order.status === "Cancelled"
                        ? "Cancelled"
                        : `${order.tracking?.etaMinutes || 35} mins`}
                    </strong>
                  </div>

                  <div className="tracking-steps">
                    {getTrackingSteps(order.status).map((step) => (
                      <div
                        className={step.complete ? "tracking-step complete" : "tracking-step"}
                        key={step.label}
                      >
                        <span className="step-dot">{step.complete ? "✓" : ""}</span>
                        <span>{step.label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="courier-card">
                    <div className="courier-avatar">RK</div>
                    <div>
                      <p className="courier-label">YOUR DELIVERY PARTNER</p>
                      <b>{order.courier?.name || "Rahul Kumar"}</b>
                      <p>{order.courier?.vehicle || "DL 01 AB 1234"}</p>
                    </div>
                    <a
                      className="call-courier"
                      href={`tel:${order.courier?.phone || "9876543210"}`}
                      aria-label="Call delivery partner"
                    >
                      ☎
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyOrders;
