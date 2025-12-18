import React, { useEffect, useState } from "react";
import api from "../../../API/api";
const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Use your IP address here (or import 'api' from '../API/api')
  const API_URL = "http://192.168.1.100:5000/api";
  const VAT_RATE = 0.12;

  // Fetch Completed Transactions
  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_URL}/transactions`);
      if (!res.ok) throw new Error("Failed to fetch history");
      const data = await res.json();

      // Filter only "Completed" orders
      const completedOrders = data.filter((t) => t.status === "Completed");

      // Sort by newest first
      completedOrders.sort(
        (a, b) => new Date(b.orderDate) - new Date(a.orderDate)
      );

      setTransactions(completedOrders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // --- FIX 1: Calculate Total Sales (Including VAT) ---
  const totalSales = transactions.reduce((sum, t) => {
    const subtotal = t.totalAmount;
    const grandTotal = subtotal + subtotal * VAT_RATE;
    return sum + grandTotal;
  }, 0);

  if (loading) {
    return (
      <div className="text-white text-center p-10">Loading history...</div>
    );
  }

  return (
    <div className="p-8 bg-[#141D30] rounded-lg min-h-[400px] flex flex-col shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-white font-bold text-2xl">Transaction History</h2>
        {transactions.length > 0 && (
          <button
            onClick={fetchHistory}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md transition"
          >
            Refresh List
          </button>
        )}
      </div>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-grow text-white/50">
          <span className="text-4xl mb-2">📜</span>
          <p className="text-xl font-bold">No completed transactions yet.</p>
        </div>
      ) : (
        <>
          <div className="overflow-y-auto max-h-[500px] mb-6 border border-white/20 rounded-lg">
            <table className="w-full text-white table-auto border-collapse">
              <thead className="bg-[#1a243a] sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 text-left font-bold border-b border-white/10">
                    Order ID
                  </th>
                  <th className="px-4 py-3 text-left font-bold border-b border-white/10">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left font-bold border-b border-white/10">
                    Items
                  </th>
                  {/* Added Subtotal Column */}
                  <th className="px-4 py-3 text-right font-bold border-b border-white/10 text-white/50">
                    Subtotal
                  </th>
                  {/* Added VAT Column */}
                  <th className="px-4 py-3 text-right font-bold border-b border-white/10 text-white/50">
                    VAT (12%)
                  </th>
                  <th className="px-4 py-3 text-right font-bold border-b border-white/10">
                    Grand Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => {
                  // --- FIX 2: Calculate specific row totals ---
                  const subtotal = t.totalAmount;
                  const vat = subtotal * VAT_RATE;
                  const grandTotal = subtotal + vat;

                  return (
                    <tr
                      key={t.id}
                      className="border-b border-white/10 hover:bg-white/5 transition"
                    >
                      <td className="px-4 py-3 text-white/70">#{t.id}</td>
                      <td className="px-4 py-3">
                        {new Date(t.orderDate).toLocaleDateString()} <br />
                        <span className="text-xs text-white/50">
                          {new Date(t.orderDate).toLocaleTimeString()}
                        </span>
                      </td>
                      <td className="px-4 py-3 max-w-xs">
                        {t.transactionItems &&
                          t.transactionItems.map((item, idx) => (
                            <div key={idx} className="text-sm truncate">
                              <span className="text-[#BF7000] font-bold">
                                {item.quantity}x
                              </span>{" "}
                              {item.food ? item.food.name : "Item"}
                            </div>
                          ))}
                      </td>

                      {/* Subtotal Display */}
                      <td className="px-4 py-3 text-right text-white/50">
                        ₱{subtotal.toFixed(2)}
                      </td>

                      {/* VAT Display */}
                      <td className="px-4 py-3 text-right text-white/50">
                        ₱{vat.toFixed(2)}
                      </td>

                      {/* Grand Total Display */}
                      <td className="px-4 py-3 text-right font-bold text-[#BF7000] text-lg">
                        ₱{grandTotal.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="text-white font-bold text-2xl text-right border-t border-white/20 pt-4">
            Total Sales (Inc. VAT):{" "}
            <span className="text-[#BF7000]">₱{totalSales.toFixed(2)}</span>
          </div>
        </>
      )}
    </div>
  );
};

export default TransactionHistory;
