import React, { useContext, useEffect, useState } from "react";
import "./Profile.css";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const emptyAddress = {
  label: "Home",
  firstName: "",
  lastName: "",
  email: "",
  street: "",
  city: "",
  state: "",
  zipcode: "",
  country: "India",
  phone: "",
};

const Profile = () => {
  const { token, userProfile, updateUserProfile } = useContext(StoreContext);
  const navigate = useNavigate();
  const [name, setName] = useState(userProfile?.name || "");
  const [phone, setPhone] = useState(userProfile?.phone || "");
  const [addressForm, setAddressForm] = useState(emptyAddress);

  useEffect(() => {
    if (!token) {
      toast.error("Please login first");
      navigate("/");
    }
  }, [token, navigate]);

  useEffect(() => {
    setName(userProfile?.name || "");
    setPhone(userProfile?.phone || "");
  }, [userProfile]);

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    await updateUserProfile({ name, phone });
  };

  const handleAddAddress = async (event) => {
    event.preventDefault();
    if (!/^\d{10}$/.test(addressForm.phone)) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }
    const existing = Array.isArray(userProfile?.savedAddresses)
      ? userProfile.savedAddresses
      : [];
    const nextAddresses = [
      ...existing,
      {
        ...addressForm,
        email: addressForm.email || userProfile?.email || "",
        _id: `addr-${Date.now()}`,
      },
    ];
    await updateUserProfile({ savedAddresses: nextAddresses });
    setAddressForm(emptyAddress);
  };

  const removeAddress = async (id) => {
    const existing = Array.isArray(userProfile?.savedAddresses)
      ? userProfile.savedAddresses
      : [];
    const nextAddresses = existing.filter((addr) => addr._id !== id);
    await updateUserProfile({ savedAddresses: nextAddresses });
  };

  return (
    <div className="profile-page">
      <div className="profile-header-card">
        <div className="profile-avatar-circle">
          {String(userProfile?.name || "U").charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="section-kicker">YOUR LAZEEZ ACCOUNT</p>
          <h1>{userProfile?.name || "Lazeez Customer"}</h1>
          <p className="profile-email">{userProfile?.email || "Manage your account and addresses"}</p>
        </div>
        <button type="button" className="profile-orders-btn" onClick={() => navigate("/myorders")}>
          View Order History →
        </button>
      </div>

      <div className="profile-grid">
        <form className="profile-card" onSubmit={handleSaveProfile}>
          <h2>Personal Details</h2>
          <label>
            <span>Full Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
            />
          </label>
          <label>
            <span>Email</span>
            <input type="email" value={userProfile?.email || ""} disabled />
          </label>
          <label>
            <span>Phone Number</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
            />
          </label>
          <button type="submit">Save Profile</button>
        </form>

        <div className="profile-card">
          <h2>Saved Delivery Addresses</h2>
          {(userProfile?.savedAddresses || []).length === 0 ? (
            <p className="no-addr-msg">No saved addresses yet. Add one below for 1-click checkout.</p>
          ) : (
            <div className="saved-address-list">
              {(userProfile?.savedAddresses || []).map((addr) => (
                <div key={addr._id} className="saved-address-item">
                  <div>
                    <span className="addr-label-chip">{addr.label || "Home"}</span>
                    <strong>
                      {addr.firstName} {addr.lastName}
                    </strong>
                    <p>
                      {addr.street}, {addr.city}, {addr.state} - {addr.zipcode}
                    </p>
                    <small>📞 {addr.phone}</small>
                  </div>
                  <button type="button" onClick={() => removeAddress(addr._id)}>
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}

          <form className="add-address-form" onSubmit={handleAddAddress}>
            <h3>Add New Address</h3>
            <div className="addr-two-col">
              <select
                value={addressForm.label}
                onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
              >
                <option value="Home">Home</option>
                <option value="Work">Work</option>
                <option value="Other">Other</option>
              </select>
              <input
                type="tel"
                placeholder="10-digit phone"
                value={addressForm.phone}
                onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                required
              />
            </div>
            <div className="addr-two-col">
              <input
                type="text"
                placeholder="First name"
                value={addressForm.firstName}
                onChange={(e) => setAddressForm({ ...addressForm, firstName: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Last name"
                value={addressForm.lastName}
                onChange={(e) => setAddressForm({ ...addressForm, lastName: e.target.value })}
                required
              />
            </div>
            <input
              type="text"
              placeholder="Street / House No. / Landmark"
              value={addressForm.street}
              onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
              required
            />
            <div className="addr-two-col">
              <input
                type="text"
                placeholder="City"
                value={addressForm.city}
                onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="State"
                value={addressForm.state}
                onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                required
              />
            </div>
            <div className="addr-two-col">
              <input
                type="text"
                placeholder="Zip Code"
                value={addressForm.zipcode}
                onChange={(e) => setAddressForm({ ...addressForm, zipcode: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Country"
                value={addressForm.country}
                onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                required
              />
            </div>
            <button type="submit">Add Address</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
