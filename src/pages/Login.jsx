import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthService } from "../services/api";

const Login = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { role } = await AuthService.login(password);

      // Redirect based on role
      switch (role.toLowerCase()) {
        case "admin":
          navigate("/admin/dashboard");
          break;
        case "viewer":
          navigate("/viewer/dashboard");
          break;
        case "healing_hod":
          navigate("/healing-hod/dashboard");
          break;
        case "rhapsody_hod":
          navigate("/rhapsody-hod/dashboard");
          break;
        case "ministry_hod":
          navigate("/ministry-hod/dashboard");
          break;
        default:
          setError("Unknown role");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Invalid password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">CRM Access Login</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500"
            required
          />
          {error && <p className="text-red-600 text-center">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl text-white font-semibold transition ${
              loading ? "bg-blue-300 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Verifying..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
