function Navbar() {

  const userName = localStorage.getItem("userName");

  return (
    <div className="bg-white shadow-md h-16 flex justify-between items-center px-8">

      <h2 className="text-2xl font-bold text-indigo-700">
        Home Inventory Manager
      </h2>

      <div className="text-gray-700 font-medium">
        Welcome, <span className="text-indigo-600">{userName}</span> 👋
      </div>

    </div>
  );
}

export default Navbar;