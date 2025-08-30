import React, { useContext, useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import SearchIcon from '/images/search.svg';
import CartIcon from '/images/cartIcon.svg';
import ProfileIcon from '/images/profileIcon.svg';
import RationListIcon from '/images/ration.png'; // Assuming you placed your ration icon here
import { CartContext, SearchContext } from '../../Context/Context';

const Navbar = () => {
  const { cart } = useContext(CartContext);
  const { setSearchTerm } = useContext(SearchContext);
  const navigate = useNavigate();
  const cartLen = cart.length;

  const getLoginStatus = () =>
    !!localStorage.getItem('accessToken') || !!Cookies.get('accessToken');

  const [isLoggedIn, setIsLoggedIn] = useState(getLoginStatus());

  useEffect(() => {
    // Listen for localStorage changes (other tabs)
    const handleStorageChange = () => {
      setIsLoggedIn(getLoginStatus());
    };
    window.addEventListener('storage', handleStorageChange);

    // Interval to check cookies every 500ms
    const interval = setInterval(() => {
      setIsLoggedIn(getLoginStatus());
    }, 500);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  return (
    <nav className="py-3 px-6 bg-gradient-to-r from-green-600 via-green-700 to-green-800 sticky top-0 z-50 shadow-xl border-b-4 border-green-900">
      <div className="max-w-[1280px] mx-auto flex justify-between items-center">
        {/* Logo */}
        <p className="font-extrabold text-3xl text-white cursor-pointer select-none max-sm:text-2xl">
          Darbhanga Dairy
        </p>

        {/* Search bar - Desktop */}
        <div className="hidden sm:flex items-center group relative max-w-[400px] flex-grow mx-6">
          <input
            type="search"
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-10 w-full rounded-full pl-12 pr-4 text-sm sm:text-base placeholder-green-200 text-green-900 focus:outline-none focus:ring-2 focus:ring-green-400 transition-shadow shadow-inner"
            placeholder="Search for items..."
          />
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <img src={SearchIcon} alt="search" className="h-5 w-5 filter brightness-0 saturate-100" />
          </div>
          <button
            className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-green-700 hover:bg-green-800 active:bg-green-900 duration-300 rounded-full p-2 shadow-lg"
            aria-label="Search button"
          >
            <img src={SearchIcon} alt="search" className="h-5 w-5 invert" />
          </button>
        </div>

        {/* Right-side icons */}
        <div className="flex items-center gap-5">
          {/* Ration List Button */}
          <button
            onClick={() => navigate('/ration')}
            className="relative rounded-full p-1 bg-green-700 hover:bg-green-800 active:bg-green-900 shadow-lg transition-colors duration-300 flex items-center"
            style={{ minWidth: '44px', minHeight: '44px' }}
            aria-label="Ration List"
            type="button"
          >
            <img src={RationListIcon} alt="Ration List" className="w-7 h-7" />
          </button>

          {/* Cart */}
          <NavLink
            to="/cart"
            className="relative rounded-full p-1 bg-green-700 hover:bg-green-800 active:bg-green-900 shadow-lg transition-colors duration-300"
            aria-label={`Cart with ${cartLen} items`}
          >
            <img src={CartIcon} alt="Cart" className="w-7 h-7" />
            {cartLen > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-xs rounded-full font-bold px-1.5 py-0.5 select-none">
                {cartLen}
              </span>
            )}
          </NavLink>

          {/* Profile or Login */}
          {isLoggedIn ? (
            <NavLink
              to="/profile"
              className="rounded-full p-1 bg-green-700 hover:bg-green-800 active:bg-green-900 shadow-lg transition-colors duration-300"
              aria-label="User profile"
            >
              <img
                src={ProfileIcon}
                alt="Profile"
                className="w-10 h-10 rounded-full object-cover border-2 border-green-400"
              />
            </NavLink>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="bg-green-600 hover:bg-green-700 active:bg-green-800 text-white text-sm px-5 py-2 rounded-full shadow-md font-semibold transition-colors duration-300"
            >
              Login
            </button>
          )}
        </div>
      </div>

      {/* Search bar - Mobile */}
      <div className="flex sm:hidden mt-3 items-center mx-4 relative">
        <input
          type="search"
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-grow h-10 rounded-full pl-12 pr-4 text-sm placeholder-green-200 text-green-900 focus:outline-none focus:ring-2 focus:ring-green-400 shadow-inner transition-shadow"
          placeholder="Search for items..."
        />
        <div className="absolute left-6 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <img src={SearchIcon} alt="search" className="h-5 w-5 filter brightness-0 saturate-100" />
        </div>
        <button
          className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-green-700 hover:bg-green-800 active:bg-green-900 rounded-full p-2 shadow-lg"
          aria-label="Search button"
        >
          <img src={SearchIcon} alt="search" className="h-5 w-5 invert" />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
