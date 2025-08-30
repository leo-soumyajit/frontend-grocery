import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { NavLink, useNavigate } from 'react-router-dom';

const RationPage = () => {
  const [rationItems, setRationItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRationItems = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        toast.error("Authentication token missing. Please log in.", { position: "top-right" });
        navigate("/login");
        return;
      }
      try {
        const res = await fetch("http://localhost:8000/api/v1/ration/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const result = await res.json();
        if (!res.ok || result.apiError) {
          throw new Error(result.apiError || "Failed to fetch ration list");
        }
        setRationItems(result.data?.items || []);
      } catch (err) {
        console.error(err);
        toast.error("Error fetching ration list.", { position: "top-right" });
      }
      setLoading(false);
    };
    fetchRationItems();
  }, [navigate]);

  const totalAmount = rationItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleQuantityChange = (productId, newQuantity) => {
    setRationItems(items =>
      items.map(item =>
        item.productId === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );
  };

  const handleUpdateQuantity = async (productId, quantity) => {
    if (quantity < 1) {
      toast.warning("Quantity must be at least 1", { position: "top-right" });
      return;
    }
    const token = localStorage.getItem("accessToken");
    if (!token) {
      toast.error("Authentication token missing. Please log in.", { position: "top-right" });
      navigate("/login");
      return;
    }
    try {
      const res = await fetch("http://localhost:8000/api/v1/ration/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, quantity }),
      });
      const result = await res.json();
      if (!res.ok || result.apiError) {
        throw new Error(result.apiError || "Failed to update quantity");
      }
      toast.success("✅ Quantity updated successfully", { position: "top-right" });
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to update quantity: " + err.message, { position: "top-right" });
    }
  };

  const handleRemoveItem = async (productId) => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      toast.error("Authentication token missing. Please log in.", { position: "top-right" });
      navigate("/login");
      return;
    }
    try {
      const res = await fetch(`http://localhost:8000/api/v1/ration/delete/${productId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      if (!res.ok || result.apiError) {
        throw new Error(result.apiError || "Failed to delete ration item");
      }
      setRationItems(prev => prev.filter(item => item.productId !== productId));
      toast.success(result.data || "Ration item deleted successfully.", { position: "top-right" });
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to delete item: " + err.message, { position: "top-right" });
    }
  };

  const handleCheckout = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      toast.error("Authentication token missing. Please log in.", { position: "top-right" });
      navigate("/login");
      return;
    }
    try {
      const res = await fetch("http://localhost:8000/api/v1/ration/checkout", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      if (!res.ok || result.apiError) {
        throw new Error(result.apiError || "Checkout failed");
      }
      toast.success(result.data || "✅ Products added to your cart. Please checkout the cart.", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "colored",
        icon: "🛒",
      });
    } catch (err) {
      console.error(err);
      toast.error("❌ Checkout failed: " + err.message, { position: "top-right" });
    }
  };

  const handleDeleteRationList = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      toast.error("Authentication token missing. Please log in.", { position: "top-right" });
      navigate("/login");
      return;
    }
    try {
      const res = await fetch("http://localhost:8000/api/v1/ration/delete", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const result = await res.json();
        throw new Error(result.apiError || "Failed to delete ration list");
      }
      setRationItems([]); // Clear local state
      toast.success("Ration list deleted successfully.", { position: "top-right" });
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to delete ration list: " + err.message, { position: "top-right" });
    }
  };

  return (
    <div className="m-4">
      <h1 className="text-3xl font-extrabold text-green-800 mb-7 flex items-center gap-2">🛒 My Ration List</h1>

      <div className="flex flex-col lg:flex-row gap-7">
        {/* Ration Items Section */}
        <div className="bg-white w-full lg:w-[65%] rounded-2xl shadow-lg relative border border-green-100">
          <div className="flex flex-col gap-6 p-5 mb-32 max-h-[65vh] overflow-y-auto">
            {loading ? (
              <p className="text-center text-green-600 font-semibold py-12 text-xl">Loading...</p>
            ) : rationItems.length > 0 ? (
              rationItems.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col md:flex-row justify-between items-center gap-6 p-5 rounded-xl shadow-md hover:shadow-xl border border-green-100 hover:border-green-400 bg-green-50 transition-all"
                >
                  <div className="flex items-center gap-6 flex-1">
                    <img
                      src={item.productImageUrl}
                      alt={item.productName}
                      className="w-20 h-20 object-cover rounded-xl shadow-md bg-white"
                      loading="lazy"
                    />
                    <div className="text-left flex flex-col gap-1">
                      <h2 className="text-xl font-bold text-green-900 mb-1">{item.productName}</h2>
                      <div className="text-sm text-green-900 mb-1 font-medium">
                        <span>
                          You get <span className="font-semibold text-green-900">{item.totalQuantity} {item.unitLabel}</span>
                        </span>
                        <span className="mx-2 text-gray-400">|</span>
                        <span>
                          For <span className="font-semibold text-green-900">₹{item.price?.toFixed(2) * item.quantity}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quantity input and update button */}
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(item.productId, Number(e.target.value))}
                      className="w-16 text-center rounded border border-green-300 focus:border-green-500 focus:ring-1 ring-green-200 transition"
                    />
                    <button
                      onClick={() => handleUpdateQuantity(item.productId, item.quantity)}
                      className="py-2 px-4 bg-green-700 text-white font-semibold rounded-full shadow hover:bg-green-900 active:bg-green-800 transition-all"
                    >
                      Update
                    </button>
                    <button
                      onClick={() => handleRemoveItem(item.productId)}
                      className="py-2 px-4 bg-red-600 text-white font-semibold rounded-full shadow hover:bg-red-700 active:bg-red-800 transition-all"
                    >
                      Remove
                    </button>
                  </div>

                  <p className="text-lg font-semibold text-green-900">
                    Total: ₹{(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-center text-green-600 font-semibold py-12 text-xl">Your ration list is empty 🛒</p>
            )}
          </div>

          {/* Checkout & Delete Buttons */}
          {rationItems.length > 0 && (
            <div className="absolute bottom-4 right-4 flex gap-4">
              <button
                onClick={handleCheckout}
                className="py-3 px-8 bg-green-700 text-white font-semibold rounded-full shadow hover:bg-green-900 active:bg-green-800 transition-all"
              >
                Checkout
              </button>
              <button
                onClick={handleDeleteRationList}
                className="py-3 px-8 bg-red-600 text-white font-semibold rounded-full shadow hover:bg-red-700 active:bg-red-800 transition-all"
              >
                Delete All
              </button>
            </div>
          )}
        </div>

        {/* Price Details Section */}
        <div className="w-full lg:w-[30%] bg-green-50 p-5 rounded-2xl shadow-lg border border-green-100">
          <h2 className="text-xl font-bold text-green-800 text-center mb-2">💰 Price Details</h2>
          <div className="h-[2px] bg-green-200 mb-4"></div>

          {rationItems.map((item, index) => (
            <div className="flex items-center justify-between py-3 text-base text-green-900 font-medium" key={index}>
              <div className="flex items-center gap-3">
                <img src={item.productImageUrl} alt={item.productName} className="w-10 h-10 object-cover rounded shadow" />
                <span>{item.productName}</span>
                <span className="text-xs text-gray-600">({item.totalQuantity} {item.unitLabel})</span>
              </div>
              <span>₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}

          <div className="h-[2px] bg-green-200 mt-4 mb-3"></div>
          <div className="flex justify-between font-bold text-lg text-green-900">
            <span>Total</span>
            <span>₹{totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <NavLink to="/">
        <button className="py-2 px-5 mt-8 bg-green-700 text-white font-semibold rounded-full shadow hover:bg-green-900 active:bg-green-800 transition-all">
          Add more Products
        </button>
      </NavLink>
    </div>
  );
};

export default RationPage;
