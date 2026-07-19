import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createItem, lookupBarcode, uploadImage } from "../services/itemService";
import { getAllCategories } from "../services/categoryService";

function AddItem() {
  const navigate = useNavigate();

  const [item, setItem] = useState({
    name: "",
    brand: "",
    model: "",
    purchasePrice: "",
    purchaseDate: "",
    location: "",
    serialNumber: "",
    warrantyExpiry: "",
    description: "",
    condition: "Good",
    imageUrl: "",
    categoryId: "",
  });

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // Special feature states
  const [barcode, setBarcode] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await getAllCategories();
      setCategories(data);
      if (data.length > 0) {
        setItem((prev) => ({ ...prev, categoryId: data[0].id.toString() }));
      }
    } catch (err) {
      console.error("Failed to load categories:", err);
    } finally {
      setCategoriesLoading(false);
    }
  };

  const handleChange = (e) => {
    setItem({
      ...item,
      [e.target.name]: e.target.value,
    });
  };

  const handleBarcodeSearch = async () => {
    if (!barcode.trim()) {
      alert("Please enter a barcode (UPC) first.");
      return;
    }

    setLookupLoading(true);
    try {
      const data = await lookupBarcode(barcode);
      setItem((prev) => ({
        ...prev,
        name: data.name || prev.name,
        brand: data.brand || prev.brand,
        model: data.model || prev.model,
        description: data.description || prev.description,
        imageUrl: data.imageUrl || prev.imageUrl,
      }));
      alert("Product details retrieved successfully!");
    } catch (err) {
      console.error("Barcode lookup error:", err);
      alert(
        err.response?.data?.message ||
          "Could not find product details for this barcode or service is unavailable. You can enter details manually."
      );
    } finally {
      setLookupLoading(false);
    }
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!item.name.trim()) {
      alert("Item Name is required.");
      return;
    }

    if (!item.categoryId) {
      alert("Please select or create a category first.");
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

      await createItem(payload);
      alert("Item added successfully!");
      navigate("/items");
    } catch (error) {
      console.error("Failed to save item:", error);
      alert(error.response?.data?.message || "Something went wrong while saving the item.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">✨ Add New Item</h1>
          <p className="text-gray-500 mt-1">Register a new asset in your inventory</p>
        </div>
        <Link to="/items" className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm">
          ← Back to Items
        </Link>
      </div>

      {categories.length === 0 && !categoriesLoading && (
        <div className="bg-amber-50 border-l-4 border-amber-500 text-amber-800 p-4 mb-6 rounded shadow-sm">
          <p className="font-semibold">⚠️ No Categories Available</p>
          <p className="text-sm">
            You must create at least one category before adding an item.{" "}
            <Link to="/categories" className="underline font-bold">
              Create Category Now
            </Link>
          </p>
        </div>
      )}

      {/* Barcode Lookup Tool */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-2xl border border-indigo-100 shadow-sm mb-6">
        <h2 className="text-lg font-bold text-indigo-900 mb-2">🔍 Barcode Lookup (Optional)</h2>
        <p className="text-xs text-indigo-700 mb-4">
          Have a barcode? Enter the UPC number to automatically autofill the name, brand, model, and image.
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Enter barcode UPC (e.g. 0190198066533)"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            className="flex-1 bg-white border border-indigo-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="button"
            onClick={handleBarcodeSearch}
            disabled={lookupLoading}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium px-5 py-2.5 rounded-lg text-sm transition"
          >
            {lookupLoading ? "Looking up..." : "Search"}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Item Specifications</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Item Name */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Item Name *</label>
            <input
              name="name"
              value={item.name}
              onChange={handleChange}
              placeholder="e.g. Living Room TV, Work Laptop"
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Category Dropdown */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Category *</label>
            {categoriesLoading ? (
              <div className="border border-gray-300 rounded-lg p-3 text-sm text-gray-400">
                Loading categories...
              </div>
            ) : (
              <select
                name="categoryId"
                value={item.categoryId}
                onChange={handleChange}
                className="border border-gray-300 bg-white rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Brand */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Brand</label>
            <input
              name="brand"
              value={item.brand}
              onChange={handleChange}
              placeholder="e.g. Sony, Apple, Samsung"
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Model */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Model</label>
            <input
              name="model"
              value={item.model}
              onChange={handleChange}
              placeholder="e.g. WH-1000XM4, iPhone 13"
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Purchase Price */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Purchase Price (₹)</label>
            <input
              name="purchasePrice"
              value={item.purchasePrice}
              onChange={handleChange}
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 15000"
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Purchase Date */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Purchase Date</label>
            <input
              name="purchaseDate"
              value={item.purchaseDate}
              onChange={handleChange}
              type="date"
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Serial Number */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Serial Number</label>
            <input
              name="serialNumber"
              value={item.serialNumber}
              onChange={handleChange}
              placeholder="Serial Number / Product Key"
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Warranty Expiry */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Warranty Expiry</label>
            <input
              name="warrantyExpiry"
              value={item.warrantyExpiry}
              onChange={handleChange}
              type="date"
              className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Location */}
          <div className="flex flex-col">
            <label className="text-gray-700 text-sm font-semibold mb-1">Storage Location</label>
            <input
              name="location"
              value={item.location}
              onChange={handleChange}
              placeholder="e.g. Living Room, Bedroom Closet"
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
            value={item.description}
            onChange={handleChange}
            placeholder="Add notes, specifications, or details"
            className="border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows="3"
          />
        </div>

        {/* Image Attachment (Upload & Text input fallback) */}
        <div className="mt-6 border-t border-gray-100 pt-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">🖼️ Item Image</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-1">
                Upload File (Cloudinary)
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
                Image URL (Fallback / Manual)
              </label>
              <input
                name="imageUrl"
                value={item.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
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
          disabled={categories.length === 0}
          className="mt-8 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold px-6 py-3 rounded-lg w-full transition duration-200"
        >
          Save Item
        </button>
      </form>
    </div>
  );
}

export default AddItem;