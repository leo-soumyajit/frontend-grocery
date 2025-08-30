import React, { useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { CartContext, SearchContext } from '../../Context/Context';
import Banner from '../../components/Banner/Banner';

const toNumber = (val, fallback = 0) => {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
};

const Home = () => {
  const [products, setProducts] = useState([]);
  const [addedProduct, setAddedProduct] = useState(null);
  const { setToCart } = useContext(CartContext);
  const { searchTerm } = useContext(SearchContext);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/v1/products');
        const result = await res.json();
        if (!Array.isArray(result?.data)) {
          toast.error('Invalid product data format');
          return;
        }
        const mapped = result.data.map((p) => {
          const discountPercentage =
            toNumber(
              p.discountPercentage ??
              p.discount?.discountPercentage ??
              p.discount?.percentage,
              0
            );
          const durationInHours =
            toNumber(
              p.durationInHours ??
              p.discount?.durationInHours ??
              p.discount?.duration ??
              p.discountDurationHours,
              0
            );
          return {
            id: p.id,
            productName: p.name,
            price: toNumber(p.unitPrice, 0),
            unitQuantity: p.unitQuantity || 1,
            unitLabel: p.unitLabel || '',
            img_url: p.imageUrl,
            description: p.description,
            btnText: 'Add to Cart',
            quantity: 1,
            discountPercentage,
            durationInHours,
            discountEndTime:
              durationInHours > 0
                ? Date.now() + durationInHours * 60 * 60 * 1000
                : null,
          };
        });
        setProducts(mapped);
      } catch (err) {
        console.error('Fetch error:', err);
        toast.error('Failed to fetch products');
      }
    };
    fetchProducts();
  }, []);

  const discountedProducts = products.filter((p) => p.discountPercentage > 0);
  const filteredProducts = products.filter((product) =>
    product.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleQuantityChange = (index, value, listType = 'products') => {
    const updated = [...(listType === 'discounted' ? discountedProducts : products)];
    updated[index].quantity = Math.max(1, toNumber(value, 1));
    if (listType === 'discounted') {
      // Mirror the quantity change to the main products array as well (by id)
      setProducts(prev =>
        prev.map(prod =>
          prod.id === updated[index].id
            ? { ...prod, quantity: updated[index].quantity }
            : prod
        )
      );
    } else {
      setProducts(updated);
    }
  };

  const handleAdd = async (product, index, listType = 'products') => {
    if (!product.quantity || product.quantity < 1) {
      toast.warning('Please enter a valid quantity');
      return;
    }
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        toast.error('Authentication token not found. Please log in.');
        return;
      }
      const response = await fetch('http://localhost:8000/api/v1/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: product.quantity,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.apiError || result.message || 'Server error');
      }
      const updatedProducts = [...products];
      const mainIndex = updatedProducts.findIndex(p => p.id === product.id);
      if (mainIndex !== -1) updatedProducts[mainIndex].btnText = 'Added';
      setProducts(updatedProducts);

      setToCart((prevCart) => {
        const existingIndex = prevCart.findIndex((item) => item.id === product.id);
        if (existingIndex !== -1) {
          const updatedCart = [...prevCart];
          updatedCart[existingIndex].quantity += product.quantity;
          return updatedCart;
        } else {
          return [...prevCart, { ...product }];
        }
      });
      setAddedProduct(product);
      setTimeout(() => setAddedProduct(null), 3000);
    } catch (err) {
      console.error('Add to cart error:', err.message);
      toast.error('❌ Could not add to cart: ' + err.message);
    }
  };

  // New handler for Add to Ration List
  const handleAddToRation = async (product) => {
    if (!product.quantity || product.quantity < 1) {
      toast.warning('Please enter a valid quantity');
      return;
    }
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        toast.error('Authentication token not found. Please log in.');
        return;
      }
      const response = await fetch('http://localhost:8000/api/v1/ration/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: product.quantity,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.apiError || result.message || 'Server error');
      }
      toast.success(`${product.productName} added to ration list!`, { autoClose: 3000 });
    } catch (err) {
      console.error('Add to ration error:', err.message);
      toast.error('❌ Could not add to ration list: ' + err.message);
    }
  };

  // Countdown timer and other components unchanged
  // ...

  return (
    <div className="w-full min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-green-100 via-white to-green-50">
      {/* Banner */}
      {searchTerm.trim() === '' && <Banner />}

      {/* Discounted products block */}
      {discountedProducts.length > 0 && (
        <div className="w-[99%] rounded-xl bg-green-100 m-4 px-2 py-6 shadow-lg border border-green-300">
          <h1 className="text-3xl font-bold text-green-900 mb-5 tracking-tight">
            🎉 Limited Time Discounts
          </h1>
          <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-7 px-4">
            {discountedProducts.map((product, index) => (
              <div
                key={`disc-${product.id}`}
                className="relative bg-white flex flex-col justify-evenly items-center gap-3 p-6 rounded-2xl shadow-lg border border-green-100 hover:shadow-xl hover:border-green-400 hover:scale-105 transition-all duration-300"
              >
                <DiscountBadge discountPercentage={product.discountPercentage} />
                <img
                  src={product.img_url}
                  alt={product.productName}
                  className="h-[110px] w-[110px] rounded-xl object-cover shadow-md mb-0 hover:scale-105 transition-transform duration-250 bg-green-50"
                  loading="lazy"
                />
                <div className="text-center w-full mb-0">
                  <h1 className="text-lg font-bold text-green-900 mb-1">{product.productName}</h1>
                  <p className="text-xs text-gray-600 mb-1">{product.description}</p>
                  <PriceBlock
                    price={product.price}
                    unitQuantity={product.unitQuantity}
                    unitLabel={product.unitLabel}
                  />
                  <DurationLabel endTime={product.discountEndTime} />
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="number"
                    min="1"
                    value={product.quantity}
                    onChange={(e) => handleQuantityChange(index, e.target.value, 'discounted')}
                    className="w-14 px-2 py-1 rounded border border-green-300 focus:border-green-500 focus:ring-1 ring-green-200 transition"
                  />
                  <span className="text-sm text-green-800 font-medium">Qty</span>
                </div>
                <div className="flex gap-2">
                  <button
                    className={`py-1.5 px-6 bg-green-700 text-white font-semibold rounded-full shadow hover:opacity-90 transition-all ${
                      product.btnText === 'Added' ? 'bg-green-500' : ''
                    }`}
                    onClick={() => handleAdd(product, index, 'discounted')}
                  >
                    {product.btnText}
                  </button>
                  <button
                    className="py-1.5 px-6 bg-yellow-700 text-white font-semibold rounded-full shadow hover:opacity-90 transition-all"
                    onClick={() => handleAddToRation(product)}
                  >
                    Add to Ration List
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All products block */}
      <div className="w-[99%] rounded-xl bg-white m-4 px-2 py-6 shadow-lg">
        <h1 className="text-2xl font-bold text-green-900 mb-6 border-b-2 border-green-200 inline-block px-2 pb-1 tracking-tight">
          Our Products
        </h1>
        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-7 px-3 py-5">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product, index) => (
              <div
                key={product.id}
                className="relative bg-green-50 flex flex-col justify-evenly items-center gap-3 p-6 rounded-2xl border border-green-100 shadow hover:shadow-lg hover:border-green-500 hover:scale-[1.04] transition-all"
              >
                <DiscountBadge discountPercentage={product.discountPercentage} />
                <img
                  src={product.img_url}
                  alt={product.productName}
                  className="h-[110px] w-[110px] rounded-xl shadow object-cover hover:scale-105 transition-transform duration-250 bg-green-100"
                  loading="lazy"
                />
                <div className="text-center w-full mb-0">
                  <h1 className="text-lg font-bold text-green-900 mb-1">{product.productName}</h1>
                  <p className="text-xs text-gray-600 mb-1">{product.description}</p>
                  <PriceBlock
                    price={product.price}
                    unitQuantity={product.unitQuantity}
                    unitLabel={product.unitLabel}
                  />
                  <DurationLabel endTime={product.discountEndTime} />
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="number"
                    min="1"
                    value={product.quantity}
                    onChange={(e) => handleQuantityChange(index, e.target.value, 'products')}
                    className="w-14 px-2 py-1 rounded border border-green-300 focus:border-green-500 focus:ring-1 ring-green-200 transition"
                  />
                  <span className="text-sm text-green-800 font-medium">Qty</span>
                </div>
                <div className="flex gap-2">
                  <button
                    className={`py-1.5 px-5 bg-green-700 text-white font-semibold rounded-full shadow hover:opacity-90 transition-all ${
                      product.btnText === 'Added' ? 'bg-green-500' : ''
                    }`}
                    onClick={() => handleAdd(product, index, 'products')}
                  >
                    {product.btnText}
                  </button>
                  <button
                    className="py-1.5 px-5 bg-yellow-700 text-white font-semibold rounded-full shadow hover:opacity-90 transition-all"
                    onClick={() => handleAddToRation(product)}
                  >
                    Add to Ration List
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center text-green-600 py-8 text-lg">
              No products found for "{searchTerm}"
            </div>
          )}
        </div>
      </div>

      {/* Single green popup – pill style */}
      {addedProduct && (
        <div
          className="fixed top-6 right-6 z-50 px-6 py-3 bg-green-700 text-white rounded-[16px] shadow-xl flex items-center font-medium animate-slide-in"
          style={{ boxShadow: '0 3px 16px rgba(50,150,50,0.17)' }}
        >
          <span className="mr-3" style={{ fontSize: '1.4rem' }}>
            ✅
          </span>
          {addedProduct.productName} added to cart!
        </div>
      )}

      {/* Animations */}
      <style>{`
        @keyframes slide-in {
          0% { opacity: 0; transform: translateY(-18px);}
          100% { opacity: 1; transform: translateY(0);}
        }
        .animate-slide-in { animation: slide-in 0.54s cubic-bezier(.23,1,.32,1) both; }
      `}</style>
    </div>
  );
};

const PriceBlock = ({ price, unitQuantity, unitLabel }) => (
  <h2 className="text-base font-bold text-green-800 mb-1">
    {unitQuantity} {unitLabel} - ₹{price.toFixed(2)}
  </h2>
);

const DiscountBadge = ({ discountPercentage }) =>
  discountPercentage > 0 ? (
    <span className="absolute top-2 left-2 bg-green-700 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg">
      -{discountPercentage}% OFF
    </span>
  ) : null;

const DurationLabel = ({ endTime }) => {
  const [timeLeft, setTimeLeft] = useState('');
  useEffect(() => {
    if (!endTime) return;
    const interval = setInterval(() => {
      const diff = endTime - Date.now();
      if (diff <= 0) {
        clearInterval(interval);
        setTimeLeft('Expired');
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [endTime]);
  return endTime ? (
    <p
      className={`text-xs mt-1 ${
        timeLeft === 'Expired' ? 'text-gray-400' : 'text-green-700'
      }`}
    >
      ⏳ {timeLeft === 'Expired' ? 'Offer ended' : `Ends in ${timeLeft}`}
    </p>
  ) : null;
};

export default Home;
  
