import React, { useState, useEffect } from "react";
import MenuGrid from "./MenuGrid";

const Waiter = () => {
  const [category, setCategory] = useState("Breakfast");
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [tableNumber, setTableNumber] = useState("");

  // Notification State
  const [notification, setNotification] = useState(null);
  // API URL (Make sure this matches your setup)
  const API_URL = "http://192.168.1.100:5000/api";

  // --- NEW: Modern Notification Helper ---
  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // 1. Fetch foods
  useEffect(() => {
    const fetchFoods = async () => {
      try {
        const categoryMap = { Breakfast: 1, Lunch: 2, Dinner: 3 };
        const categoryId = categoryMap[category];

        const res = await fetch(`${API_URL}/food`);
        const data = await res.json();

        const filteredFoods = data.filter(
          (f) => f.categoryId === categoryId && f.status === 1
        );

        setFoods(filteredFoods);
      } catch (err) {
        console.error("Error fetching food:", err);
      }
    };

    fetchFoods();
  }, [category]);

  // 2. Add to Cart
  const handleAddOrder = (item, quantity) => {
    const existingIndex = orders.findIndex((o) => o.id === item.id);

    if (existingIndex >= 0) {
      const updatedOrders = [...orders];
      updatedOrders[existingIndex].quantity += quantity;
      setOrders(updatedOrders);
      showNotification(
        `Updated: ${item.name} (x${updatedOrders[existingIndex].quantity})`,
        "success"
      );
    } else {
      setOrders([...orders, { ...item, quantity }]);
      showNotification(`${item.name} added to cart`, "success");
    }
  };

  // 3. Remove Item
  const handleRemoveItem = (indexToRemove) => {
    const item = orders[indexToRemove];
    setOrders(orders.filter((_, index) => index !== indexToRemove));
    showNotification(`${item.name} removed`, "error");
  };

  // 4. Update Quantity
  const handleUpdateQuantity = (index, delta) => {
    const updatedOrders = [...orders];
    const newQuantity = updatedOrders[index].quantity + delta;

    if (newQuantity > 0) {
      updatedOrders[index].quantity = newQuantity;
      setOrders(updatedOrders);
    }
  };

  // 5. Submit Order
  const handleSubmitOrder = async () => {
    if (orders.length === 0) return showNotification("Cart is empty", "error");
    if (!tableNumber) return showNotification("Table number required", "error");

    const totalAmount = orders.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const orderPayload = {
      tableNumber: parseInt(tableNumber),
      orderDate: new Date().toISOString(),
      totalAmount: totalAmount,
      status: "Pending",
      transactionItems: orders.map((item) => ({
        foodId: item.id,
        quantity: item.quantity,
        price: item.price,
      })),
    };

    try {
      const response = await fetch(`${API_URL}/transactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      showNotification("Order sent to kitchen!", "success");
      setOrders([]);
      setTableNumber("");
      setShowCart(false);
    } catch (err) {
      console.error(err);
      showNotification("Submission failed", "error");
    }
  };

  const totalAmount = orders.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totalItems = orders.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-900 text-white pb-28">
      {/* === HEADER === */}
      <div className="pt-8 px-6 pb-4">
        <h1 className="text-3xl font-bold tracking-tight">Menu</h1>
        <p className="text-gray-400 text-sm">Select a category to begin</p>
      </div>

      {/* === MODERN CATEGORY PILLS === */}
      <div className="px-6 pb-2 sticky top-0 z-30 bg-gray-900/95 backdrop-blur-sm py-4 border-b border-white/5">
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {["Breakfast", "Lunch", "Dinner"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-6 py-2 rounded-full text-sm font-bold transition-all duration-300 border ${
                category === cat
                  ? "bg-[#BF7000] border-[#BF7000] text-white shadow-lg shadow-orange-900/50"
                  : "bg-transparent border-white/20 text-gray-300 hover:border-white/50 hover:bg-white/5"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* === MENU GRID === */}
      <div className="px-4 md:px-6">
        <MenuGrid items={foods} onAddOrder={handleAddOrder} />
      </div>

      {/* === MODERN NOTIFICATION TOAST (Top Center) === */}
      <div
        className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-[100] transition-all duration-500 ease-in-out ${
          notification
            ? "translate-y-0 opacity-100"
            : "-translate-y-20 opacity-0"
        }`}
      >
        {notification && (
          <div
            className={`flex items-center gap-3 px-6 py-3 rounded-full shadow-2xl backdrop-blur-md border border-white/10 ${
              notification.type === "error"
                ? "bg-red-500/90 text-white"
                : "bg-emerald-500/90 text-white"
            }`}
          >
            <span className="text-lg">
              {notification.type === "error" ? "⚠️" : "✓"}
            </span>
            <span className="font-bold text-sm tracking-wide">
              {notification.message}
            </span>
          </div>
        )}
      </div>

      {/* === FLOATING ACTION BUTTON (Cart) === */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setShowCart(true)}
          className="group relative bg-[#BF7000] text-white p-4 rounded-full shadow-xl shadow-orange-900/40 hover:bg-[#d68a18] hover:scale-110 transition-all duration-300"
        >
          {/* Icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
            />
          </svg>

          {/* Badge */}
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 bg-white text-[#BF7000] text-xs font-extrabold h-6 w-6 flex items-center justify-center rounded-full shadow-sm">
              {totalItems}
            </span>
          )}
        </button>
      </div>

      {/* === ORDER MODAL === */}
      {showCart && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-end md:items-center z-50 animate-in fade-in duration-200">
          <div className="bg-[#1a243a] w-full md:max-w-md md:rounded-2xl rounded-t-2xl shadow-2xl flex flex-col max-h-[90vh] border border-white/10">
            {/* Modal Header */}
            <div className="p-5 border-b border-white/10 flex justify-between items-center bg-[#131b2e]">
              <div>
                <h2 className="text-white text-xl font-bold">Your Order</h2>
                <p className="text-white/50 text-xs">
                  {totalItems} items selected
                </p>
              </div>
              <button
                onClick={() => setShowCart(false)}
                className="bg-white/5 hover:bg-white/10 text-white rounded-full p-2 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Order List */}
            <div className="p-5 overflow-y-auto flex-1 space-y-3">
              {orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-white/30 space-y-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-12 h-12"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                    />
                  </svg>
                  <p className="font-medium">Your cart is empty.</p>
                </div>
              ) : (
                orders.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center bg-[#232f46] p-4 rounded-xl border border-white/5 shadow-sm"
                  >
                    <div className="flex-1 pr-4">
                      <div className="font-bold text-white text-md leading-tight">
                        {item.name}
                      </div>
                      <div className="text-sm text-[#BF7000] font-bold mt-1">
                        ₱{(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>

                    {/* Qty Controls */}
                    <div className="flex items-center gap-3 bg-[#131b2e] rounded-lg p-1">
                      <button
                        onClick={() => handleUpdateQuantity(idx, -1)}
                        disabled={item.quantity <= 1}
                        className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 rounded disabled:opacity-30"
                      >
                        -
                      </button>
                      <span className="text-white font-bold text-sm w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQuantity(idx, 1)}
                        className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 rounded"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => handleRemoveItem(idx)}
                      className="ml-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 p-2 rounded-lg transition-colors"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                        />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer / Submit */}
            <div className="p-6 bg-[#131b2e] border-t border-white/10 space-y-4">
              <div className="flex justify-between items-center text-white font-medium">
                <span className="text-white/60">Total Amount</span>
                <span className="text-2xl font-bold text-[#BF7000]">
                  ₱{totalAmount.toFixed(2)}
                </span>
              </div>

              <div>
                <input
                  type="number"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full p-4 rounded-xl bg-[#232f46] border border-white/10 text-white font-bold text-center text-lg focus:border-[#BF7000] focus:ring-1 focus:ring-[#BF7000] outline-none transition-all placeholder:text-white/20"
                  placeholder="Enter Table #"
                />
              </div>

              <button
                onClick={handleSubmitOrder}
                disabled={orders.length === 0}
                className={`w-full font-bold text-lg py-4 rounded-xl shadow-lg transition-all active:scale-95 ${
                  orders.length === 0
                    ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-[#BF7000] to-[#d68a18] text-white hover:brightness-110"
                }`}
              >
                Send to Kitchen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Waiter;
