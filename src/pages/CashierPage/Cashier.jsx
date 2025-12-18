import React, { useEffect, useState } from "react";
import RoleLayout from "../../components/RoleLayout";

function Cashier() {
  const [active, setActive] = useState("Cashier");
  const [cashierOrders, setCashierOrders] = useState([]);
  const [notification, setNotification] = useState("");
  const [showNotif, setShowNotif] = useState(false);

  // Payment Modal State
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [amountPaid, setAmountPaid] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // NEW STATE: Store the calculated Grand Total for the modal
  const [currentGrandTotal, setCurrentGrandTotal] = useState(0);

  const API_URL = "http://192.168.1.100:5000/api";
  const VAT_RATE = 0.12;

  // --- Notification Helper ---
  const showNotification = (msg) => {
    setNotification(msg);
    setShowNotif(true);
    setTimeout(() => setShowNotif(false), 2000);
    setTimeout(() => setNotification(""), 2500);
  };

  // --- 1. FETCH "READY" ORDERS ---
  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/transactions`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();

      const readyOrders = data.filter((order) => order.status === "Ready");
      setCashierOrders(readyOrders);
    } catch (err) {
      console.error("Error loading cashier orders:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  // --- 2. OPEN PAYMENT MODAL ---
  // Updated: Accept the calculated Grand Total
  const handleOpenPayment = (order, calculatedTotal) => {
    setSelectedOrder(order);
    setCurrentGrandTotal(calculatedTotal); // Store the total with VAT
    setAmountPaid("");
    setShowPaymentModal(true);
  };

  // --- 3. SUBMIT PAYMENT TO API ---
  const handleProcessPayment = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;

    const paymentAmount = parseFloat(amountPaid);

    // FIX: Validate against the Grand Total (with VAT), not the database subtotal
    if (isNaN(paymentAmount) || paymentAmount < currentGrandTotal) {
      alert(
        "Insufficient payment amount! Total is ₱" + currentGrandTotal.toFixed(2)
      );
      return;
    }

    const payload = {
      paymentMethod: "Cash",
      amountPaid: paymentAmount,
    };

    try {
      const res = await fetch(
        `${API_URL}/transactions/${selectedOrder.id}/pay`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText);
      }

      const result = await res.json();

      // Note: The backend might return a different change calculation if it doesn't know about the added VAT.
      // Ideally, update the backend to calculate VAT too.
      // For now, we calculate change locally for the notification:
      const localChange = paymentAmount - currentGrandTotal;

      showNotification(`Payment Success! Change: ₱${localChange.toFixed(2)}`);
      setShowPaymentModal(false);
      fetchOrders();
    } catch (err) {
      console.error(err);
      alert("Payment Failed: " + err.message);
    }
  };

  return (
    <RoleLayout activeRole={active} onRoleChange={setActive}>
      <div className="w-full max-w-[90vw] md:max-w-[1580px] min-h-[600px] bg-[#212E4A] rounded-lg shadow-lg mt-10">
        <div className="flex justify-between items-center px-7 py-7">
          <h1 className="md:text-2xl font-bold font-[Arial] text-white">
            Cashier & Payment
          </h1>
          <button
            onClick={fetchOrders}
            className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded transition cursor-pointer"
          >
            Refresh List
          </button>
        </div>

        {cashierOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-white/50">
            <span className="text-4xl mb-2">💸</span>
            <p className="font-bold">No orders ready for payment.</p>
          </div>
        ) : (
          <div className="px-7 pb-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {cashierOrders.map((order) => {
              // --- FIX IS HERE (MATH) ---
              // 1. Treat database amount as the Subtotal
              const subtotal = order.totalAmount;
              // 2. Calculate VAT (12%)
              const vatAmount = subtotal * VAT_RATE;
              // 3. Add them together for the Grand Total
              const grandTotal = subtotal + vatAmount;

              return (
                <div
                  key={order.id}
                  className="bg-[#18233A] rounded-lg p-5 text-white shadow-md hover:shadow-xl transition duration-300 w-full border-t-4 border-blue-500"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">
                      Table #{order.tableNumber}
                    </h2>
                    <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded uppercase font-bold">
                      Ready
                    </span>
                  </div>

                  {/* Header */}
                  <div className="grid grid-cols-4 gap-2 text-xs font-semibold text-white/50 border-b border-white/10 pb-2 uppercase">
                    <span className="col-span-2">Item</span>
                    <span className="text-right">Qty</span>
                    <span className="text-right">Price</span>
                  </div>

                  {/* Items List */}
                  <div className="mt-3 space-y-2 max-h-[150px] overflow-y-auto">
                    {order.transactionItems &&
                      order.transactionItems.map((item, i) => (
                        <div key={i} className="grid grid-cols-4 gap-2 text-sm">
                          <span className="col-span-2 truncate font-medium">
                            {item.food ? item.food.name : "Item"}
                          </span>
                          <span className="text-right text-white/70">
                            {item.quantity}
                          </span>
                          <span className="text-right text-[#BF7000]">
                            ₱{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                  </div>

                  {/* Totals */}
                  <div className="mt-4 border-t border-white/10 pt-3 text-sm space-y-1">
                    <div className="flex justify-between text-white/60 text-xs">
                      <span>Subtotal (Vatable)</span>
                      <span>₱{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-white/60 text-xs">
                      <span>VAT (12%)</span>
                      <span>₱{vatAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t border-white/10 pt-2 mt-2">
                      <span>Total</span>
                      <span className="text-[#BF7000]">
                        ₱{grandTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <button
                    // Pass the grandTotal to the handler
                    onClick={() => handleOpenPayment(order, grandTotal)}
                    className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-md shadow-lg transition-transform hover:scale-[1.02]"
                  >
                    Process Payment
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* --- PAYMENT MODAL --- */}
        {showPaymentModal && selectedOrder && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50">
            <div className="bg-[#212E4A] p-8 rounded-lg shadow-2xl w-full max-w-sm border border-white/10">
              <h2 className="text-2xl font-bold text-white mb-1">
                Process Payment
              </h2>
              <p className="text-white/50 mb-6">
                Table #{selectedOrder.tableNumber}
              </p>

              <div className="space-y-4">
                <div className="flex justify-between text-white text-lg">
                  <span>Amount Due:</span>
                  <span className="font-bold text-[#BF7000]">
                    ₱{currentGrandTotal.toFixed(2)}
                  </span>
                </div>

                <div>
                  <label className="text-white block mb-2 text-sm">
                    Amount Received
                  </label>
                  <input
                    type="number"
                    autoFocus
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="w-full p-3 bg-[#18233A] border border-white/20 rounded text-white text-xl font-bold outline-none focus:border-[#BF7000]"
                    placeholder="0.00"
                  />
                </div>

                {/* Change Preview */}
                {parseFloat(amountPaid) >= currentGrandTotal && (
                  <div className="flex justify-between text-green-400 text-lg font-bold pt-2 border-t border-white/10">
                    <span>Change:</span>
                    <span>
                      ₱{(parseFloat(amountPaid) - currentGrandTotal).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 bg-gray-600 hover:bg-gray-500 text-white py-3 rounded font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleProcessPayment}
                  className="flex-1 bg-[#BF7000] hover:bg-[#a66500] text-white py-3 rounded font-bold shadow-lg"
                >
                  Confirm Pay
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Notification Toast */}
        {notification && (
          <div
            className={`fixed bottom-5 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-6 py-3 rounded-md shadow-2xl z-[100] border border-white/10 transition-all duration-500 transform ${
              showNotif
                ? "translate-y-0 opacity-100"
                : "translate-y-8 opacity-0"
            }`}
          >
            <span className="font-bold">✅ {notification}</span>
          </div>
        )}
      </div>
    </RoleLayout>
  );
}

export default Cashier;
