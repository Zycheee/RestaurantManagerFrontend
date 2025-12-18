import React, { useState, useEffect } from "react";
import RoleLayout from "../../components/RoleLayout";

function Kitchen() {
  const [active, setActive] = useState("Kitchen");
  const [kitchenOrders, setKitchenOrders] = useState([]);
  const [notification, setNotification] = useState("");
  const [showNotif, setShowNotif] = useState(false);

  const API_URL = "http://192.168.1.100:5000/api";

  // --- Notification Helper ---
  const showNotification = (msg) => {
    setNotification(msg);
    setShowNotif(true);
    setTimeout(() => setShowNotif(false), 2000);
    setTimeout(() => setNotification(""), 2500);
  };

  // --- 1. FETCH ORDERS FROM API ---
  // This replaces the old localStorage logic
  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/transactions`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();

      // Filter: Only show active orders (Pending or Cooking)
      // We hide "Completed" or "Ready" orders to keep the screen clean
      const activeOrders = data.filter(
        (order) => order.status === "Pending" || order.status === "Cooking"
      );

      setKitchenOrders(activeOrders);
    } catch (err) {
      console.error("Error loading kitchen orders:", err);
    }
  };

  // --- 2. AUTO-REFRESH (POLLING) ---
  useEffect(() => {
    fetchOrders(); // Load immediately

    // Check for new orders every 5 seconds
    const interval = setInterval(() => {
      fetchOrders();
    }, 5000);

    return () => clearInterval(interval); // Cleanup when leaving page
  }, []);

  // --- 3. UPDATE STATUS HANDLER ---
  const handleUpdateStatus = async (orderId, currentStatus) => {
    // If it's Pending, move to Ready. You can add intermediate steps like "Cooking" if you want.
    const newStatus = "Ready";

    try {
      // We send a simple string in quotes for the status
      const res = await fetch(`${API_URL}/transactions/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStatus),
      });

      if (!res.ok) throw new Error("Failed to update status");

      // Refresh the list immediately to remove the finished order
      fetchOrders();
      showNotification("Order marked as Ready!");
    } catch (err) {
      console.error(err);
      showNotification("Error updating order.");
    }
  };

  return (
    <RoleLayout activeRole={active} onRoleChange={setActive}>
      <div className="w-full max-w-[90vw] md:max-w-[1580px] min-h-[600px] bg-[#212E4A] rounded-lg shadow-lg mt-10">
        {/* Header with Refresh Button */}
        <div className="flex justify-between items-center px-7 py-7">
          <h1 className="md:text-2xl font-bold font-[Arial] text-white">
            Kitchen Order Line
          </h1>
          <button
            onClick={fetchOrders}
            className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded transition cursor-pointer"
          >
            Refresh List
          </button>
        </div>

        {kitchenOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-white/50">
            <span className="text-4xl mb-2">✅</span>
            <p className="font-bold">No pending orders.</p>
          </div>
        ) : (
          /* --- Grid Container --- */
          <div className="px-7 pb-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {kitchenOrders.map((order) => (
              /* --- Order Card --- */
              <div
                key={order.id}
                className={`rounded-lg p-5 text-white shadow-md hover:shadow-xl transition duration-300 w-full border-l-4 ${
                  order.status === "Pending"
                    ? "bg-[#18233A] border-yellow-500"
                    : "bg-[#18233A] border-green-500"
                }`}
              >
                {/* Card Header */}
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h2 className="text-xl font-bold font-[Arial]">
                      Table #{order.tableNumber}
                    </h2>
                    <span className="text-xs uppercase font-bold text-yellow-500">
                      {order.status}
                    </span>
                  </div>

                  <button
                    className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-3 py-2 rounded-md transition duration-200 cursor-pointer shadow-lg"
                    onClick={() => handleUpdateStatus(order.id, order.status)}
                  >
                    Mark Ready
                  </button>
                </div>

                {/* Table Header */}
                <div className="grid grid-cols-3 gap-4 text-white/60 font-medium text-xs border-b border-white/10 pb-2 uppercase tracking-wide">
                  <span className="col-span-2">Item</span>
                  <span className="text-right">Qty</span>
                </div>

                {/* Items List */}
                <div className="mt-3 space-y-2 max-h-[200px] overflow-y-auto">
                  {order.transactionItems &&
                    order.transactionItems.map((item, i) => (
                      <div key={i} className="grid grid-cols-3 gap-4">
                        <div className="col-span-2 bg-black/40 text-white p-2 rounded-md flex items-center">
                          {/* Display Food Name safely */}
                          <span className="text-sm font-medium">
                            {item.food ? item.food.name : "Unknown Item"}
                          </span>
                        </div>

                        <div className="bg-black/40 text-white p-2 rounded-md flex items-center justify-center font-bold text-[#BF7000]">
                          <span className="text-sm">{item.quantity}</span>
                        </div>
                      </div>
                    ))}
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 text-right text-sm text-white/50">
                  Order ID: #{order.id}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Notification Toast */}
        {notification && (
          <div
            className={`fixed bottom-5 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-6 py-3 rounded-md shadow-2xl z-50 flex items-center gap-3 border border-white/10
          transition-all duration-500 transform ${
            showNotif ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
          >
            <span className="text-xl">👨‍🍳</span>
            <span className="font-bold">{notification}</span>
          </div>
        )}
      </div>
    </RoleLayout>
  );
}

export default Kitchen;
