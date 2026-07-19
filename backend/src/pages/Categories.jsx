import { useEffect, useState } from "react";
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/categoryService";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [currentCategory, setCurrentCategory] = useState({
    id: null,
    name: "",
    description: "",
  });
  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await getAllCategories();
      setCategories(data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to fetch categories. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;

    try {
      const saved = await createCategory(newCategory);
      setCategories([...categories, saved]);
      setNewCategory({ name: "", description: "" });
      alert("Category created successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to create category. Please try again.");
    }
  };

  const handleEditClick = (cat) => {
    setIsEditing(true);
    setCurrentCategory({
      id: cat.id,
      name: cat.name,
      description: cat.description || "",
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!currentCategory.name.trim()) return;

    try {
      const updated = await updateCategory(currentCategory.id, {
        name: currentCategory.name,
        description: currentCategory.description,
      });

      setCategories(
        categories.map((cat) => (cat.id === currentCategory.id ? updated : cat))
      );
      setIsEditing(false);
      setCurrentCategory({ id: null, name: "", description: "" });
      alert("Category updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to update category. Please try again.");
    }
  };

  const handleDeleteClick = async (id) => {
    const confirm = window.confirm(
      "Are you sure you want to delete this category? Warning: This will delete all items assigned to this category!"
    );
    if (!confirm) return;

    try {
      await deleteCategory(id);
      setCategories(categories.filter((cat) => cat.id !== id));
      alert("Category deleted successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to delete category. It may have active items or dependency issues.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">🏷️ Categories</h1>
      <p className="text-gray-500 mb-8">
        Organize your household items into categories to track and filter them easily.
      </p>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded shadow-sm">
          <p className="font-semibold">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Add/Edit form */}
        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 h-fit">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            {isEditing ? "✏️ Edit Category" : "✨ Create Category"}
          </h2>

          <form onSubmit={isEditing ? handleEditSubmit : handleAddSubmit}>
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Category Name
              </label>
              <input
                type="text"
                placeholder="e.g., Electronics, Kitchen, Documents"
                value={isEditing ? currentCategory.name : newCategory.name}
                onChange={(e) =>
                  isEditing
                    ? setCurrentCategory({ ...currentCategory, name: e.target.value })
                    : setNewCategory({ ...newCategory, name: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Description
              </label>
              <textarea
                placeholder="Briefly describe what goes in this category"
                value={
                  isEditing ? currentCategory.description : newCategory.description
                }
                onChange={(e) =>
                  isEditing
                    ? setCurrentCategory({
                        ...currentCategory,
                        description: e.target.value,
                      })
                    : setNewCategory({ ...newCategory, description: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows="4"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition duration-200"
              >
                {isEditing ? "Update" : "Save Category"}
              </button>

              {isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2.5 rounded-lg transition duration-200"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right column: Categories list */}
        <div className="lg:col-span-2">
          {loading ? (
            <div className="flex justify-center items-center h-48">
              <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-indigo-600 border-opacity-50"></div>
            </div>
          ) : categories.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
              <span className="text-4xl">📂</span>
              <h3 className="text-lg font-bold text-gray-700 mt-4">No Categories Found</h3>
              <p className="text-gray-500 mt-1">
                Start by creating your first category in the sidebar form.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition duration-200"
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="text-lg font-bold text-gray-800">
                        {cat.name}
                      </h3>
                      <span className="bg-indigo-50 text-indigo-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                        ID: {cat.id}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mt-2 line-clamp-3">
                      {cat.description || "No description provided."}
                    </p>
                  </div>

                  <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-gray-50">
                    <button
                      onClick={() => handleEditClick(cat)}
                      className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 px-3 py-1.5 rounded hover:bg-indigo-50 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(cat.id)}
                      className="text-sm font-semibold text-red-600 hover:text-red-800 px-3 py-1.5 rounded hover:bg-red-50 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Categories;