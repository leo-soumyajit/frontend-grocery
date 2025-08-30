import React, { useEffect, useState } from "react";
import AdminNavbar from "../../component/adminNavbar/AdminNavbar";
import { useNavigate } from "react-router-dom";

const DashboardCard = ({ icon, label, value, color }) => (
  <div
    className="flex items-center p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer"
    style={{ borderLeft: `6px solid ${color}` }}
  >
    <div className="text-4xl mr-6" style={{ color }}>
      {icon}
    </div>
    <div>
      <h3 className="text-gray-800 text-lg font-semibold">{label}</h3>
      <p className="text-3xl font-extrabold text-gray-900">{value}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [editProduct, setEditProduct] = useState(null);
  const [updatedDetails, setUpdatedDetails] = useState({});
  const [imageFile, setImageFile] = useState(null); // imageFile variable kept for unchanged logic elsewhere
  const [discountProduct, setDiscountProduct] = useState(null);
  const [discountData, setDiscountData] = useState({ discountPercentage: "", durationInHours: "" });
  const [discountLoading, setDiscountLoading] = useState(false);
  const [adminName, setAdminName] = useState("");
  const [adminInitial, setAdminInitial] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    loadAdminIdentity();
    fetchProducts();
    // eslint-disable-next-line
  }, []);

  const loadAdminIdentity = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    try {
      const res = await fetch("http://localhost:8000/api/v1/admin/profile", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        const name =
          json?.data?.name ||
          json?.name ||
          json?.fullName ||
          json?.user?.name ||
          json?.username ||
          (json?.email ? json.email.split("@")[0] : "");
        if (name) {
          setAdminName(name);
          setAdminInitial(name.charAt(0));
          return;
        }
      }
    } catch {}
    try {
      const payload = JSON.parse(atob(token.split(".") || ""));
      const fallbackName =
        payload?.name ||
        payload?.given_name ||
        payload?.preferred_username ||
        payload?.username ||
        (payload?.email ? payload.email.split("@") : "");
      if (fallbackName) {
        setAdminName(fallbackName);
        setAdminInitial(fallbackName.charAt(0));
      }
    } catch {}
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("accessToken");
      if (!token) {
        showPopup("Admin token missing");
        navigate("/login");
        return;
      }
      const res = await fetch("http://localhost:8000/api/v1/products/admin/all", {
        method: "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();

      const json = await res.json();
      setProducts(json.data || []);
    } catch {
      showPopup("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const showPopup = (msg) => {
    setPopup(msg);
    setTimeout(() => setPopup(""), 2000);
  };

  const toggleProductStatus = async (id, isActive) => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        showPopup("Admin token missing");
        navigate("/login");
        return;
      }
      const endpoint = isActive
        ? `http://localhost:8000/api/v1/products/deactive/${id}`
        : `http://localhost:8000/api/v1/products/active/${id}`;
      const method = isActive ? "DELETE" : "PUT";

      let res = await fetch(endpoint, { method, headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error();

      showPopup(isActive ? "Product deactivated" : "Product activated");
      fetchProducts();
    } catch {
      showPopup("Update failed");
    }
  };

  const handleEditClick = (product) => {
    setEditProduct(product);
    setUpdatedDetails({
      name: product.name || "",
      unitPrice: product.unitPrice || "",
      unitQuantity: product.unitQuantity || "",
      unitLabel: product.unitLabel || "",
      active: product.active || false,
      description: product.description || "",
    });
    setImageFile(null);
  };

  const handleProductChange = (e) => {
    const { name, value } = e.target;
    setUpdatedDetails((prev) => ({ ...prev, [name]: value }));
  };

  // No image logic in saveProductChanges for edit modal anymore
  const saveProductChanges = async () => {
    if (!editProduct) return;
    try {
      const token = localStorage.getItem("accessToken");
      let res = await fetch(`http://localhost:8000/api/v1/products/${editProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updatedDetails),
      });
      if (!res.ok) throw new Error();
      showPopup("Product updated successfully");
      setEditProduct(null);
      setImageFile(null);
      fetchProducts();
    } catch {
      showPopup("Failed to update product");
    }
  };

  const handleDiscountSubmit = async () => {
    if (!discountData.discountPercentage || !discountData.durationInHours) {
      showPopup("Enter discount and duration");
      return;
    }
    setDiscountLoading(true);
    const token = localStorage.getItem("accessToken");
    try {
      let res = await fetch(
        `http://localhost:8000/api/v1/products/admin/${discountProduct.id}/discount`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            discountPercentage: discountData.discountPercentage,
            durationInHours: discountData.durationInHours,
          }),
        }
      );
      if (!res.ok) throw new Error();
      setDiscountLoading(false);
      setDiscountProduct(null);
      setDiscountData({ discountPercentage: "", durationInHours: "" });
      fetchProducts();
      setPopup("Discount applied");
      setTimeout(() => setPopup(""), 2000);
    } catch {
      setDiscountLoading(false);
      setPopup("Failed to apply discount");
      setTimeout(() => setPopup(""), 2000);
    }
  };

  const filteredProducts = products
    .filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white px-8 py-10">
      <AdminNavbar adminName={adminName} adminInitial={adminInitial} />
      {popup && (
        <div className="fixed top-5 right-5 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-bounce">
          {popup}
        </div>
      )}
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-10">
          <h1 className="text-4xl font-extrabold text-green-700 select-none">Dashboard</h1>
          <input
            type="text"
            placeholder="Search Products"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-96 rounded-full border border-green-300 px-5 py-3 shadow-inner focus:outline-none focus:ring-2 focus:ring-green-400 transition"
          />
        </div>
        <div className="bg-green-100 rounded-2xl p-5">
          <div className="grid grid-cols-7 bg-white rounded-xl shadow-md text-green-700 font-semibold py-3 border-b border-green-200 text-center">
            <div>Product Image</div>
            <div>Name & Description</div>
            <div>Unit</div>
            <div>Price</div>
            <div>Status</div>
            <div>Toggle Active</div>
            <div>Actions</div>
          </div>
          {loading ? (
            <div className="py-20 text-center text-green-600 font-semibold animate-pulse">Loading...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-20 text-center text-green-400 font-semibold select-none">No products found.</div>
          ) : (
            filteredProducts.map((product) => (
              <div
                key={product.id}
                className="grid grid-cols-7 items-center border-b border-green-200 last:border-none py-5 px-2 hover:bg-white cursor-pointer transition"
              >
                <div className="flex justify-center">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-20 h-20 rounded-lg object-cover border border-green-300 bg-white"
                  />
                </div>
                <div className="text-left px-4">
                  <div className="font-semibold text-green-700">{product.name}</div>
                  <div className="text-xs text-gray-600 truncate">{product.description || "No description"}</div>
                </div>
                <div>{product.unitQuantity} {product.unitLabel}</div>
                <div className="text-green-700 font-bold">₹{product.unitPrice}</div>
                <div>
                  <span className={`inline-block px-3 py-1 rounded-full text-white font-semibold ${
                    product.active ? "bg-green-600" : "bg-red-600"
                  }`}>
                    {product.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div>
                  <button
                    onClick={() => toggleProductStatus(product.id, product.active)}
                    className={`px-4 py-1 rounded outline-none focus:ring-2 font-semibold ${
                      product.active ? "bg-red-500 hover:bg-red-600" : "bg-green-600 hover:bg-green-700"
                    } text-white transition`}
                  >
                    {product.active ? "Deactivate" : "Activate"}
                  </button>
                </div>
                <div>
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => handleEditClick(product)}
                      className="px-4 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white transition font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setDiscountProduct(product);
                        setDiscountData({ discountPercentage: "", durationInHours: "" });
                      }}
                      className="px-4 py-1 rounded bg-yellow-500 hover:bg-yellow-600 text-white transition font-semibold"
                    >
                      Set Discount
                    </button>
                  </div>
                  {product.discountPercentage && (
                    <div className="text-yellow-700 text-xs mt-1 text-center">
                      {product.discountPercentage}% OFF for {product.discountDuration || "N/A"} hrs
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Discount Modal */}
      {discountProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full overflow-auto max-h-[80vh] animate-fadeIn shadow-xl border-2 border-yellow-200">
            <h3 className="text-xl font-bold mb-1 text-yellow-700">
              Set Discount for <span className="text-green-700">{discountProduct.name}</span>
            </h3>
            <p className="mb-6 text-sm text-gray-500">Set an attractive discount to boost sales.</p>
            <div className="space-y-3 mb-4">
              <label className="block font-semibold text-yellow-700 mb-1">Discount Percentage <span className="text-red-500">*</span></label>
              <input
                type="number"
                min={1}
                max={99}
                value={discountData.discountPercentage}
                onChange={e => setDiscountData({ ...discountData, discountPercentage: e.target.value })}
                className="w-full px-4 py-2 border-2 border-yellow-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-yellow-900 bg-yellow-50 text-lg font-semibold"
                placeholder="Eg: 30"
                disabled={discountLoading}
              />
              <label className="block font-semibold text-yellow-700 mb-1 mt-3">Duration (Hours) <span className="text-red-500">*</span></label>
              <input
                type="number"
                min={1}
                max={24}
                value={discountData.durationInHours}
                onChange={e => setDiscountData({ ...discountData, durationInHours: e.target.value })}
                className="w-full px-4 py-2 border-2 border-yellow-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-yellow-900 bg-yellow-50 text-lg font-semibold"
                placeholder="Eg: 1"
                disabled={discountLoading}
              />
            </div>
            <div className="flex justify-end gap-4 mt-5">
              <button
                onClick={() => setDiscountProduct(null)}
                className="px-6 py-2 rounded-lg border-2 border-yellow-400 hover:bg-yellow-50 text-yellow-800 font-semibold transition"
                disabled={discountLoading}
                type="button"
              >
                Cancel
              </button>
              <button
                onClick={handleDiscountSubmit}
                disabled={discountLoading}
                className="px-7 py-2 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-white font-bold flex items-center justify-center transition text-base shadow-md"
                type="button"
              >
                {discountLoading && (
                  <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4}></circle>
                    <path className="opacity-75" d="M4 12a8 8 0 018-8v8H4z" fill="currentColor"></path>
                  </svg>
                )}
                <span>{discountLoading ? "Applying..." : "Apply"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal WITHOUT Image Upload */}
      {editProduct && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-2xl p-8 max-w-md w-full overflow-auto max-h-[80vh] animate-fadeIn shadow-xl border-2 border-green-200">
      <h3 className="text-xl font-bold mb-1 text-green-700">
        Edit Product: <span className="text-yellow-700">{editProduct.name}</span>
      </h3>
      <p className="mb-4 text-sm text-gray-500">Review and modify product details below.</p>
      {/* Summary of changes */}
      <div className="mb-4 p-4 rounded-lg bg-yellow-50 border-2 border-yellow-200">
        <div className="mb-2">
          <span className="font-semibold text-yellow-700">Name:</span>
          <span className="ml-2 text-green-800">{updatedDetails.name}</span>
        </div>
        <div className="mb-2">
          <span className="font-semibold text-yellow-700">Unit Quantity:</span>
          <span className="ml-2 text-green-800">{updatedDetails.unitQuantity}</span>
        </div>
        <div className="mb-2">
          <span className="font-semibold text-yellow-700">Unit Label:</span>
          <span className="ml-2 text-green-800">{updatedDetails.unitLabel}</span>
        </div>
        <div className="mb-2">
          <span className="font-semibold text-yellow-700">Unit Price:</span>
          <span className="ml-2 text-green-800">₹{updatedDetails.unitPrice}</span>
        </div>
        <div>
          <span className="font-semibold text-yellow-700">Description:</span>
          <span className="ml-2 text-green-800">{updatedDetails.description}</span>
        </div>
      </div>
      {/* Form */}
      <form onSubmit={e => { e.preventDefault(); saveProductChanges(); }} className="space-y-5">
        <div>
          <label className="block font-semibold text-green-700 mb-1">Product Name <span className="text-red-500">*</span></label>
          <input
            type="text"
            name="name"
            value={updatedDetails.name}
            onChange={e => setUpdatedDetails({ ...updatedDetails, name: e.target.value })}
            className="w-full px-4 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900 bg-green-50 text-lg font-semibold"
            placeholder="Product Name"
            required
          />
        </div>
        <div>
          <label className="block font-semibold text-green-700 mb-1">Unit Quantity <span className="text-red-500">*</span></label>
          <input
            type="number"
            name="unitQuantity"
            value={updatedDetails.unitQuantity}
            onChange={e => setUpdatedDetails({ ...updatedDetails, unitQuantity: e.target.value })}
            className="w-full px-4 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900 bg-green-50 text-lg font-semibold"
            placeholder="Unit Quantity"
            required
          />
        </div>
        <div>
          <label className="block font-semibold text-green-700 mb-1">Unit Label <span className="text-red-500">*</span></label>
          <input
            type="text"
            name="unitLabel"
            value={updatedDetails.unitLabel}
            onChange={e => setUpdatedDetails({ ...updatedDetails, unitLabel: e.target.value })}
            className="w-full px-4 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900 bg-green-50 text-lg font-semibold"
            placeholder="Unit Label"
            required
          />
        </div>
        <div>
          <label className="block font-semibold text-green-700 mb-1">Unit Price <span className="text-red-500">*</span></label>
          <input
            type="number"
            name="unitPrice"
            value={updatedDetails.unitPrice}
            onChange={e => setUpdatedDetails({ ...updatedDetails, unitPrice: e.target.value })}
            className="w-full px-4 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900 bg-green-50 text-lg font-semibold"
            placeholder="Unit Price"
            required
          />
        </div>
        <div>
          <label className="block font-semibold text-green-700 mb-1">Description</label>
          <textarea
            name="description"
            value={updatedDetails.description || ""}
            onChange={e => setUpdatedDetails({ ...updatedDetails, description: e.target.value })}
            className="w-full px-4 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900 bg-green-50 text-lg font-semibold resize-none"
            placeholder="Description"
            rows={3}
          />
        </div>
        <div className="flex justify-end gap-4 mt-5">
          <button
            type="button"
            onClick={() => { setEditProduct(null); setImageFile(null); }}
            className="px-6 py-2 rounded-lg border-2 border-green-400 hover:bg-green-50 text-green-800 font-semibold transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-7 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold flex items-center justify-center transition text-base shadow-md"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  </div>
)}


      <style>{`
        @keyframes fadeIn {
          from {opacity: 0;}
          to {opacity: 1;}
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease forwards;
        }
        @keyframes bounce {
          0%, 100% {transform: translateY(0);}
          50% {transform: translateY(-10px);}
        }
        .animate-bounce {
          animation: bounce 1.5s infinite;
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
