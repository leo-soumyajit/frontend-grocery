import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const AdminNavbar = () => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [adminName, setAdminName] = useState("Admin"); // Default name

  // State for make admin form and popup
  const [makeAdminOpen, setMakeAdminOpen] = useState(false);
  const [makeAdminEmail, setMakeAdminEmail] = useState("");
  const [popupMessage, setPopupMessage] = useState("");

  useEffect(() => {
    const storedName = localStorage.getItem("adminName");
    if (storedName && storedName.trim() !== "") {
      setAdminName(storedName);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("adminName");
    navigate("/login");
  };

  // Handle Make Admin submit
  const handleMakeAdminSubmit = async (e) => {
    e.preventDefault();
    if (!makeAdminEmail.trim()) {
      setPopupMessage("Email cannot be empty");
      setTimeout(() => setPopupMessage(""), 3000);
      return;
    }
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setPopupMessage("Not authenticated");
      setTimeout(() => setPopupMessage(""), 3000);
      return;
    }
    try {
      const res = await fetch(`http://localhost:8000/api/v1/admin/make-admin?email=${encodeURIComponent(makeAdminEmail)}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      const result = await res.json();
      if (!res.ok || result.apiError) throw new Error(result.apiError || "Failed to make admin");
      setPopupMessage(`Success: ${result.message || "User made admin"}`);
      setMakeAdminEmail("");
      setMakeAdminOpen(false);
    } catch (err) {
      setPopupMessage(`Error: ${err.message}`);
    }
    setTimeout(() => setPopupMessage(""), 4000);
  };

  const activeClass =
    "px-4 py-2 bg-[#e63946] text-white rounded-md hover:bg-[#c53030] transition";
  const inactiveClass =
    "px-4 py-2 border border-[#e63946] text-[#e63946] rounded-md hover:bg-[#e63946] hover:text-white transition";

  return (
    <div className="w-full flex justify-between items-center px-6 py-4 bg-gray-100 shadow-md flex-wrap relative">
      {/* Popup message */}
      {popupMessage && (
        <div className="fixed top-5 right-5 bg-green-600 text-white px-5 py-3 rounded-lg shadow-lg z-50 animate-fade-in max-w-xs break-words">
          {popupMessage}
        </div>
      )}

      {/* Left Navigation */}
      <div className="flex gap-4 flex-wrap">
        <NavLink
          to="/admin"
          end /* ✅ Only active for exact "/admin" */
          className={({ isActive }) => (isActive ? activeClass : inactiveClass)}
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/admin/add-product"
          className={({ isActive }) => (isActive ? activeClass : inactiveClass)}
        >
          Add Products with quantity
        </NavLink>

        <NavLink
          to="/admin/available-product"
          className={({ isActive }) => (isActive ? activeClass : inactiveClass)}
        >
          Available Products
        </NavLink>

        <NavLink
          to="/admin/orders"
          className={({ isActive }) => (isActive ? activeClass : inactiveClass)}
        >
          All Orders
        </NavLink>

        <NavLink
          to="/admin/active-orders"
          className={({ isActive }) => (isActive ? activeClass : inactiveClass)}
        >
          Active Orders
        </NavLink>
      </div>

      {/* Profile Section with Dropdown */}
      <div className="relative">
        <button
          onClick={() => {
            setDropdownOpen(!dropdownOpen);
            setMakeAdminOpen(false); // close make admin form on dropdown toggle
          }}
          className="flex items-center gap-2 cursor-pointer"
        >
          {/* Circle with first letter of name */}
          <div className="w-8 h-8 bg-[#e63946] text-white flex justify-center items-center rounded-full font-bold">
            {adminName.charAt(0).toUpperCase()}
          </div>

          {/* Full name */}
          <span className="font-medium">{adminName}</span>

          {/* Dropdown arrow */}
          <svg
            className={`w-4 h-4 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Dropdown Menu */}
        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-60 bg-white border rounded-lg shadow-lg overflow-hidden p-4 z-50">
            {/* Make Admin Form or Button */}
            {makeAdminOpen ? (
              <form onSubmit={handleMakeAdminSubmit} className="space-y-3">
                <input
                  type="email"
                  placeholder="Enter user email"
                  value={makeAdminEmail}
                  onChange={(e) => setMakeAdminEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#e63946]"
                  required
                  autoFocus
                />
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setMakeAdminOpen(false)}
                    className="px-3 py-1 rounded-md border border-gray-300 hover:bg-gray-100 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 bg-[#e63946] text-white rounded-md hover:bg-[#c53030] transition"
                  >
                    Make Admin
                  </button>
                </div>
              </form>
            ) : (
              <>
                <button
                  onClick={() => setMakeAdminOpen(true)}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-[#e63946] font-semibold"
                >
                  Make Admin
                </button>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-500"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </div>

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

export default AdminNavbar;
