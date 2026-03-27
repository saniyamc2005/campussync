function App() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-400 to-purple-500">
      
      <div className="bg-white p-8 rounded-2xl shadow-xl w-80">
        <h2 className="text-2xl font-bold text-center text-gray-800">
          Login
        </h2>

        <input
          type="email"
          placeholder="Enter Email"
          className="w-full mt-5 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <input
          type="password"
          placeholder="Enter Password"
          className="w-full mt-3 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <button className="w-full mt-5 bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-700">
          Login
        </button>

        <p className="text-center text-sm mt-3 text-gray-500">
          Don't have an account? Sign up
        </p>
      </div>

    </div>
  );
}

export default App;