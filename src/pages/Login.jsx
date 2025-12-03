import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import zenoyImage from "../assets/image1.png";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const API_URL = "https://znginx.perisync.work/api/v1/acc/login";

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      email: form.email,
      password: form.password,
      killSession: false,
      deviceInfo: {
        platform: "web",
        os: "Windows 10",
        browser: "Edge 139",
        device: "browser",
        deviceName: "Windows 10",
        ipAddress: "106.51.222.27",
        productID: 1,
      },
    };

    try {
      const res = await axios.post(API_URL, payload, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/plain, */*",
        },
      });

      console.log("🔎 Raw response:", res.data);

      if (res.status === 200) {
        console.log(res.headers);
        localStorage.setItem("zunoyToken", res.headers.at);
        navigate("/apps");
      } else {
        throw new Error(
          res.data?.message || "Login failed: No token received from server"
        );
      }
    } catch (err) {
      console.error("❌ Axios error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col justify-between bg-white">
      <div className="flex h-screen flex-1 items-center justify-center">
        <div className="flex w-full h-screen shadow-lg rounded-lg overflow-hidden">
          {/* Left side (Login form) */}
          <div className="w-full lg:w-3/4 bg-white px-42 py-10 flex flex-col justify-center">
            <div className="mb-3 py-10 flex items-center gap-2">
              <img src={zenoyImage} alt="Zunoy" />
            </div>

            <h1 className="text-2xl font-bold mb-2">Log in</h1>
            <p className="mb-8 text-gray-600 text-sm">
              Don’t have an account?{" "}
              <Link
                to="/register"
                className="text-blue-600 hover:underline font-medium"
              >
                Register
              </Link>
            </p>

            {error && <p className="text-red-500 mb-4">{error}</p>}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div className="group bg-blue-50 py-1 px-4 rounded-lg w-[95%] border border-blue-100">
                <label className="block text-sm font-medium mb-1 text-blue-700">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-[95%] rounded-lg outline-none bg-blue-100"
                  required
                />
              </div>

              {/* Password */}
              <div className="group bg-blue-50 py-1 px-4 rounded-lg w-[95%] border border-blue-100">
                <label className="block text-sm font-medium mb-1 text-blue-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="w-full outline-0"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500"
                  >
                    {showPassword ? (
                      <img
                        width="24"
                        height="24"
                        src="https://img.icons8.com/material-sharp/24/hide.png"
                        alt="hide"
                        className="cursor-pointer"
                      />
                    ) : (
                      <img
                        width="24"
                        height="24"
                        src="https://img.icons8.com/material-sharp/24/visible.png"
                        alt="visible"
                        className="cursor-pointer"
                      />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-[95%] bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium cursor-pointer"
              >
                {loading ? "Logging in..." : "Log in"}
              </button>
            </form>

            <div className="mt-4">
              <Link
                to="/forgot-password"
                className="text-sm text-blue-600 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="text-center text-gray-500 mt-15">
              Version 6.4.11
            </div>
          </div>

          {/* Right side */}
          <div className="hidden w-3/5 bg-blue-800 text-white p-10 lg:flex flex-col justify-center">
            <h2 className="text-md text-yellow-300 mb-6">
              All in one SaaS Platform
            </h2>
            <h3 className="text-4xl font-bold mb-10">
              One Platform, Multiple Solution, Zero Hassle.
            </h3>
            <ul className="space-y-4 text-base">
              <li>
                One login, full access- Seamlessly manage your Forms, Monitors,
                APIs, Documentations, HBMs and authenticator tools from one
                unified dashboard.
              </li>
              <li>
                Personalised experience- Get suggestions, alerts, and dashboards
                based on your activity and usage pattern.
              </li>
              <li>
                Easy access to tools- Instantly reach your saved forms, API
                endpoints, uptime monitors, team ipsum and many more.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
