import { useEffect, useState } from "react";
import { getMyItems, getDashboardStats } from "../services/itemService";

function Dashboard() {
  const userName = localStorage.getItem("userName");

  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({
    totalItems: 0,
    totalCategories: 0,
    totalValueInr: 0,
    totalValueUsd: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [itemsData, statsData] = await Promise.all([
        getMyItems(),
        getDashboardStats(),
      ]);

      setItems(itemsData);
      setStats(statsData);
      setError("");
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
      setError("Unable to retrieve stats. Please verify backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Welcome Back, {userName} 👋
        </h1>
        <p className="text-gray-500 mt-1">
          Here's a live overview of your home inventory metrics.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded shadow-sm">
          <p className="font-semibold">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-indigo-600 border-opacity-50"></div>
        </div>
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Total Items */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow transition duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-500 font-semibold text-sm">📦 Total Items</span>
                <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg text-lg">🛍️</span>
              </div>
              <p className="text-3xl font-bold text-gray-800">{stats.totalItems}</p>
            </div>

            {/* Categories */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow transition duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-500 font-semibold text-sm">📂 Categories</span>
                <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg text-lg">🏷️</span>
              </div>
              <p className="text-3xl font-bold text-gray-800">{stats.totalCategories}</p>
            </div>

            {/* Inventory Value in INR */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow transition duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-500 font-semibold text-sm">💰 Value (INR)</span>
                <span className="p-2 bg-green-50 text-green-600 rounded-lg text-lg">₹</span>
              </div>
              <p className="text-3xl font-bold text-gray-800">
                ₹{stats.totalValueInr.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </div>

            {/* Inventory Value in USD */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow transition duration-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-500 font-semibold text-sm">💵 Value (USD)</span>
                <span className="p-2 bg-emerald-50 text-emerald-600 rounded-lg text-lg">$</span>
              </div>
              <p className="text-3xl font-bold text-gray-800">
                ${stats.totalValueUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
              <span className="text-[10px] text-gray-400 mt-1 block">Live exchange rate from API</span>
            </div>
          </div>

          {/* Recent Items */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mt-8 p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">🆕 Recently Added Items</h2>

            {items.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No items added yet. Navigate to "My Items" to get started.</p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-gray-100">
                <ul className="divide-y divide-gray-100 bg-white">
                  {items.slice(0, 5).map((item) => (
                    <li
                      key={item.id}
                      className="p-4 flex items-center justify-between hover:bg-gray-50 transition"
                    >
                      <div className="flex items-center gap-3">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover border border-gray-200"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://placehold.co/100x100?text=No+Image";
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs border border-gray-200">
                            No Img
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-800 text-sm">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.categoryName || "Uncategorized"}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-semibold text-gray-800 text-sm">
                          ₹{item.purchasePrice ? item.purchasePrice.toLocaleString() : "0"}
                        </span>
                        <p className="text-[10px] text-gray-400">{item.condition || "Good"}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;