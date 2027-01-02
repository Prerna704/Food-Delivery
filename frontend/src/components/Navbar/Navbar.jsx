import React, { useContext, useEffect, useRef, useState } from "react";
import "./Navbar.css";
import { assets } from "../../assets/frontend_assets/assets";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";
import { resolveFoodImage, resolveRestaurantImage } from "../../data/catalog";

const Navbar = ({ setShowLogin }) => {
  const {
    getTotalCartItems,
    token,
    setToken,
    searchQuery,
    setSearchQuery,
    restaurants,
    food_list,
    url,
    userProfile,
  } = useContext(StoreContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef(null);
  const profileRef = useRef(null);

  const totalItems = getTotalCartItems();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowSearchResults(false);
  }, [location.pathname]);

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setShowDropdown(false);
    toast.success("Logged out successfully");
    navigate("/");
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchedRestaurants = trimmedQuery
    ? restaurants
        .filter(
          (r) =>
            r.name.toLowerCase().includes(trimmedQuery) ||
            (r.cuisines || []).some((c) => c.toLowerCase().includes(trimmedQuery))
        )
        .slice(0, 3)
    : [];

  const matchedDishes = trimmedQuery
    ? food_list
        .filter(
          (item) =>
            item.name.toLowerCase().includes(trimmedQuery) ||
            item.category.toLowerCase().includes(trimmedQuery) ||
            (item.restaurantName || "").toLowerCase().includes(trimmedQuery)
        )
        .slice(0, 5)
    : [];

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setShowSearchResults(false);
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const goToOffers = () => {
    if (location.pathname !== "/") {
      navigate("/#offers");
      setTimeout(() => {
        document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" });
      }, 120);
    } else {
      document.getElementById("offers")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="navbar-wrapper">
      <div className="navbar">
        <div className="navbar-left">
          <Link to="/" className="navbar-brand" aria-label="Lazeez Home">
            <img src={assets.logo} alt="Lazeez" className="logo" />
          </Link>

          <form className="navbar-search-box" ref={searchRef} onSubmit={handleSearchSubmit}>
            <img src={assets.search_icon} alt="" className="search-box-icon" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setShowSearchResults(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              placeholder="Search for restaurant, cuisine or dish..."
              aria-label="Search restaurants and dishes"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}

            {showSearchResults && trimmedQuery && (
              <div className="navbar-search-dropdown">
                {matchedRestaurants.length > 0 && (
                  <div className="search-group">
                    <p className="search-group-label">Restaurants</p>
                    {matchedRestaurants.map((rest) => (
                      <button
                        type="button"
                        key={rest._id}
                        className="search-result-row"
                        onClick={() => {
                          setShowSearchResults(false);
                          navigate(`/restaurant/${rest.slug || rest._id}`);
                        }}
                      >
                        <img src={resolveRestaurantImage(rest, url)} alt={rest.name} />
                        <div>
                          <strong>{rest.name}</strong>
                          <small>
                            {(rest.cuisines || []).join(", ")} · ★ {rest.rating}
                          </small>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {matchedDishes.length > 0 && (
                  <div className="search-group">
                    <p className="search-group-label">Dishes</p>
                    {matchedDishes.map((dish) => (
                      <button
                        type="button"
                        key={dish._id}
                        className="search-result-row"
                        onClick={() => {
                          setShowSearchResults(false);
                          navigate(`/restaurant/${dish.restaurantSlug || dish.restaurantId}`);
                        }}
                      >
                        <img src={resolveFoodImage(dish, url)} alt={dish.name} />
                        <div>
                          <strong>{dish.name}</strong>
                          <small>
                            {dish.restaurantName} · ₹{dish.price}
                          </small>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {matchedRestaurants.length === 0 && matchedDishes.length === 0 ? (
                  <div className="search-empty">No matches for "{searchQuery}"</div>
                ) : (
                  <button type="submit" className="search-view-all">
                    See all results for "{searchQuery}" →
                  </button>
                )}
              </div>
            )}
          </form>
        </div>

        <ul className="navbar-menu">
          <Link to="/" className={location.pathname === "/" ? "active" : ""}>
            Home
          </Link>
          <Link
            to="/restaurants"
            className={location.pathname.startsWith("/restaurant") ? "active" : ""}
          >
            Restaurants
          </Link>
          <button type="button" className="nav-link-btn" onClick={goToOffers}>
            Offers
          </button>
          <Link to="/myorders" className={location.pathname === "/myorders" ? "active" : ""}>
            Orders
          </Link>
        </ul>

        <div className="navbar-right">
          <Link to="/cart" className="navbar-cart-pill" aria-label="View Cart">
            <img src={assets.basket_icon} alt="" />
            <span>Cart</span>
            {totalItems > 0 && <em className="cart-count-badge">{totalItems}</em>}
          </Link>

          {!token ? (
            <button type="button" className="signin-btn" onClick={() => setShowLogin(true)}>
              Sign in
            </button>
          ) : (
            <div className="navbar-profile" ref={profileRef}>
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setShowDropdown((prev) => !prev)}
                aria-expanded={showDropdown}
              >
                <img src={assets.profile_icon} alt="Profile" />
                <span className="profile-name-short">
                  {userProfile?.name ? userProfile.name.split(" ")[0] : "Account"}
                </span>
              </button>
              {showDropdown && (
                <ul className="nav-profile-dropdown">
                  <li
                    onClick={() => {
                      setShowDropdown(false);
                      navigate("/profile");
                    }}
                  >
                    <span className="dropdown-icon">👤</span>
                    <p>My Profile</p>
                  </li>
                  <li
                    onClick={() => {
                      setShowDropdown(false);
                      navigate("/myorders");
                    }}
                  >
                    <img src={assets.bag_icon} alt="" />
                    <p>Orders & Tracking</p>
                  </li>
                  <hr />
                  <li onClick={logout}>
                    <img src={assets.logout_icon} alt="" />
                    <p>Logout</p>
                  </li>
                </ul>
              )}
            </div>
          )}

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          <Link to="/">Home</Link>
          <Link to="/restaurants">Restaurants</Link>
          <Link to="/search">Search & Filters</Link>
          <button type="button" onClick={goToOffers}>
            Offers & Coupons
          </button>
          <Link to="/myorders">My Orders</Link>
          {token && <Link to="/profile">My Profile</Link>}
        </div>
      )}
    </header>
  );
};

export default Navbar;
