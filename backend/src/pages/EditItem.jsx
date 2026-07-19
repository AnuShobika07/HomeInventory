import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { getItemById, updateItem, uploadImage } from "../services/itemService";
import { getAllCategories } from "../services/categoryService";

function EditItem() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState({
    name: "",
    brand: "",
    model: "",
    description: "",
    purchasePrice: "",
    purchaseDate: "",
    condition: "Good",
    location: "",
    serialNumber: "",
    warrantyExpiry: "",
    imageUrl: "",
    categoryId: "",
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    fetchInitialData();
  }, [id]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      // 1. Fetch categories
      const categoriesData = await getAllCategories();
      setCategories(categoriesData);

      // 2. Fetch item details
      const itemData = await getItemById(id);
      setItem({
        name: itemData.name || "",
        brand: itemData.brand || "",
        model: itemData.model || "",
        description: itemData.description || "",
        purchasePrice: itemData.purchasePrice != null ? itemData.purchasePrice.toString() : "",
        purchaseDate: itemData.purchaseDate || "",
        condition: itemData.condition || "Good",
        location: itemData.location || "",
        serialNumber: itemData.serialNumber || "",
        warrantyExpiry: itemData.warrantyExpiry || "",
        imageUrl: itemData.imageUrl || "",
        categoryId: itemData.categoryId != null ? itemData.categoryId.toString() : "",
      });
    } catch (error) {
      console.error("Error loading item details:", error);
      alert("Failed to retrieve item information.");
      navigate("/items");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setItem({
      ...item,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadLoading(true);
    setUploadError("");

    try {
      const response = await uploadImage(file);
      setItem((prev) => ({ ...prev, imageUrl: response.url }));
      alert("Image uploaded successfully!");
    } catch (err) {
      console.error("Image upload error:", err);
      setUploadError(
        "Upload failed. Verify Cloudinary keys in application.properties or paste a URL below."
      );
    } finally {
      setUploadLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!item.name.trim()) {
      alert("Item Name is required.");
      return;
    }

    if (!item.categoryId) {
      alert("Please select a category.");
      return;
    }

    try {
      const payload = {
        ...item,
        purchasePrice: item.purchasePrice ? parseFloat(item.purchasePrice) : null,
        purchaseDate: item.purchaseDate || null,
        warrantyExpiry: item.warrantyExpiry || null,
        categoryId: parseInt(item.categoryId),
      };

      await updateItem(id, payload);
      alert("Item updated successfully!");
      navigate("/items");
    } catch (error) {
      console.error("Failed to update item:", error);
      alert(error.response?.data?.message || "Something went wrong while updating the item.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-indigo-600 border-opacity-50"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">✏️ Edit Item</h1>
          <p className="text-gray-500 mt-1">Modify inventory asset details</p>
        </div>
        <Link to="/items" className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm">
          ← Back to Items
        </Link>
      </div>

      <form onSubmit={handleUpdate} className="bg-white shadow-md rounded-2xl p-6 border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Item Specifications</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Item Name */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Item Name *</label>
            <input
              type="text"
              name="name"
              placeholder="Item Name"
              value={item.name}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Category Dropdown */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Category *</label>
            <select
              name="categoryId"
              value={item.categoryId}
              onChange={handleChange}
              className="border border-gray-300 bg-white rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Brand */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Brand</label>
            <input
              type="text"
              name="brand"
              placeholder="Brand"
              value={item.brand}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Model */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Model</label>
            <input
              type="text"
              name="model"
              placeholder="Model"
              value={item.model}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Purchase Price */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Purchase Price (₹)</label>
            <input
              type="number"
              name="purchasePrice"
              placeholder="Purchase Price"
              value={item.purchasePrice}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Purchase Date */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Purchase Date</label>
            <input
              type="date"
              name="purchaseDate"
              value={item.purchaseDate}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Serial Number */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Serial Number</label>
            <input
              type="text"
              name="serialNumber"
              placeholder="Serial Number"
              value={item.serialNumber}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Warranty Expiry */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Warranty Expiry</label>
            <input
              type="date"
              name="warrantyExpiry"
              value={item.warrantyExpiry}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Location */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Storage Location</label>
            <input
              type="text"
              name="location"
              placeholder="Location"
              value={item.location}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Condition */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Condition</label>
            <select
              name="condition"
              value={item.condition}
              onChange={handleChange}
              className="border border-gray-300 bg-white rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="New">New / Unopened</option>
              <option value="Good">Good / Like New</option>
              <option value="Fair">Fair / Used</option>
              <option value="Poor">Poor / Needs Repair</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col mt-5">
          <label className="text-gray-700 text-sm font-semibold mb-1">Description</label>
          <textarea
            name="description"
            placeholder="Description"
            value={item.description}
            onChange={handleChange}
            rows="3"
            className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Image Attachment (Upload & Text input fallback) */}
        <div className="mt-6 border-t border-gray-100 pt-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">🖼️ Item Image</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-1">
                Upload New File (Cloudinary)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                disabled={uploadLoading}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
              />
              {uploadLoading && (
                <p className="text-xs text-indigo-600 mt-2 animate-pulse">Uploading to Cloudinary...</p>
              )}
              {uploadError && (
                <p className="text-xs text-red-500 mt-2">{uploadError}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-1">
                Image URL
              </label>
              <input
                type="text"
                name="imageUrl"
                placeholder="Image URL"
                value={item.imageUrl}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {item.imageUrl && (
            <div className="mt-4 p-4 border border-gray-100 rounded-lg bg-gray-50 flex items-center gap-4">
              <img
                src={item.imageUrl}
                alt="Preview"
                className="w-20 h-20 rounded-lg object-cover border border-gray-200"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://placehold.co/200x200?text=Invalid+Image+URL";
                }}
              />
              <div>
                <p className="text-sm font-semibold text-gray-800">Image Preview</p>
                <button
                  type="button"
                  onClick={() => setItem((prev) => ({ ...prev, imageUrl: "" }))}
                  className="text-xs text-red-500 font-bold hover:underline mt-1"
                >
                  Remove Image
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="mt-8 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-lg w-full transition duration-200"
        >
          Update Item
        </button>
      </form>
    </div>
  );
}

export default EditItem;