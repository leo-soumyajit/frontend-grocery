import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { NavLink, useNavigate } from 'react-router-dom';

const Cart = () => {
  const [cartData, setCartData] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCartItems = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        toast.error("Authentication token missing. Please log in.");
        navigate("/login");
        return;
      }

      try {
        const res = await fetch("http://localhost:8000/api/v1/cart", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await res.json();
        if (!res.ok || result.apiError) {
          throw new Error(result.apiError || "Failed to fetch cart");
        }

        // Now includes productName, imageUrl, and unit breakdown
        const mappedData = result.data.map(item => ({
          id: item.id,
          productId: item.productId,
          productName: item.productName,
          imageUrl: item.imageUrl,
          quantity: item.quantity,                 // count of item ordered (number of packs/units)
          totalQuantity: item.totalQuantity,        // total quantity user will get (e.g. 100 gm)
          totalPrice: item.totalPrice,              // total amount for that pack
          unitLabel: item.unitLabel,
          unitPrice: item.unitPrice ?? item.totalPrice / item.totalQuantity, // per qty price for reference
        }));

        setCartData(mappedData);
      } catch (err) {
        console.error(err);
        toast.error("Error fetching cart items.");
      }
    };

    fetchCartItems();
  }, [navigate]);

  const handleRemove = async (productId) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        toast.error("Authentication token missing.");
        return;
      }

      const res = await fetch(`http://localhost:8000/api/v1/cart/${productId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const result = await res.json();
        throw new Error(result.apiError || "Failed to delete item.");
      }

      setCartData(prev => prev.filter(item => item.productId !== productId));
      toast.success("🗑️ Item removed from cart", { autoClose: 3000 });
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to remove item: " + err.message);
    }
  };

  const totalAmount = cartData.reduce((acc, item) => acc + item.totalPrice, 0);

  const handleManageAddress = () => {
    navigate("/address");
  };

  return (
    <div className="m-4">
      <h1 className="text-3xl font-extrabold text-green-800 mb-7 flex items-center gap-2">🛒 My Items</h1>

      <div className="flex flex-col lg:flex-row gap-7">
        {/* Cart Section */}
        <div className="bg-white w-full lg:w-[65%] rounded-2xl shadow-lg relative border border-green-100">
          <div className="flex flex-col gap-6 p-5 mb-24 max-h-[65vh] overflow-y-auto">
            {cartData.length > 0 ? (
              cartData.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col md:flex-row justify-between items-center gap-6 p-5 rounded-xl shadow-md hover:shadow-xl border border-green-100 hover:border-green-400 bg-green-50 transition-all"
                >
                  <div className="flex items-center gap-6 flex-1">
                    {/* Product Image */}
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-20 h-20 object-cover rounded-xl shadow-md bg-white"
                      loading="lazy"
                    />
                    <div className="text-left flex flex-col gap-1">
                      <h2 className="text-xl font-bold text-green-900 mb-1">{item.productName}</h2>
                      <div className="text-sm text-green-900 mb-1 font-medium">
                        <span>
                          You get{" "}
                          <span className="font-semibold text-green-900">
                            {item.totalQuantity} {item.unitLabel}
                          </span>
                        </span>
                        <span className="mx-2 text-gray-400">|</span>
                        <span>
                          For <span className="font-semibold text-green-900">₹{item.totalPrice?.toFixed(2)}</span>
                        </span>
                      </div>
                      <div className="text-xs text-gray-600">
                        Ordered: <span className="font-semibold text-green-800">{item.quantity}</span>
                        {"  "}pack{item.quantity > 1 ? "s" : ""}
                      </div>
                      <div className="text-xs text-gray-500 italic mt-1">
                        <span>Per {item.unitLabel}: ₹{item.unitPrice?.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-lg font-semibold text-green-900">
                    Total: ₹{item.totalPrice.toFixed(2)}
                  </p>
                  <button
                    onClick={() => handleRemove(item.productId)}
                    className="py-2 px-5 bg-green-700 text-white font-semibold rounded-full shadow hover:bg-green-900 active:bg-green-800 transition-all"
                  >
                    Remove
                  </button>
                </div>
              ))
            ) : (
              <p className="text-center text-green-600 font-semibold py-12 text-xl">Your cart is empty 🛒</p>
            )}
          </div>

          {/* Manage Address Button */}
          {cartData.length > 0 && (
            <div className="absolute bottom-0 bg-white w-full p-4 shadow-inner rounded-b-2xl z-10 flex justify-between items-center border-t border-green-100">
              <p className="text-2xl font-bold text-green-800 flex items-center">₹{totalAmount.toFixed(2)}</p>
              <button
                className="py-2 px-5 bg-green-700 text-white font-semibold rounded-full shadow hover:bg-green-900 active:bg-green-800 transition-all"
                onClick={handleManageAddress}
              >
                Manage Address
              </button>
            </div>
          )}
        </div>

        {/* Price Details Section */}
        <div className="w-full lg:w-[30%] bg-green-50 p-5 rounded-2xl shadow-lg border border-green-100">
          <h2 className="text-xl font-bold text-green-800 text-center mb-2">💰 Price Details</h2>
          <div className="h-[2px] bg-green-200 mb-4"></div>

          {cartData.map((item, index) => (
            <div className="flex items-center justify-between py-3 text-base text-green-900 font-medium" key={index}>
              <div className="flex items-center gap-3">
                <img src={item.imageUrl} alt={item.productName} className="w-10 h-10 object-cover rounded shadow" />
                <span>{item.productName}</span>
                <span className="text-xs text-gray-600">
                  ({item.totalQuantity} {item.unitLabel})
                </span>
              </div>
              <span>₹{item.totalPrice.toFixed(2)}</span>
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

export default Cart;
