// src/components/MenuGrid.jsx
import React, { useState } from "react";

const MenuGrid = ({ items, onAddOrder }) => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const handleSelect = (item) => {
    setSelectedItem(item);
    setQuantity(1);
  };

  const handleConfirm = () => {
    if (selectedItem) {
      onAddOrder(selectedItem, quantity);
      setSelectedItem(null);
    }
  };

  // --- KEEPING YOUR IP CONFIGURATION ---
  const getImageUrl = (imagePath) => {
    if (!imagePath) return "/assets/placeholder.png";
    if (imagePath.startsWith("http")) return imagePath;

    const cleanPath = imagePath.startsWith("/")
      ? imagePath.substring(1)
      : imagePath;

    if (cleanPath.startsWith("images/")) {
      return `http://192.168.1.100:5000/${cleanPath}`;
    }
    return `http://192.168.1.100:5000/images/${cleanPath}`;
  };

  return (
    <>
      {/* ITEMS GRID */}
      <div className="mt-5">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-white/50">
            <span className="text-4xl mb-2">🍽️</span>
            <p className="text-lg">No items available.</p>
          </div>
        ) : (
          // --- 1. GRID LAYOUT FIX ---
          // grid-cols-2 forces side-by-side on mobile.
          // md:grid-cols-3 and lg:grid-cols-4 expand for larger screens.
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-6">
            {items.map((item) => (
              <div
                key={item.id}
                onClick={() => handleSelect(item)}
                className="group relative bg-[#212E4A] rounded-2xl overflow-hidden shadow-lg border border-white/5 hover:border-[#BF7000]/50 transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col"
              >
                {/* Image Area */}
                <div className="w-full aspect-square overflow-hidden bg-gray-900 relative">
                  <img
                    src={getImageUrl(item.imageUrl)}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        "https://via.placeholder.com/300?text=No+Image";
                    }}
                  />
                  {/* Price Tag Overlay */}
                  <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-[#BF7000] font-bold px-3 py-1 rounded-full text-xs md:text-sm border border-[#BF7000]/30 shadow-sm">
                    ₱{item.price.toFixed(2)}
                  </div>
                </div>

                {/* Content Area */}
                <div className="p-3 md:p-4 flex flex-col flex-grow justify-between">
                  <div>
                    <h3 className="text-white font-bold text-sm md:text-lg leading-tight line-clamp-2 mb-1">
                      {item.name}
                    </h3>
                  </div>

                  {/* Add Button */}
                  <div className="mt-3">
                    <button className="w-full bg-[#BF7000] hover:bg-[#a66500] text-white text-xs md:text-sm font-bold py-2 rounded-lg transition-colors shadow-md flex items-center justify-center gap-2">
                      <span>Add to Order</span>
                      <span className="bg-white/20 rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
                        +
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* --- MODERN MODAL DESIGN --- */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-[9999] p-4 animate-in fade-in duration-200">
          <div className="bg-[#1a243a] w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden border border-white/10 flex flex-col max-h-[90vh]">
            {/* Modal Header Image */}
            <div className="relative h-48 w-full bg-gray-900">
              <img
                src={getImageUrl(selectedItem.imageUrl)}
                alt={selectedItem.name}
                className="w-full h-full object-cover opacity-90"
                onError={(e) =>
                  (e.target.src = "https://via.placeholder.com/300")
                }
              />
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-3 right-3 bg-black/50 text-white rounded-full p-2 hover:bg-black/80 backdrop-blur-md"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h2 className="text-2xl font-bold text-white leading-tight pr-4">
                  {selectedItem.name}
                </h2>
                <span className="text-[#BF7000] text-xl font-bold whitespace-nowrap">
                  ₱{selectedItem.price.toFixed(2)}
                </span>
              </div>

              <p className="text-white/50 text-sm mb-6">
                Select quantity to add to your order.
              </p>

              {/* Quantity Stepper */}
              <div className="flex items-center justify-between bg-[#111827] rounded-xl p-2 mb-6 border border-white/5">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-12 h-10 bg-[#212E4A] hover:bg-[#2d3f66] text-white rounded-lg text-xl font-bold transition-colors"
                >
                  -
                </button>
                <span className="text-white text-2xl font-bold w-12 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-12 h-10 bg-[#BF7000] hover:bg-[#a66500] text-white rounded-lg text-xl font-bold transition-colors shadow-lg"
                >
                  +
                </button>
              </div>

              {/* Total & Confirm */}
              <div className="space-y-3">
                <div className="flex justify-between text-white/70 text-sm font-medium">
                  <span>Total Amount</span>
                  <span className="text-white">
                    ₱{(selectedItem.price * quantity).toFixed(2)}
                  </span>
                </div>
                <button
                  onClick={handleConfirm}
                  className="w-full bg-gradient-to-r from-[#BF7000] to-[#d68a18] text-white font-bold text-lg py-3 rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition-all"
                >
                  Confirm Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MenuGrid;
