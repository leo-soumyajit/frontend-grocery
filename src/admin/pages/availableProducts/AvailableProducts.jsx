import React, { useState, useEffect } from "react";
import AdminNavbar from "../../component/adminNavbar/AdminNavbar";
import { useNavigate } from "react-router-dom";

const AvailableProducts = () => {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState("");
  const [editProduct, setEditProduct] = useState(null);
  const [editImage, setEditImage] = useState(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("accessToken");

  const showPopup = (message) => {
    setPopup(message);
    setTimeout(() => setPopup(""), 2000);
  };

  const fetchProducts = async () => {
    try {
      if (!token) {
        showPopup("Please log in first");
        navigate("/login");
        return;
      }

      const res = await fetch("http://localhost:8000/api/v1/products", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        showPopup("Session expired, please log in again");
        navigate("/login");
        return;
      }

      if (!res.ok) throw new Error("Failed to fetch products");

      const data = await res.json();
      setProducts(data.data || []);
    } catch (err) {
      console.error(err);
      showPopup("Error loading products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleEdit = (product) => {
    setEditProduct(product);
    setEditImage(null);
  };

  const handleProductChange = (e) => {
    const { name, value } = e.target;
    setEditProduct((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    setEditImage(e.target.files[0]);
  };

  const saveProductChanges = async () => {
    if (!editProduct) return;

    try {
      // Update product details (JSON)
      const res1 = await fetch(`http://localhost:8000/api/v1/products/${editProduct.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editProduct.name,
          unitQuantity: editProduct.unitQuantity,
          unitLabel: editProduct.unitLabel,
          unitPrice: editProduct.unitPrice,
          description: editProduct.description,
        }),
      });

      if (!res1.ok) throw new Error("Failed to update product details");

      // Update image if selected
      if (editImage) {
        const formData = new FormData();
        formData.append("image", editImage);

        const res2 = await fetch(`http://localhost:8000/api/v1/products/${editProduct.id}`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });

        if (!res2.ok) throw new Error("Failed to update product image");
      }

      showPopup("Product updated successfully");
      setEditProduct(null);
      setEditImage(null);
      fetchProducts();
    } catch (err) {
      console.error(err);
      showPopup("Error updating product");
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white px-8 py-10">
      <AdminNavbar />
      {popup && (
        <div className="fixed top-5 right-5 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-bounce font-semibold">
          {popup}
        </div>
      )}
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-5 mb-10">
          <h1 className="text-4xl font-extrabold text-green-700 select-none">Available Products</h1>
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="py-3 px-5 rounded-full max-w-md w-full border border-green-300 shadow-inner focus:outline-none focus:ring-2 focus:ring-green-400 transition"
          />
        </div>

        <div className="bg-green-100 p-5 rounded-2xl">
          {/* Table Header */}
          <div className="grid grid-cols-5 bg-white rounded-xl shadow font-semibold text-green-700 text-center py-3 mb-3 border border-green-200">
            <div>Product Image</div>
            <div className="text-left pl-2">Name & Description</div>
            <div>Unit</div>
            <div>Price</div>
            <div>Actions</div>
          </div>

          {loading ? (
            <div className="py-20 text-center text-green-600 font-semibold animate-pulse">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-20 text-center text-green-400 font-semibold select-none">No products found.</div>
          ) : (
            filteredProducts.map((product) => (
              <div
                key={product.id}
                className="grid grid-cols-5 items-center text-center border-b border-green-200 last:border-none py-5 px-2 hover:bg-white cursor-pointer transition"
              >
                <div className="flex justify-center">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-20 h-20 rounded-lg object-cover border border-green-300 bg-white"
                  />
                </div>
                <div className="text-left pl-2">
                  <div className="font-semibold text-green-700 text-lg">{product.name}</div>
                  <div className="text-gray-600 text-sm truncate">{product.description || "No description"}</div>
                </div>
                <div>
                  {product.unitQuantity} {product.unitLabel}
                </div>
                <div className="font-bold text-green-700 text-lg">₹{product.unitPrice}</div>
                <div className="flex justify-center gap-2">
                  <button
                    onClick={() => handleEdit(product)}
                    className="px-4 py-1 rounded bg-green-600 text-white hover:bg-green-700 transition"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Edit Modal with updated style as Set Discount form */}
        {editProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-2xl max-h-[90vh] overflow-auto w-full max-w-lg p-8 animate-fadeIn shadow-xl border-2 border-green-200">
              <h2 className="text-2xl font-bold mb-6 text-green-700">
                Edit Product - <span className="text-yellow-700">{editProduct.name}</span>
              </h2>
              {/* Summary of changes */}
              <div className="mb-6 p-4 rounded-lg bg-yellow-50 border-2 border-yellow-200 text-green-900 font-semibold">
                <div className="mb-2">
                  <span className="text-yellow-700 font-semibold">Name:</span>{" "}
                  {editProduct.name}
                </div>
                <div className="mb-2">
                  <span className="text-yellow-700 font-semibold">Unit Quantity:</span>{" "}
                  {editProduct.unitQuantity}
                </div>
                <div className="mb-2">
                  <span className="text-yellow-700 font-semibold">Unit Label:</span>{" "}
                  {editProduct.unitLabel}
                </div>
                <div className="mb-2">
                  <span className="text-yellow-700 font-semibold">Unit Price:</span>{" "}
                  ₹{editProduct.unitPrice}
                </div>
                <div>
                  <span className="text-yellow-700 font-semibold">Description:</span>{" "}
                  {editProduct.description || "No description"}
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveProductChanges();
                }}
                className="space-y-5"
              >
                <div>
                  <label className="block font-semibold text-green-700 mb-1">
                    Product Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editProduct.name}
                    onChange={handleProductChange}
                    className="w-full px-4 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900 bg-green-50 text-lg font-semibold"
                    placeholder="Product Name"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-green-700 mb-1">
                    Unit Quantity <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="unitQuantity"
                    value={editProduct.unitQuantity}
                    onChange={handleProductChange}
                    className="w-full px-4 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900 bg-green-50 text-lg font-semibold"
                    placeholder="Unit Quantity"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-green-700 mb-1">
                    Unit Label <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="unitLabel"
                    value={editProduct.unitLabel}
                    onChange={handleProductChange}
                    className="w-full px-4 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900 bg-green-50 text-lg font-semibold"
                    placeholder="Unit Label"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-green-700 mb-1">
                    Unit Price <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="unitPrice"
                    value={editProduct.unitPrice}
                    onChange={handleProductChange}
                    className="w-full px-4 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900 bg-green-50 text-lg font-semibold"
                    placeholder="Unit Price"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-green-700 mb-1">Description</label>
                  <textarea
                    name="description"
                    value={editProduct.description || ""}
                    onChange={handleProductChange}
                    className="w-full px-4 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900 bg-green-50 text-lg font-semibold resize-none"
                    placeholder="Description"
                    rows={4}
                  />
                </div>
                <div className="flex justify-end space-x-4 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setEditProduct(null);
                      setEditImage(null);
                    }}
                    className="px-6 py-3 rounded border border-green-400 hover:bg-green-50 transition text-green-800 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded bg-green-600 hover:bg-green-700 text-white transition font-semibold"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease forwards;
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce {
          animation: bounce 1.5s infinite;
        }
      `}</style>
    </div>
  );
};

export default AvailableProducts;
