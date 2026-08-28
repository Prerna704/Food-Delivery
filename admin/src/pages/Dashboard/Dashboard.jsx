import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import "./Dashboard.css";

const statuses = ["Food Processing", "Out for delivery", "Delivered"];

const Dashboard = ({ url }) => {
  const { token, admin } = useContext(StoreContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoadError("");
      const [ordersResponse, foodsResponse] = await Promise.all([
        axios.get(`${url}/api/order/list`, { headers: { token } }),
        axios.get(`${url}/api/food/list`),
      ]);
      if (ordersResponse.data.success) setOrders(ordersResponse.data.data || []);
      if (foodsResponse.data.success) setFoods(foodsResponse.data.data || []);
    } catch (error) {
      setOrders([]);
      setFoods([]);
      setLoadError(error.response?.data?.message || "Could not load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!admin && !token) {
      navigate("/");
      return;
    }
    loadDashboard();
    const refreshTimer = setInterval(loadDashboard, 30000);
    return () => clearInterval(refreshTimer);
  }, [admin, token]);

  const totalRevenue = orders.reduce((total, order) => total + Number(order.amount || 0), 0);
  const deliveredOrders = orders.filter((order) => order.status === "Delivered").length;
  const activeOrders = orders.filter((order) => order.status !== "Delivered").length;
  const deliveryRate = orders.length ? Math.round((deliveredOrders / orders.length) * 100) : 0;
  const statusCount = statuses.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  }));
  const topDishes = Object.entries(orders.flatMap((order) => order.items || []).reduce((summary, item) => {
    summary[item.name] = (summary[item.name] || 0) + Number(item.quantity || 0);
    return summary;
  }, {})).sort(([, first], [, second]) => second - first).slice(0, 5);
  const maxDishCount = topDishes[0]?.[1] || 1;
  const recentOrders = orders.slice(0, 5);
  const chartDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return date;
  });
  const chartData = chartDays.map((day) => {
    const nextDay = new Date(day);
    nextDay.setDate(day.getDate() + 1);
    const dayOrders = orders.filter((order) => {
      const orderDate = new Date(order.date || 0);
      return orderDate >= day && orderDate < nextDay;
    });
    return {
      label: day.toLocaleDateString("en-IN", { weekday: "short" }),
      count: dayOrders.length,
      revenue: dayOrders.reduce((total, order) => total + Number(order.amount || 0), 0),
    };
  });
  const maxChartValue = Math.max(...chartData.map((item) => item.count), 1);

  if (loading) return <main className="dashboard"><div className="dashboard-loading">Loading dashboard...</div></main>;

  return (
    <main className="dashboard">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">LAZEEZ OPERATIONS</p>
          <h1>Good evening, Admin</h1>
          <p className="dashboard-subtitle">A quick view of today's food delivery performance.</p>
        </div>
        <button className="refresh-button" onClick={loadDashboard}>Refresh data</button>
      </div>
      {loadError && <div className="dashboard-error">{loadError}. Check that the backend is running and try again.</div>}

      <section className="metric-grid">
        <article className="metric-card metric-card-primary"><span>Total revenue</span><strong>&#8377;{totalRevenue.toLocaleString("en-IN")}</strong><small>Across all orders</small></article>
        <article className="metric-card"><span>Orders so far</span><strong>{orders.length}</strong><small className="positive">Live order count</small></article>
        <article className="metric-card"><span>Active deliveries</span><strong>{activeOrders}</strong><small>Needs attention</small></article>
        <article className="metric-card"><span>Menu items</span><strong>{foods.length}</strong><small>Available in catalog</small></article>
      </section>

      <section className="dashboard-grid">
        <article className="panel sales-panel">
          <div className="panel-heading"><div><p className="eyebrow">OVERVIEW</p><h2>Order activity</h2></div><span className="panel-period">Last 8 updates</span></div>
          <div className="chart"><div className="chart-grid-lines"><i /><i /><i /><i /></div><div className="chart-bars">{chartData.map((item) => <span key={item.label} title={`${item.count} orders · ₹${item.revenue.toLocaleString("en-IN")}`} style={{ height: `${Math.max((item.count / maxChartValue) * 100, item.count ? 8 : 2)}%` }} />)}</div></div>
          <div className="chart-labels">{chartData.map((item) => <span key={item.label}>{item.label}</span>)}</div>
        </article>
        <article className="panel status-panel">
          <div className="panel-heading"><div><p className="eyebrow">FULFILMENT</p><h2>Order status</h2></div><strong className="completion-rate">{deliveryRate}%</strong></div>
          <div className="status-ring" style={{ "--progress": `${deliveryRate * 3.6}deg` }}><div><strong>{deliveryRate}%</strong><span>delivered</span></div></div>
          <div className="status-list">{statusCount.map((item) => <div className="status-row" key={item.status}><span><i className={`status-dot status-${item.status === "Delivered" ? "delivered" : item.status === "Out for delivery" ? "delivery" : "processing"}`} />{item.status}</span><b>{item.count}</b></div>)}</div>
        </article>
      </section>

      <section className="dashboard-grid lower-grid">
        <article className="panel dishes-panel"><div className="panel-heading"><div><p className="eyebrow">POPULARITY</p><h2>Top selling dishes</h2></div><button className="text-button" onClick={() => navigate("/list")}>View menu</button></div>{topDishes.length ? topDishes.map(([name, count]) => <div className="dish-row" key={name}><div><strong>{name}</strong><small>{count} items sold</small></div><div className="dish-bar"><i style={{ width: `${(count / maxDishCount) * 100}%` }} /></div><b>{count}</b></div>) : <p className="empty-state">Orders will appear here once customers start ordering.</p>}</article>
        <article className="panel recent-panel"><div className="panel-heading"><div><p className="eyebrow">LIVE QUEUE</p><h2>Recent orders</h2></div><button className="text-button" onClick={() => navigate("/orders")}>See all</button></div>{recentOrders.length ? recentOrders.map((order) => <div className="recent-row" key={order._id}><div className="order-avatar">{order.address?.firstName?.charAt(0) || "?"}</div><div><strong>{order.address?.firstName || "Customer"}</strong><small>{order.items?.length || 0} items · &#8377;{order.amount}</small></div><span className={`order-status status-label-${order.status === "Delivered" ? "delivered" : order.status === "Out for delivery" ? "delivery" : "processing"}`}>{order.status === "Out for delivery" ? "On the way" : order.status === "Food Processing" ? "Preparing" : order.status}</span></div>) : <p className="empty-state">No orders yet.</p>}</article>
      </section>
    </main>
  );
};

export default Dashboard;
