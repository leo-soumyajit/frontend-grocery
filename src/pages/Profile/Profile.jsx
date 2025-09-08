import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";


const Profile = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Popup state
  const [popupMessage, setPopupMessage] = useState("");

  // Address Modal States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [editAddressId, setEditAddressId] = useState(null);

  // Add Address Form State
  const [addForm, setAddForm] = useState({
    houseNumber: "",
    street: "",
    city: "",
    state: "",
    district: "",
    pinCode: "",
    country: "India",
  });

  // Profile Edit Modal State
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", mob_no: "" });

  // Cancel Order Modal State
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelOrderId, setCancelOrderId] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  // NEW: Button-level cancel loading state
  const [cancelButtonLoadingId, setCancelButtonLoadingId] = useState(null);

  const accessToken = localStorage.getItem("accessToken");

  // Check if order can be cancelled (within 20 minutes)
  const canCancelOrder = (placedAt, status) => {
    if (status === "CANCELLED" || status === "DELIVERED" || status === "REJECTED") {
      return false;
    }
    const placedTime = new Date(placedAt);
    const currentTime = new Date();
    const timeDifference = (currentTime - placedTime) / (1000 * 60); // in minutes
    return timeDifference <= 20;
  };

  // Fetch User Profile
  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:8000/api/v1/user-profile/profile", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });
      const result = await res.json();
      if (!res.ok || result.apiError)
        throw new Error(result.apiError || "Failed to fetch profile");
      setUser(result.data);
      setProfileForm({ name: result.data.name, mob_no: result.data.mob_no });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:8000/api/v1/orders/my", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });
      const result = await res.json();
      if (!res.ok || result.apiError)
        throw new Error(result.apiError || "Failed to fetch orders");
      setOrders(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Addresses
  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:8000/api/v1/address/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });
      const result = await res.json();
      if (!res.ok || result.apiError)
        throw new Error(result.apiError || "Failed to fetch addresses");
      setAddresses(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Cancel Order
  const handleCancelOrder = async () => {
    setCancelButtonLoadingId(cancelOrderId); // Begin spinner for this button
    try {
      // setLoading(true); // DO NOT set full-page loading!
      const res = await fetch(`http://localhost:8000/api/v1/orders/cancel/${cancelOrderId}?reason=${encodeURIComponent(cancelReason)}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });
      const result = await res.json();
      if (!res.ok || result.apiError)
        throw new Error(result.apiError || "Failed to cancel order");
      setPopupMessage("Order cancelled successfully!");
      setTimeout(() => setPopupMessage(""), 2000);
      setIsCancelModalOpen(false);
      setCancelReason("");
      setCancelOrderId(null);
      fetchOrders();
    } catch (err) {
      setPopupMessage("Error: " + err.message);
      setTimeout(() => setPopupMessage(""), 2000);
    } finally {
      setCancelButtonLoadingId(null); // Stop spinner
      // setLoading(false); // Not needed
    }
  };

  // Open cancel modal
  const openCancelModal = (orderId) => {
    setCancelOrderId(orderId);
    setIsCancelModalOpen(true);
  };

  // On mount, fetch profile
  useEffect(() => {
    if (!accessToken) {
      setError("User not authenticated.");
      return;
    }
    fetchProfile();
  }, []);

  // Fetch tab data on tab change
  useEffect(() => {
    if (activeTab === "orders") {
      fetchOrders();
    } else if (activeTab === "addresses") {
      fetchAddresses();
    } else if (activeTab === "profile") {
      fetchProfile();
    }
  }, [activeTab]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleEditClick = (addr) => {
    setEditForm(addr);
    setEditAddressId(addr.id);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/address/update/${editAddressId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editForm),
      });
      const result = await res.json();
      if (!res.ok || result.apiError) throw new Error(result.apiError || "Failed to update address");
      setPopupMessage(result.data);
      setTimeout(() => setPopupMessage(""), 2000);
      setIsEditModalOpen(false);
      fetchAddresses();
    } catch (err) {
      setPopupMessage("Error: " + err.message);
      setTimeout(() => setPopupMessage(""), 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8000/api/v1/address/delete/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const result = await res.json();
      if (!res.ok || result.apiError) throw new Error(result.apiError || "Failed to delete address");
      setPopupMessage(result.data);
      setTimeout(() => setPopupMessage(""), 2000);
      fetchAddresses();
    } catch (err) {
      setPopupMessage("Error: " + err.message);
      setTimeout(() => setPopupMessage(""), 2000);
    } finally {
      setLoading(false);
    }
  };

  // Add Address handler
  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await fetch("http://localhost:8000/api/v1/address/add", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(addForm),
      });
      const result = await res.json();
      if (!res.ok || result.apiError)
        throw new Error(result.apiError || "Failed to add address");
      setPopupMessage("Address added successfully!");
      setTimeout(() => setPopupMessage(""), 2000);
      setIsAddModalOpen(false);
      // Reset form
      setAddForm({
        houseNumber: "",
        street: "",
        city: "",
        state: "",
        district: "",
        pinCode: "",
        country: "India",
      });
      // Ensure user is shown addresses
      setActiveTab("addresses");
      fetchAddresses();
    } catch (err) {
      setPopupMessage("Error: " + err.message);
      setTimeout(() => setPopupMessage(""), 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await fetch("http://localhost:8000/api/v1/user-profile/update", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profileForm),
      });
      const result = await res.json();
      if (!res.ok || result.apiError) throw new Error(result.apiError || "Failed to update profile");
      setPopupMessage("Profile updated successfully!");
      setTimeout(() => setPopupMessage(""), 2000);
      setIsProfileModalOpen(false);
      fetchProfile();
    } catch (err) {
      setPopupMessage("Error: " + err.message);
      setTimeout(() => setPopupMessage(""), 2000);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return <div className="p-6 text-lg text-center text-green-700">Loading...</div>;
  if (error)
    return (
      <div className="p-6 text-red-600 font-semibold text-center">{error}</div>
    );

  return (
    <div className="min-h-screen bg-white py-12 px-5 max-w-6xl mx-auto">
      {popupMessage && (
        <div className="fixed top-5 right-5 bg-green-600 text-white px-5 py-3 rounded-lg shadow-lg z-50 animate-fade-in">
          {popupMessage}
        </div>
      )}

      {/* Heading and Buttons Right Aligned */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-extrabold text-green-800 select-none">
          My Account
        </h1>
        <div className="flex gap-3">
          <NavLink to="/">
            <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-md transition">
              Back to Home
            </button>
          </NavLink>
          <button
            onClick={() => setIsProfileModalOpen(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-md transition"
          >
            Edit Profile
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("accessToken");
              window.location.href = "/login";
            }}
            className="border border-blue-600 text-blue-600 px-4 py-2 rounded-full text-sm hover:bg-blue-100 transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <nav className="flex space-x-5 border-b border-gray-300 mb-10 text-lg font-semibold text-green-600">
        {["profile", "orders", "addresses"].map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabChange(tab)}
            className={`pb-2 border-b-4 transition-colors duration-300 ${
              activeTab === tab
                ? "border-green-600 text-green-900"
                : "border-transparent hover:text-green-700"
            }`}
          >
            {tab === "profile" && "Profile Info"}
            {tab === "orders" && "My Orders"}
            {tab === "addresses" && "My Addresses"}
          </button>
        ))}
      </nav>

      {/* Profile Section */}
      {activeTab === "profile" && user && (
        <section className="bg-green-50 rounded-xl shadow-md p-8 max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl font-bold text-green-700 mb-4">User Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-green-900">
            <div>
              <span className="font-semibold">Name:</span> <p className="inline">{user.name}</p>
            </div>
            <div>
              <span className="font-semibold">Email:</span> <p className="inline">{user.email}</p>
            </div>
            <div>
              <span className="font-semibold">Phone:</span> <p className="inline">{user.mob_no}</p>
            </div>
          </div>
        </section>
      )}

      {/* Orders Section */}
      {activeTab === "orders" && (
        <section className="space-y-8 max-w-4xl mx-auto">
          {orders.length === 0 ? (
            <p className="text-center text-gray-400 text-lg select-none">
              No orders found.
            </p>
          ) : (
            orders.map((order) => (
              <article
                key={order.id}
                className={`bg-white rounded-lg p-7 border-2 shadow-sm ${
                  order.status === "DELIVERED"
                    ? "border-green-500"
                    : order.status === "PENDING"
                    ? "border-yellow-400"
                    : order.status === "CANCELLED" || order.status === "REJECTED"
                    ? "border-red-500"
                    : "border-gray-200"
                }`}
              >
                <header className="flex justify-between items-center mb-5">
                  <div className="space-y-1">
                    <p className="font-bold text-green-800">
                      Order ID: {order.id}
                    </p>
                    <p>
                      Status:{" "}
                      <span
                        className={`font-bold ${
                          order.status === "DELIVERED"
                            ? "text-green-700"
                            : order.status === "PENDING"
                            ? "text-yellow-600"
                            : order.status === "CANCELLED" ||
                              order.status === "REJECTED"
                            ? "text-red-600"
                            : "text-gray-600"
                        }`}
                      >
                        {order.status}
                      </span>
                    </p>
                    <p>
                      Placed At: {new Date(order.placedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-green-700 font-bold text-lg mb-2">
                      ₹{order.totalAmount.toLocaleString()}
                    </div>
                    {canCancelOrder(order.placedAt, order.status) && (
                      <button
                        onClick={() => openCancelModal(order.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-semibold shadow-sm transition flex items-center justify-center"
                        disabled={cancelButtonLoadingId === order.id}
                      >
                        {cancelButtonLoadingId === order.id ? (
                          <svg
                            className="animate-spin h-5 w-5 mr-2 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                            ></path>
                          </svg>
                        ) : null}
                        Cancel Order
                      </button>
                    )}
                  </div>
                </header>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">Items:</h3>
                  <ul className="divide-y divide-gray-100">
                    {order.items.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between py-3"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                            className="w-16 h-16 object-cover rounded-xl shadow"
                            loading="lazy"
                          />
                          <div>
                            <span className="font-semibold text-green-800">
                              {item.productName}
                            </span>
                            <span className="block text-sm text-gray-600">
                              {item.weight}
                            </span>
                            <span className="block text-sm text-gray-500">
                              Qty: {item.quantity}
                            </span>
                          </div>
                        </div>
                        <span className="font-bold text-green-700 text-base">
                          ₹{item.price.toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {/* Addresses Section */}
      {activeTab === "addresses" && (
        <section className="space-y-6 max-w-3xl mx-auto">
          {/* Add Address button */}
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 bg-white border border-red-500 text-red-500 font-bold py-2 px-4 rounded-full text-lg hover:bg-red-50 transition"
            >
              <span className="text-xl font-bold">+</span>
              Add Address
            </button>
          </div>
          {addresses.length === 0 ? (
            <p className="text-center text-gray-400 text-lg select-none">
              No addresses found.
            </p>
          ) : (
            addresses.map((addr) => (
              <div
                key={addr.id}
                className={`p-6 rounded-xl border shadow-md transition-shadow duration-300 ${
                  addr.isActive
                    ? "border-green-600 bg-green-50 shadow-lg"
                    : "border-gray-300 bg-white hover:shadow-lg"
                }`}
              >
                <p className="font-semibold text-green-900">
                  {addr.houseNumber}, {addr.street}
                </p>
                <p className="text-green-800">
                  {addr.city}, {addr.district}
                </p>
                <p className="text-green-800">
                  {addr.state} - {addr.pinCode}
                </p>
                <p className="text-green-800">{addr.country}</p>
                {addr.isActive && (
                  <span className="text-green-700 font-semibold mt-3 inline-block">
                    Active Address
                  </span>
                )}
                <div className="mt-4 flex gap-4">
                  <button
                    onClick={() => handleEditClick(addr)}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md shadow-sm transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteClick(addr.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md shadow-sm transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Cancel Order Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 max-w-md w-full shadow-xl">
            <div className="flex justify-center items-center mb-6">
              <span className="text-3xl font-bold text-red-600">Cancel Order</span>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleCancelOrder(); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for cancellation:
                </label>
                <textarea
                  placeholder="Please provide a reason for cancelling this order..."
                  required
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  rows={4}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md py-3 transition text-lg flex items-center justify-center"
                disabled={cancelButtonLoadingId === cancelOrderId}
              >
                {cancelButtonLoadingId === cancelOrderId ? (
                  <svg
                    className="animate-spin h-5 w-5 mr-2 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                ) : null}
                Cancel Order
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCancelModalOpen(false);
                  setCancelReason("");
                  setCancelOrderId(null);
                }}
                className="w-full mt-2 border border-gray-300 rounded-md py-2 text-gray-500 hover:bg-gray-100 transition"
                disabled={cancelButtonLoadingId === cancelOrderId}
              >
                Keep Order
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Address Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 max-w-md w-full shadow-xl">
            <div className="flex justify-center items-center mb-6">
              <span className="text-4xl font-bold text-purple-600 mr-2">+</span>
              <span className="text-3xl font-bold text-red-600">Add Address</span>
            </div>
            <form onSubmit={handleAddAddress} className="space-y-4">
              <input
                type="text"
                placeholder="HouseNumber"
                required
                value={addForm.houseNumber}
                onChange={(e) => setAddForm({ ...addForm, houseNumber: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400"
              />
              <input
                type="text"
                placeholder="Street"
                required
                value={addForm.street}
                onChange={(e) => setAddForm({ ...addForm, street: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400"
              />
              <input
                type="text"
                placeholder="City"
                required
                value={addForm.city}
                onChange={(e) => setAddForm({ ...addForm, city: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400"
              />
              <input
                type="text"
                placeholder="District"
                required
                value={addForm.district}
                onChange={(e) => setAddForm({ ...addForm, district: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400"
              />
              <input
                type="text"
                placeholder="State"
                required
                value={addForm.state}
                onChange={(e) => setAddForm({ ...addForm, state: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400"
              />
              <input
                type="text"
                placeholder="PinCode"
                required
                value={addForm.pinCode}
                onChange={(e) => setAddForm({ ...addForm, pinCode: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400"
              />
              <input
                type="text"
                placeholder="Country"
                required
                value={addForm.country}
                onChange={(e) => setAddForm({ ...addForm, country: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400"
              />
              <button
                type="submit"
                className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md py-3 transition text-lg"
              >
                Save Address
              </button>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="w-full mt-2 border border-gray-300 rounded-md py-2 text-gray-500 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Address Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl overflow-auto max-h-[90vh]">
            <h2 className="text-xl font-bold mb-5 text-green-700">Edit Address</h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              {["houseNumber", "street", "city", "district", "state", "pinCode", "country"].map(
                (field) => (
                  <input
                    key={field}
                    type="text"
                    value={editForm[field] || ""}
                    onChange={(e) => setEditForm({ ...editForm, [field]: e.target.value })}
                    placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                    required
                  />
                )
              )}
              <div className="flex justify-end gap-4 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-5 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-md font-semibold shadow-sm transition"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl overflow-auto max-h-[90vh]">
            <h2 className="text-xl font-bold mb-5 text-green-700">Edit Profile</h2>
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                placeholder="Name"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                required
              />
              <input
                type="text"
                value={profileForm.mob_no}
                onChange={(e) => setProfileForm({ ...profileForm, mob_no: e.target.value })}
                placeholder="Mobile Number"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                required
              />
              <div className="flex justify-end gap-4 pt-3">
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(false)}
                  className="px-5 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-md font-semibold shadow-sm transition"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          0% {opacity: 0;}
          100% {opacity: 1;}
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease forwards;
        }
      `}</style>
    </div>
  );
};

export default Profile;
