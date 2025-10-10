import React from "react";
import {
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaLinkedinIn,
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaClock,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-14 px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12">
        {/* Brand & Description */}
        <div>
          <h2 className="text-3xl font-extrabold text-white mb-5 select-none tracking-wide">
            Darbhanga Dairy
          </h2>
          <p className="mb-8 leading-relaxed text-gray-400 max-w-[320px]">
            Your trusted partner for fresh and organic groceries, delivered
            conveniently to your home. We prioritize quality and customer satisfaction.
          </p>
          <div className="flex gap-6 text-2xl text-gray-400">
            <a
              href="#"
              aria-label="Facebook"
              className="hover:text-blue-600 transition-colors duration-300"
            >
              <FaFacebookF />
            </a>
            <a
              href="#"
              aria-label="Twitter"
              className="hover:text-blue-400 transition-colors duration-300"
            >
              <FaTwitter />
            </a>
            <a
              href="#"
              aria-label="Instagram"
              className="hover:text-pink-600 transition-colors duration-300"
            >
              <FaInstagram />
            </a>
            <a
              href="#"
              aria-label="LinkedIn"
              className="hover:text-blue-700 transition-colors duration-300"
            >
              <FaLinkedinIn />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-xl font-semibold text-white mb-6 tracking-wider border-b border-gray-700 pb-2">
            Quick Links
          </h3>
          <ul className="space-y-4">
            <li>
              <NavLink
                to="/about"
                className="text-gray-300 hover:text-white hover:underline transition-colors duration-200"
              >
                About Us
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/products"
                className="text-gray-300 hover:text-white hover:underline transition-colors duration-200"
              >
                Our Products
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/faqs"
                className="text-gray-300 hover:text-white hover:underline transition-colors duration-200"
              >
                FAQs
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/delivery"
                className="text-gray-300 hover:text-white hover:underline transition-colors duration-200"
              >
                Delivery Information
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/support"
                className="text-gray-300 hover:text-white hover:underline transition-colors duration-200"
              >
                Customer Support
              </NavLink>
            </li>
          </ul>
        </div>

        {/* Contact Details */}
        <div>
          <h3 className="text-xl font-semibold text-white mb-6 tracking-wider border-b border-gray-700 pb-2">
            Contact Us
          </h3>
          <ul className="space-y-6 text-gray-400">
            <li className="flex items-center gap-4">
              <FaMapMarkerAlt className="text-gray-500 text-lg flex-shrink-0" />
              <span>Jamshedpur, India</span>
            </li>
            <li className="flex items-center gap-4">
              <FaPhone className="text-gray-500 text-lg flex-shrink-0" />
              <a href="tel:+11234567890" className="hover:text-white transition-colors duration-200">
                +1 (123) 456-7890
              </a>
            </li>
            <li className="flex items-center gap-4">
              <FaEnvelope className="text-gray-500 text-lg flex-shrink-0" />
              <a href="mailto:aacd@gmail.com" className="hover:text-white transition-colors duration-200">
                aacd@gmail.com
              </a>
            </li>
            <li className="flex items-center gap-4">
              <FaClock className="text-gray-500 text-lg flex-shrink-0" />
              <span>Mon - Sat: 8:00 AM - 9:00 PM</span>
            </li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h3 className="text-xl font-semibold text-white mb-6 tracking-wider border-b border-gray-700 pb-2">
            Top Categories
          </h3>
          <ul className="space-y-4">
            <li>
              <NavLink
                to="/categories/fresh-produce"
                className="text-gray-300 hover:text-white hover:underline transition-colors duration-200"
              >
                Fresh Produce
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/categories/dairy-eggs"
                className="text-gray-300 hover:text-white hover:underline transition-colors duration-200"
              >
                Dairy & Eggs
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/categories/pantry-staples"
                className="text-gray-300 hover:text-white hover:underline transition-colors duration-200"
              >
                Pantry Staples
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/categories/beverages"
                className="text-gray-300 hover:text-white hover:underline transition-colors duration-200"
              >
                Beverages
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/categories/organic-vegan"
                className="text-gray-300 hover:text-white hover:underline transition-colors duration-200"
              >
                Organic & Vegan
              </NavLink>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-16 border-t border-gray-700 pt-8 text-center text-gray-500 text-xs select-none">
        © 2025 Mallick Store Mart. All rights reserved. Designed with{" "}
        <span className="text-red-500">♥</span> for Fresh Living.
      </div>
    </footer>
  );
};

export default Footer;
