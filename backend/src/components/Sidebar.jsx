import { Link } from "react-router-dom";

function Sidebar() {
  return (
    <div className="w-64 h-screen bg-indigo-700 text-white p-6">

      <h1 className="text-2xl font-bold mb-10">
        🏠 Home Inventory
      </h1>

      <nav className="flex flex-col gap-4">

        <Link to="/dashboard" className="hover:text-indigo-200">
          Dashboard
        </Link>

        <Link to="/items" className="hover:text-indigo-200">
          My Items
        </Link>

        <Link to="/categories" className="hover:text-indigo-200">
          Categories
        </Link>

        <Link to="/" className="hover:text-red-300 mt-8">
          Logout
        </Link>

      </nav>

    </div>
  );
}

export default Sidebar;