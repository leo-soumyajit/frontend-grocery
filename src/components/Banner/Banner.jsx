import React, { useState, useEffect } from 'react';
import offer1 from '/images/offer1.png';
import offer2 from '/images/offer2.png';
import offer3 from '/images/offer3.png';

const groceryImg = [
  {
    img_url: offer1,
    alt: "offer1"
  },
  {
    img_url: offer2,
    alt: "offer2"
  },
  {
    img_url: offer3,
    alt: "offer3"
  },
];

const Banner = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Sliding animation
  const handleSlide = (direction) => {
    if (direction === "left") {
      setCurrentIndex((prevIndex) =>
        prevIndex === 0 ? groceryImg.length - 1 : prevIndex - 1
      );
    } else if (direction === "right") {
      setCurrentIndex((prevIndex) =>
        prevIndex === groceryImg.length - 1 ? 0 : prevIndex + 1
      );
    }
  };

  // Auto slide every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      handleSlide("right");
    }, 4000);

    return () => clearInterval(interval); // cleanup
  }, []);

  return (
    <section className="w-full flex flex-col items-center mt-4">
      <div className="w-full md:w-[62vw] px-1 py-4 md:px-0 md:py-4 flex flex-col items-start">
        <h1 className="text-3xl md:text-4xl font-extrabold text-green-800 leading-tight">
          Deals of <span className="text-green-600">the Day</span> 🏷️
        </h1>
        <div className="mt-2 w-[110px] h-[4px] bg-green-400 rounded-full"></div>
      </div>

      <div className="overflow-hidden w-full md:w-[62vw] h-[250px] md:h-[390px] relative rounded-2xl shadow-xl border border-green-100 bg-green-50 flex items-center">
        <div
          className="h-full flex transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {groceryImg.map((gImage, index) => (
            <div key={index} className="min-w-full h-full flex-shrink-0">
              <img
                src={gImage.img_url}
                alt={gImage.alt}
                className="w-full h-full object-cover rounded-2xl"
                style={{ boxShadow: '0 8px 28px rgba(32,120,52,0.16)' }}
                loading="lazy"
              />
            </div>
          ))}
        </div>

        {/* Navigation buttons */}
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full flex justify-between items-center px-4 z-20">
          <button
            onClick={() => handleSlide("left")}
            aria-label="Previous Slide"
            className="bg-white bg-opacity-70 hover:bg-green-600 hover:text-white text-green-900 text-3xl md:text-5xl p-3 rounded-full shadow-lg border border-green-300 transition-all duration-300"
          >
            &lt;
          </button>
          <button
            onClick={() => handleSlide("right")}
            aria-label="Next Slide"
            className="bg-white bg-opacity-70 hover:bg-green-600 hover:text-white text-green-900 text-3xl md:text-5xl p-3 rounded-full shadow-lg border border-green-300 transition-all duration-300"
          >
            &gt;
          </button>
        </div>

        {/* Indicators */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-3 z-10">
          {groceryImg.map((_, idx) => (
            <span
              key={idx}
              className={`inline-block w-4 h-4 rounded-full transition-all duration-250 border-2 border-green-400 ${currentIndex === idx ? 'bg-green-500 shadow-lg' : 'bg-white'}`}
              onClick={() => setCurrentIndex(idx)}
              style={{ cursor: 'pointer' }}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Banner;
