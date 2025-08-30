import { useState } from "react";
import AdminNavbar from '../../component/adminNavbar/AdminNavbar';
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AddProduct = () => {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unitLabel, setUnitLabel] = useState("");
  const [description, setDescription] = useState("");
  const [productImg, setProductImg] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);   // for image preview
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAddOrEdit = async () => {
    if (!name || !price || !quantity || !unitLabel || !description || !productImg) {
      toast.error("Fill all fields", { autoClose: 2000 });
      return;
    }

    if (editId !== null) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editId ? { ...p, name, price: +price, quantity: +quantity } : p
        )
      );
      setEditId(null);
      toast.success("✅ Product updated", { autoClose: 2000, position: "top-right", style: { background: "#38b000", color: "#fff" } });
    } else {
      try {
        setLoading(true);
        const token = localStorage.getItem("accessToken");

        const formData = new FormData();
        formData.append("name", name);
        formData.append("unitQuantity", quantity);
        formData.append("unitLabel", unitLabel);
        formData.append("unitPrice", price);
        formData.append("description", description);
        formData.append("imageFile", productImg);

        const res = await fetch("http://localhost:8000/api/v1/products/create", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data?.apiError || "Failed to add product");

        setProducts((prev) => [...prev, data.data]);
        toast.success("✅ Product added successfully", {
          autoClose: 2000,
          position: "top-right",
          style: { background: "#38b000", color: "#fff" },
        });
      } catch (error) {
        toast.error(error.message, { autoClose: 2000 });
      } finally {
        setLoading(false);
      }
    }

    setName("");
    setPrice("");
    setQuantity("");
    setUnitLabel("");
    setDescription("");
    setProductImg(null);
    setImgPreview(null);
  };

  const handleEdit = (id) => {
    const prod = products.find((p) => p.id === id);
    setName(prod.name);
    setPrice(prod.unitPrice || prod.price);
    setQuantity(prod.unitQuantity || prod.quantity);
    setUnitLabel(prod.unitLabel || "");
    setDescription(prod.description || "");
    setEditId(id);
  };

  const deleteQuantity = (id) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id && p.quantity > 1
          ? { ...p, quantity: p.quantity - 1 }
          : p
      )
    );
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    toast.info("🗑️ Product deleted", { autoClose: 2000 });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-[#e6ffe9]">
      <AdminNavbar />
      <div className="border border-green-400 bg-[#f0fff4] rounded-lg p-8 w-full max-w-xl text-center shadow-2xl space-y-6">
        <h1 className="text-green-600 text-2xl font-bold mb-6 text-left">Add Products</h1>
        <div className="space-y-5">
          <input
            type="text"
            placeholder="Product Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
          />
          <input
            type="number"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
          />
          <input
            type="number"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
          />
          <input
            type="text"
            placeholder="Unit Label (e.g. ltr, kg)"
            value={unitLabel}
            onChange={(e) => setUnitLabel(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
          />
          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
          />
          <input
            type="file"
            onChange={(e) => {
              setProductImg(e.target.files[0]);
              setImgPreview(e.target.files ? URL.createObjectURL(e.target.files) : null);
            }}
            className="w-full px-4 py-2 rounded-lg border border-green-400 focus:outline-none bg-green-50 text-green-700"
            accept="image/*"
          />
          {/* Display image preview */}
          {imgPreview && (
            <div className="flex justify-center">
              <img src={imgPreview} alt="Preview" className="h-24 w-24 object-cover rounded-lg border border-green-300 shadow" />
            </div>
          )}
          <button
            onClick={handleAddOrEdit}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-2 rounded-lg flex items-center justify-center font-semibold text-lg relative"
            disabled={loading}
            style={{ minHeight: "44px" }}
          >
            {loading ? (
              // Loader spinner
              <svg className="animate-spin mr-2 h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="#fff" strokeWidth="4" />
                <path className="opacity-75" fill="#38b000" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : null}
            {loading ? "Processing..." : editId ? "Update Product" : "Add Product"}
          </button>
        </div>
        <div>
          {products.length === 0 ? (
            <p className="text-gray-700">No products added yet.</p>
          ) : (
            <ul className="space-y-3">
              {products.map((prod) => (
                <li
                  key={prod.id}
                  className="bg-green-100 p-4 rounded-lg flex justify-between items-center shadow"
                >
                  <div className="text-left">
                    <p className="font-bold text-green-700">{prod.name}</p>
                    <p>Price: ₹{prod.unitPrice || prod.price}</p>
                    <p>Qty: {prod.unitQuantity || prod.quantity} {prod.unitLabel}</p>
                  </div>
                  {/* If you want, add edit and delete icons/buttons here with green styles */}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Toast Container */}
      <ToastContainer position="top-right" />
    </div>
  );
};

export default AddProduct;
