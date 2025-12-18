import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom";
import api from "../API/api"; // <--- 1. IMPORT YOUR CENTRAL API

const AddItemModal = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [itemData, setItemData] = useState({
    name: "",
    image: null,
    quantity: 0,
    price: 0,
    status: true,
    categoryId: "",
  });

  const [categories, setCategories] = useState([]);

  // --- 2. FETCH CATEGORIES USING API INSTANCE ---
  useEffect(() => {
    if (isOpen) {
      // Use api.get instead of fetch
      api
        .get("/foodcategories")
        .then((response) => {
          // Axios stores the actual result in ".data"
          setCategories(response.data);
        })
        .catch((err) => {
          console.error("Failed to fetch categories:", err);
          // Optional: Add a fallback or alert if it fails
          // alert("Could not load categories. Check your connection.");
        });
    }
  }, [isOpen]);

  useEffect(() => {
    if (initialData) {
      setItemData({
        name: initialData.name || "",
        image: null,
        quantity: initialData.quantity || 0,
        price: initialData.price || 0,
        status: initialData.status ?? true,
        categoryId: initialData.categoryId?.toString() || "",
      });
    } else {
      // Reset form when opening "Add New"
      setItemData({
        name: "",
        image: null,
        quantity: 0,
        price: 0,
        status: true,
        categoryId: "",
      });
    }
  }, [initialData, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === "checkbox") {
      setItemData((prev) => ({ ...prev, [name]: checked }));
    } else if (type === "file") {
      setItemData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setItemData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!itemData.categoryId) {
      alert("Please select a category!");
      return;
    }

    const qty = parseInt(itemData.quantity);
    if (qty < 0 || qty > 1000) {
      alert("Quantity must be between 0 and 1000.");
      return;
    }

    const payload = {
      id: initialData?.id,
      name: itemData.name,
      quantity: qty,
      price: parseFloat(itemData.price),
      status: itemData.status ? 1 : 0,
      categoryId: parseInt(itemData.categoryId),
      image: itemData.image,
    };

    onSubmit(payload);
  };

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[99999]">
      <div className="bg-[#212E4A] rounded-lg p-6 w-full max-w-md border border-white/20 shadow-2xl relative">
        <h2 className="text-white text-2xl mb-4 font-bold border-b border-white/10 pb-2">
          {initialData ? "Update Item" : "Add New Item"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image Upload */}
          <div>
            <label className="text-white block mb-1">Item Image</label>
            <div className="flex items-center space-x-3 p-2 border border-dashed border-white/30 rounded-md">
              <input
                type="file"
                name="image"
                id="imageUpload"
                onChange={handleChange}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => document.getElementById("imageUpload").click()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md cursor-pointer transition-colors"
              >
                Choose File
              </button>
              <span className="text-white text-sm truncate max-w-[150px]">
                {itemData.image ? itemData.image.name : "No file selected"}
              </span>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="text-white block mb-1">Item Name</label>
            <input
              type="text"
              name="name"
              value={itemData.name}
              onChange={handleChange}
              className="w-full p-2 bg-[#1a243a] border border-white/20 rounded-md font-medium text-white focus:border-[#BF7000] outline-none"
              required
              placeholder="e.g. Cheese Burger"
            />
          </div>

          {/* Quantity */}
          <div>
            <label className="text-white block mb-1">Quantity (Max 1000)</label>
            <input
              type="number"
              name="quantity"
              value={itemData.quantity}
              onChange={handleChange}
              className="w-full p-2 bg-[#1a243a] border border-white/20 rounded-md font-medium text-white focus:border-[#BF7000] outline-none"
              required
              min={0}
              max={1000}
            />
          </div>

          {/* Price */}
          <div>
            <label className="text-white block mb-1">Price</label>
            <input
              type="number"
              name="price"
              value={itemData.price}
              onChange={handleChange}
              className="w-full p-2 bg-[#1a243a] border border-white/20 rounded-md font-medium text-white focus:border-[#BF7000] outline-none"
              required
              min={0.01}
              step={0.01}
            />
          </div>

          {/* Status */}
          <div>
            <label className="text-white block mb-1">Status</label>
            <select
              name="status"
              value={itemData.status ? "1" : "0"}
              onChange={(e) =>
                setItemData((prev) => ({
                  ...prev,
                  status: e.target.value === "1",
                }))
              }
              className="w-full p-2 bg-[#1a243a] border border-white/20 rounded-md text-white font-medium focus:border-[#BF7000] outline-none"
            >
              <option value="1" className="bg-[#212E4A]">
                Available
              </option>
              <option value="0" className="bg-[#212E4A]">
                Out of Stock
              </option>
            </select>
          </div>

          {/* Category Dropdown */}
          <div>
            <label className="text-white block mb-1">Category</label>
            <select
              name="categoryId"
              value={itemData.categoryId}
              onChange={handleChange}
              className="w-full p-2 bg-[#1a243a] border border-white/20 rounded-md text-white font-medium focus:border-[#BF7000] outline-none"
              required
            >
              <option value="" className="bg-[#212E4A]">
                Select Category
              </option>
              {categories.map((cat) => (
                <option
                  key={cat.id}
                  value={cat.id.toString()}
                  className="bg-[#212E4A]"
                >
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-transparent border border-gray-500 text-white rounded-md hover:bg-gray-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-[#BF7000] hover:bg-[#a66500] text-white font-bold rounded-md shadow-lg transition-colors cursor-pointer"
            >
              {initialData ? "Update Item" : "Add Item"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default AddItemModal;
