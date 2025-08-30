import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { NavLink, useNavigate } from 'react-router-dom';

const Address = () => {
  const [addresses, setAddresses] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderAmount, setOrderAmount] = useState(0);
  const [placingOrder, setPlacingOrder] = useState(false); // Loading state
  const token = localStorage.getItem('accessToken');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/v1/address/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          throw new Error('Failed to fetch addresses');
        }

        const result = await res.json();
        setAddresses(result.data || []);
        const active = result.data?.find((a) => a.isActive);
        setActiveId(active?.id || null);
      } catch (err) {
        console.error(err);
        toast.error('Error fetching addresses');
      }
    };

    fetchAddresses();
  }, [token]);

  const handleSetActive = async (id) => {
    try {
      const res = await fetch(`http://localhost:8000/api/v1/address/set-active/${id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Failed to set active address');
      toast.success('Address set as active');
      setActiveId(id);
    } catch (err) {
      console.error(err);
      toast.error('Could not set address as active');
    }
  };

  const handlePlaceOrder = async () => {
    if (!activeId) {
      toast.warning('Please select an address first');
      return;
    }

    try {
      setPlacingOrder(true);
      const res = await fetch('http://localhost:8000/api/v1/orders/place', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Failed to place order');

      const result = await res.json();
      setOrderAmount(result.totalAmount || 0);
      setOrderSuccess(true);
    } catch (err) {
      console.error(err);
      toast.error('❌ Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="m-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-extrabold text-green-800 mb-6 select-none flex items-center gap-3">
        📍 My Addresses
      </h1>

      {addresses.length > 0 ? (
        <div className="grid gap-6">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`bg-white p-5 rounded-xl shadow-md border-2 transition-all duration-300 ${
                addr.id === activeId
                  ? 'border-green-600 bg-green-50 shadow-lg'
                  : 'border-gray-200 hover:border-green-400'
              }`}
            >
              <p className="mb-1 text-gray-800 font-semibold text-lg">{addr.houseNumber}, {addr.street}</p>
              <p className="text-gray-700">{addr.city}, {addr.district}</p>
              <p className="text-gray-700">{addr.state} - {addr.pinCode}</p>
              <p className="text-gray-700">{addr.country}</p>

              <button
                onClick={() => handleSetActive(addr.id)}
                className={`mt-4 px-5 py-2 text-white rounded-full font-semibold shadow-md transition-colors duration-300 ${
                  addr.id === activeId ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {addr.id === activeId ? '✔ Active' : 'Set as Active'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500 text-lg py-12 select-none">No addresses found.</p>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8">
        <NavLink to="/add-address" className="w-full sm:w-auto">
          <button className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-full font-semibold shadow-md transition">
            ➕ Add Address
          </button>
        </NavLink>

        <button
          onClick={handlePlaceOrder}
          disabled={!activeId || placingOrder}
          className={`w-full sm:w-auto px-8 py-3 rounded-full text-white font-semibold flex justify-center items-center gap-3 transition-colors duration-300 ${
            activeId
              ? 'bg-green-600 hover:bg-green-700 active:bg-green-800 cursor-pointer'
              : 'bg-gray-400 cursor-not-allowed'
          }`}
        >
          {placingOrder ? (
            <>
              <svg
                className="animate-spin h-6 w-6 text-white"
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
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8H4z"
                />
              </svg>
              Placing...
            </>
          ) : (
            '🛒 Place Order'
          )}
        </button>
      </div>

      {/* Order Success Modal */}
      {orderSuccess && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-60 z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full text-center space-y-4">
            <h2 className="text-2xl font-extrabold text-green-700 select-none">✅ Order Placed!</h2>
            <p className="text-gray-700 select-text">
              Your order has been placed successfully.<span className="font-semibold"></span>
            </p>
            <button
              onClick={() => {
                setOrderSuccess(false);
                navigate("/");
              }}
              className="mt-4 bg-red-600 hover:bg-red-700 active:bg-red-800 transition-colors duration-300 text-white px-6 py-2 rounded-full font-semibold shadow"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Address;
