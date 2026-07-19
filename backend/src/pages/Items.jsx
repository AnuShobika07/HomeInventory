import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyItems, deleteItem } from "../services/itemService";

function Items() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await getMyItems();
      setItems(data);
      setError("");
    } catch (err) {
      console.error("Error fetching items:", err);
      setError("Failed to load inventory items. Please check if the backend is online.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this item?"
    );
    if (!confirmDelete) return;

    try {
      await deleteItem(id);
      alert("Item deleted successfully!");
      fetchItems();
    } catch (err) {
      console.error("Error deleting item:", err);
      alert(err.response?.data?.message || "Failed to delete the item.");
    }
  };

  const getConditionColor = (cond) => {
    const condition = cond ? cond.toLowerCase() : "";
    if (condition.includes("new")) return "bg-green-50 text-green-700 border-green-200";
    if (condition.includes("good")) return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (condition.includes("fair") || condition.includes("used"))
      return "bg-amber-50 text-amber-700 border-amber-200";
    return "bg-red-50 text-red-700 border-red-200";
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">📦 My Inventory</h1>
          <p className="text-gray-500 mt-1">Manage and track your household items</p>
        </div>
        <button
          onClick={() => navigate("/add-item")}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2.5 rounded-lg shadow-sm hover:shadow transition duration-200"
        >
          + Add Item
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded shadow-sm">
          <p className="font-semibold">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-indigo-600 border-opacity-50"></div>
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-4xl">📦</span>
            <h3 className="text-lg font-bold text-gray-700 mt-4">No Items Registered</h3>
            <p className="text-gray-500 mt-1">
              You haven't added any items to your inventory yet.
            </p>
            <button
              onClick={() => navigate("/add-item")}
              className="mt-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold px-4 py-2 rounded-lg transition"
            >
              Add Your First Item
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 text-sm font-semibold">
                  <th className="p-4">Item Details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Brand / Model</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Condition</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition duration-150">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://placehold.co/100x100?text=No+Image";
                            }}
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 text-xs">
                            No Img
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-800">{item.name}</p>
                          {item.serialNumber && (
                            <p className="text-xs text-gray-500">S/N: {item.serialNumber}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-gray-700">
                      {item.categoryName ? (
                        <span className="bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                          {item.categoryName}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs italic">Uncategorized</span>
                      )}
                    </td>
                    <td className="p-4 text-gray-600">
                      <div className="text-sm">
                        <p>{item.brand || "—"}</p>
                        {item.model && <p className="text-xs text-gray-500">{item.model}</p>}
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-gray-800">
                      ₹{item.purchasePrice != null ? item.purchasePrice.toLocaleString() : "0"}
                    </td>
                    <td className="p-4 text-gray-600 text-sm">
                      {item.location || "—"}
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getConditionColor(
                          item.condition
                        )}`}
                      >
                        {item.condition || "Good"}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => navigate(`/edit-item/${item.id}`)}
                          className="bg-white hover:bg-gray-50 text-indigo-600 border border-gray-200 hover:border-indigo-300 font-semibold px-3 py-1.5 rounded-lg text-sm transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 hover:border-red-200 font-semibold px-3 py-1.5 rounded-lg text-sm transition"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Items;