// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { motion, AnimatePresence } from "framer-motion";
// import AdminNavbar from "../../component/adminNavbar/AdminNavbar";

// const statusStyles = {
//   PENDING: "bg-yellow-100 text-yellow-800",
//   DELIVERED: "bg-green-100 text-green-800",
//   CANCELLED: "bg-red-100 text-red-600",
//   REJECTED: "bg-gray-100 text-gray-700",
//   ACCEPTED: "bg-blue-100 text-blue-600",
// };

// const statusLabel = {
//   PENDING: "Pending",
//   DELIVERED: "Delivered",
//   CANCELLED: "Cancelled",
//   REJECTED: "Rejected",
//   ACCEPTED: "Accepted",
// };

// const AdminOrders = () => {
//   const [orders, setOrders] = useState([]);
//   const [activeOrder, setActiveOrder] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const accessToken = localStorage.getItem("accessToken");
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (!accessToken) {
//       navigate("/login");
//       return;
//     }
//     const fetchOrders = async () => {
//       setLoading(true);
//       try {
//         const res = await fetch("http://localhost:8000/api/v1/orders/all", {
//           method: "GET",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${accessToken}`,
//           },
//         });
//         const data = await res.json();
//         if (Array.isArray(data.data)) {
//           setOrders(data.data.sort((a, b) => b.orderId - a.orderId));
//           setActiveOrder(data.data.length ? data.data[0] : null);
//         } else {
//           setOrders([]);
//         }
//       } catch (error) {
//         setOrders([]);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchOrders();
//   }, [accessToken, navigate]);

//   function formatDate(dt) {
//     if (!dt) return "N/A";
//     try {
//       return new Date(dt).toLocaleString("en-IN", {
//         dateStyle: "medium",
//         timeStyle: "short",
//       });
//     } catch {
//       return dt;
//     }
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-green-50 to-green-100">
//       <AdminNavbar />
//       <div className="w-full px-4 py-10">
//         <div className="flex gap-6 w-full justify-center items-start">
//           {/* Wider Orders List */}
//           <div className="flex-[2.3] rounded-2xl bg-white shadow-lg border border-green-100 overflow-hidden max-w-full">
//             <div className="p-6">
//               <div className="flex justify-between items-center mb-6">
//                 <h2 className="text-3xl font-extrabold text-green-900">Orders</h2>
//                 <span className="text-green-600 font-semibold">{orders.length} orders</span>
//               </div>
//               <div className="grid grid-cols-7 gap-2 px-4 py-3 border-b text-xs font-semibold text-green-800 bg-green-50">
//                 <div>Order #</div>
//                 <div>Date</div>
//                 <div className="col-span-2">Customer</div>
//                 <div>Total</div>
//                 <div>Status</div>
//                 <div></div>
//               </div>
//               {loading ? (
//                 <div className="p-10 text-center text-green-400 font-semibold">Loading...</div>
//               ) : orders.length === 0 ? (
//                 <div className="p-10 text-center text-green-400 font-semibold">No orders found.</div>
//               ) : (
//                 <div className="max-h-[75vh] overflow-y-auto custom-scrollbar">
//                   <AnimatePresence>
//                     {orders.map((order) => (
//                       <motion.div
//                         layout
//                         key={order.orderId}
//                         className={`grid grid-cols-7 gap-2 px-4 py-3 items-center cursor-pointer select-text transition ${
//                           activeOrder?.orderId === order.orderId ? "bg-green-100" : "bg-white"
//                         } hover:bg-green-50`}
//                         onClick={() => setActiveOrder(order)}
//                         initial={{ opacity: 0, y: 8 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         exit={{ opacity: 0, y: -4 }}
//                       >
//                         <div className="font-mono font-bold whitespace-nowrap text-green-900">
//                           #{order.orderId}
//                         </div>
//                         <div className="text-green-700 text-xs whitespace-nowrap">
//                           {formatDate(order.placedAt)}
//                         </div>
//                         <div className="col-span-2 flex flex-col justify-center">
//                           <div className="font-medium text-green-900 truncate">{order.customerName}</div>
//                           <div className="text-green-600 truncate">{order.customerEmail}</div>
//                         </div>
//                         <div className="text-green-700 font-semibold whitespace-nowrap">
//                           ₹{order.totalAmount}
//                         </div>
//                         <div>
//                           <span
//                             className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
//                               statusStyles[order.status] || "bg-gray-100 text-gray-700"
//                             }`}
//                           >
//                             {statusLabel[order.status] || order.status}
//                           </span>
//                         </div>
//                         <div className="text-green-600 text-xs font-semibold">View</div>
//                       </motion.div>
//                     ))}
//                   </AnimatePresence>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Slightly narrower details panel with horizontal margin */}
//           <div className="w-[600px] mx-auto rounded-3xl bg-white shadow-lg border border-green-100 overflow-auto max-h-[90vh] p-8">
//             {activeOrder ? (
//               <motion.div
//                 key={activeOrder.orderId}
//                 initial={{ opacity: 0, x: 32 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 exit={{ opacity: 0, x: -32 }}
//                 transition={{ duration: 0.2 }}
//               >
//                 {/* Header */}
//                 <div className="flex justify-between items-start">
//                   <div>
//                     <h3 className="font-mono text-green-900 font-extrabold text-xl mb-1">
//                       Order #{activeOrder.orderId}
//                     </h3>
//                     <p className="text-green-600 text-sm">
//                       Placed on {formatDate(activeOrder.placedAt)}
//                     </p>
//                   </div>
//                   <span
//                     className={`px-4 py-1 rounded-full text-sm font-semibold ${
//                       statusStyles[activeOrder.status] || "bg-gray-100 text-gray-700"
//                     }`}
//                   >
//                     {statusLabel[activeOrder.status] || activeOrder.status}
//                   </span>
//                 </div>

//                 {/* Customer Info */}
//                 <div className="flex items-center gap-4 mb-5">
//                   <div className="w-12 h-12 flex items-center justify-center rounded-full bg-green-300 text-xl font-bold text-green-900 shadow">
//                     {activeOrder.customerName
//                       ? activeOrder.customerName
//                           .split(" ")
//                           .map(w => w[0])
//                           .join("")
//                           .substring(0, 2).toUpperCase()
//                       : "NA"}
//                   </div>
//                   <div>
//                     <p className="font-semibold text-green-900">{activeOrder.customerName || "N/A"}</p>
//                     <p className="text-green-600 text-sm">{activeOrder.customerEmail || "N/A"}</p>
//                     <p className="text-green-600 text-sm">{activeOrder.mob_no || "N/A"}</p>
//                     <p className="text-green-700 mt-1 text-sm">
//                       <strong>Address:</strong>{" "}
//                       {activeOrder.addresses
//                         ? `${activeOrder.addresses.houseNumber}, ${activeOrder.addresses.street}, ${activeOrder.addresses.city}, ${activeOrder.addresses.state}, ${activeOrder.addresses.pinCode}, ${activeOrder.addresses.country}`
//                         : "N/A"}
//                     </p>
//                   </div>
//                 </div>

//                 {/* Items */}
//                 <div>
//                   <h4 className="text-lg font-semibold text-green-800 mb-4 flex items-center gap-2">
//                     🛒 Order Items
//                   </h4>
//                   <div className="overflow-auto rounded-xl bg-green-50 border border-green-100 p-4 shadow-inner max-h-[50vh]">
//                     {activeOrder.items.map((item, idx) => (
//                       <div key={idx} className="flex items-center justify-between">
//                         <div className="flex items-center gap-4 min-w-0">
//                           <img
//                             src={item.imageUrl}
//                             alt={item.productName}
//                             className="w-16 h-16 object-cover rounded-xl border border-green-200"
//                           />
//                           <div className="min-w-0">
//                             <p className="font-semibold text-green-900 truncate">{item.productName}</p>
//                             <p className="text-green-700 truncate text-xs">Weight: {item.weight}</p>
//                             <p className="text-green-700 text-xs">Quantity: {item.quantity}</p>
//                           </div>
//                         </div>
//                         <div className="text-right font-semibold text-green-900">
//                           <div>{`₹${item.price} × ${item.quantity}`}</div>
//                           <div className="text-sm text-green-800 font-semibold">{`₹${(item.price * item.quantity).toFixed(2)}`}</div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>

//                 {/* Total */}
//                 <div className="mt-8 pt-6 border-t border-green-100 flex justify-end">
//                   <span className="text-3xl font-black text-green-900">Total: ₹{activeOrder.totalAmount}</span>
//                 </div>
//               </motion.div>
//             ) : (
//               <div className="h-full flex items-center justify-center text-lg select-none text-green-400">
//                 Select an order to view details
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//       <style>{`
//         .custom-scrollbar::-webkit-scrollbar {
//           width: 8px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-track {
//           background: #def7e1;
//           border-radius: 8px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-thumb {
//           background-color: #7dc99e;
//           border-radius: 8px;
//           border: 2px solid #def7e1;
//         }
//       `}</style>
//     </div>
//   );
// };

// export default AdminOrders;
// final




import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import AdminNavbar from "../../component/adminNavbar/AdminNavbar";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const statusStyles = {
  PENDING: "bg-yellow-100 text-yellow-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-600",
  REJECTED: "bg-gray-100 text-gray-700",
  ACCEPTED: "bg-blue-100 text-blue-600",
};

const statusLabel = {
  PENDING: "Pending",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  ACCEPTED: "Accepted",
};

const AdminActiveOrders = () => {
  const [orders, setOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [statuses, setStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const token = localStorage.getItem("accessToken");
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    const fetchOrders = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/v1/orders/all", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch orders");
        const data = await res.json();
        setOrders(data.data || []);
        const statusMap = {};
        (data.data || []).forEach((order) => {
          statusMap[order.orderId] = order.status;
        });
        setStatuses(statusMap);
        if (data.data && data.data.length > 0) {
          setActiveOrder(data.data[0]);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token, navigate]);

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    setStatuses((prev) => ({
      ...prev,
      [orderId]: newStatus,
    }));
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.orderId === orderId ? { ...order, status: newStatus } : order
      )
    );
    try {
      const res = await fetch(`http://localhost:8000/api/v1/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");

      // ✅ Success popup
      toast.success(`Order #${orderId} status updated to ${newStatus}`, {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "colored",
      });
    } catch (error) {
      console.error(error);
      const originalStatus = orders.find((o) => o.orderId === orderId)?.status || "PENDING";
      setStatuses((prev) => ({
        ...prev,
        [orderId]: originalStatus,
      }));
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.orderId === orderId ? { ...order, status: originalStatus } : order
        )
      );

      // ❌ Error popup
      toast.error("Failed to update order status", {
        position: "top-right",
        autoClose: 3000,
        theme: "colored",
      });
    } finally {
      setUpdatingOrderId(null);
    }
  };

  function formatDate(dt) {
    if (!dt) return "N/A";
    try {
      return new Date(dt).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return dt;
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="w-12 h-12 border-4 border-[#f61a02] border-t-transparent rounded-full"
        ></motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50">
      <AdminNavbar />
      <div className="max-w-[1500px] mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-[#f61a02] mb-8 select-none">
          📦 Active Orders
        </h1>
        <div className="flex gap-6">
          {/* Orders list */}
          <div className="flex-[2.3] rounded-2xl bg-white shadow-lg border border-gray-200 overflow-hidden">
            <div className="overflow-auto max-h-[80vh] custom-scrollbar">
              <table className="w-full text-left">
                <thead className="bg-green-100 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-gray-700">Order #</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">Placed</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">Customer</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">Contact</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">Status</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">Total</th>
                    <th className="px-4 py-3 font-semibold text-gray-700"></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-gray-500">
                        No active orders found
                      </td>
                    </tr>
                  )}
                  {orders.map((order) => (
                    <tr
                      key={order.orderId}
                      className={`cursor-pointer ${
                        activeOrder?.orderId === order.orderId ? "bg-green-100" : ""
                      } hover:bg-green-50`}
                      onClick={() => setActiveOrder(order)}
                    >
                      <td className="px-4 py-3 font-mono font-bold">{`#${order.orderId}`}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        {formatDate(order.placedAt)}
                      </td>
                      <td className="px-4 py-3">{order.customerName}</td>
                      <td className="px-4 py-3">{order.mob_no}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            statusStyles[order.status] ?? "bg-gray-200 text-gray-700"
                          }`}
                        >
                          {statusLabel[order.status] ?? order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">{`₹${order.totalAmount.toFixed(2)}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Order details */}
          <div className="flex-1 rounded-2xl bg-white shadow-lg border border-gray-200 p-8 max-h-[80vh] overflow-auto">
            {activeOrder ? (
              <motion.div
                key={activeOrder.orderId}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h2 className="text-3xl font-extrabold text-green-900 flex items-center gap-2">
                      Order #{activeOrder.orderId}
                      <span
                        className={`px-3 py-1 ml-2 rounded-full font-semibold text-sm ${
                          statusStyles[activeOrder.status] ?? "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {statusLabel[activeOrder.status] ?? activeOrder.status}
                      </span>
                    </h2>
                    <p className="text-green-700 mt-2 text-sm">
                      Placed on {formatDate(activeOrder.placedAt)}
                    </p>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="rounded-full bg-green-300 w-12 h-12 flex items-center justify-center text-xl font-bold text-green-900 shadow">
                    {activeOrder.customerName
                      ? activeOrder.customerName
                          .split(" ")
                          .map((w) => w[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)
                      : "NA"}
                  </div>
                  <div>
                    <p className="text-green-900 font-semibold">{activeOrder.customerName}</p>
                    <p className="text-green-700 text-sm">{activeOrder.customerEmail}</p>
                    <p className="text-green-700 text-sm">{activeOrder.mob_no}</p>
                    <p className="text-green-800 mt-2 text-sm">
                      <strong>Address: </strong>
                      {activeOrder.addresses
                        ? `${activeOrder.addresses.houseNumber}, ${activeOrder.addresses.street}, ${activeOrder.addresses.city}, ${activeOrder.addresses.district}, ${activeOrder.addresses.state} - ${activeOrder.addresses.pinCode}, ${activeOrder.addresses.country}`
                        : "N/A"}
                    </p>
                  </div>
                </div>

                {/* Status + Button */}
                <div className="flex items-center gap-3 mb-5">
                  <select
                    className="border border-gray-300 rounded-md py-2 px-4 text-sm font-semibold text-green-900 shadow focus:ring-2 focus:ring-green-200 focus:outline-none transition"
                    value={statuses[activeOrder.orderId] || activeOrder.status}
                    onChange={(e) =>
                      setStatuses((prev) => ({
                        ...prev,
                        [activeOrder.orderId]: e.target.value,
                      }))
                    }
                  >
                    <option value="ACCEPTED">Accepted</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="DELIVERED">Delivered</option>
                  </select>
                  <button
                    onClick={() =>
                      updateOrderStatus(
                        activeOrder.orderId,
                        statuses[activeOrder.orderId] || activeOrder.status
                      )
                    }
                    disabled={updatingOrderId === activeOrder.orderId}
                    className={`relative bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-md shadow font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {updatingOrderId === activeOrder.orderId ? (
                      <svg
                        className="animate-spin h-5 w-5 mx-auto"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        role="status"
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
                          d="M4 12a8 8 0 018-8v8H4z"
                        ></path>
                      </svg>
                    ) : (
                      "Update Status"
                    )}
                  </button>
                </div>

                {/* Items */}
                <div>
                  <h3 className="text-lg font-semibold text-green-800 mb-4 inline-flex items-center gap-2">
                    🛒 Order Items
                  </h3>
                  <div className="border rounded-lg border-green-100 bg-green-50 shadow-inner p-4 max-h-[50vh] overflow-auto">
                    {activeOrder.items.map((item, idx) => {
                      const unitPrice = item.unitPrice ?? (item.price / item.quantity);

                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-4 mb-3 last:mb-0"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.imageUrl}
                              alt={item.productName}
                              className="w-16 h-16 rounded-lg object-cover border border-green-200 bg-white"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-green-900 truncate">{item.productName}</p>
                              <p className="text-green-700 text-xs truncate">Weight: {item.weight}</p>
                              <p className="text-green-700 text-xs">Quantity: {item.quantity}</p>
                            </div>
                          </div>
                          <div className="whitespace-nowrap font-semibold text-green-900 text-right">
                            <div>{`₹${unitPrice.toFixed(2)} × ${item.quantity}`}</div>
                            <div className="text-green-800 text-sm font-semibold">
                              ₹{(unitPrice * item.quantity).toFixed(2)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Total */}
                <div className="mt-10 pt-6 border-t border-green-100 flex justify-end">
                  <span className="text-3xl font-extrabold text-green-900">
                    Total: ₹{activeOrder.totalAmount}
                  </span>
                </div>
              </motion.div>
            ) : (
              <div className="flex h-full items-center justify-center text-green-400 select-none font-semibold">
                Select an order to view details
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ✅ Toast popup renderer */}
      <ToastContainer />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #daf7e2;
          border-radius: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #85d4a4;
          border-radius: 8px;
          border: 2px solid #daf7e2;
        }
      `}</style>
    </div>
  );
};

export default AdminActiveOrders;
