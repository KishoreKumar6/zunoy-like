import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import zenoyImage from "../assets/image1.png";
import {
  Bell,
  Sun,
  Moon,
  Monitor,
  User,
  FileText,
  Shield,
  Info,
  Users,
  Menu,
  X,
  Mail,
  Trash2,
} from "lucide-react";
import { useState, useEffect } from "react";
import axios from "axios";

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [notificationCount, setNotificationCount] = useState(0);

  const [isDark, setIsDark] = useState(
    () => localStorage.getItem("theme") === "dark"
  );
  const [menuOpen, setMenuOpen] = useState(false);

  // Modal + notifications state
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotif, setLoadingNotif] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const avatarUrl = localStorage.getItem("avatarUrl");

  const fallbackUrl =
    "https://img.freepik.com/premium-photo/3d-avatar-icon-businessman-suit-leader-success-management-concept-trendy-modern-vector-3d-style_839035-1809120.jpg";

  useEffect(() => {
    localStorage.setItem("theme", isDark ? "dark" : "light");
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  }, [isDark]);

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoadingNotif(true);

      try {
        const token = localStorage.getItem("zunoyToken");

        const response = await axios.get(
          "https://znginx.perisync.work/api/v1/acc/notification?page=1&size=25&type=standard",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const enriched = (response.data.data || []).map((n) => ({
          ...n,
          dotVisible: true,
        }));

        setNotifications(enriched);
        setNotificationCount(response.data?.data?.length || 0);
      } catch (err) {
        console.error("Error fetching notifications", err);
      } finally {
        setLoadingNotif(false);
      }
    };

    fetchNotifications();
  }, [showNotifications]);

  const tabs = [
    { icon: <Monitor size={18} />, label: "All apps", path: "/apps" },
    { icon: <User size={18} />, label: "Account", path: "/account" },
    { icon: <FileText size={18} />, label: "Billing", path: "/billing" },
    { icon: <Shield size={18} />, label: "Security", path: "/security" },
    { icon: <Info size={18} />, label: "Support", path: "/support" },
    {
      icon: <Users size={18} />,
      label: "Collaborations",
      path: "/collaborations",
    },
  ];

  const shellBg = isDark ? "bg-gray-900" : "bg-gray-50";
  const panelBg = isDark ? "bg-gray-800" : "bg-white";
  const borderCol = isDark ? "border-gray-700" : "border-gray-300";
  const textPrimary = isDark ? "text-gray-100" : "text-gray-900";
  const textSecondary = isDark ? "text-gray-300" : "text-gray-600";
  const hover = isDark ? "hover:bg-gray-900" : "bg-white";

  const handleLogout = () => {
    localStorage.removeItem("zunoyToken");
    navigate("/");
  };

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem("zunoyToken");
      const payload = {
        id: id,
      };
      await axios.patch(
        `https://znginx.perisync.work/api/v1/acc/notification/mark/read`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, dotVisible: false } : n))
      );
    } catch (err) {
      console.error("Error marking notification as read", err);
    }
  };

  const deleteNotification = async (id) => {
    try {
      const token = localStorage.getItem("zunoyToken");
      await axios.delete(
        `https://znginx.perisync.work/api/v1/acc/notification?id=${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setNotificationCount((prev) => Math.max(prev - 1, 0));
    } catch (err) {
      console.error("Error deleting notification", err);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col ${shellBg} transition-colors`}>
      {/* Top Navbar */}
      <header
        className={`flex items-center justify-between px-4 sm:px-6 py-1 border-b ${panelBg} ${borderCol} sticky z-50 top-0 `}
      >
        <div className="flex items-center gap-2 ">
          <img src={zenoyImage} alt="Zunoy" className="h-8" />
          <span className={`font-semibold text-lg sm:text-xl ${textPrimary}`}>
            | Accounts
          </span>
        </div>
        <div className="flex items-center gap-4 sm:gap-0 mr-3 sm:mr-5">
          <button
            onClick={() => setIsDark((d) => !d)}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
            aria-label="Toggle theme"
            aria-pressed={isDark}
            title="Toggle theme"
            style={isDark ? { backgroundColor: "rgba(55,65,81,.5)" } : {}}
          >
            {isDark ? <Sun size={25} /> : <Moon size={25} />}
          </button>
          <div className="py-2 rounded-full flex text-center cursor-pointer relative">
            <div className="hover:bg-gray-100 px-2 py-2 rounded-full">
              <Bell
                onClick={() => setShowNotifications(true)}
                className={`hover:bg-gray-100
                ${
                  isDark
                    ? "text-gray-200 cursor-pointer "
                    : "text-gray-500 cursor-pointer hover:bg-gray-50 rounded-full"
                }
              `}
                size={25}
              />
            </div>
            <p className="absolute bottom-8 left-5 rounded-full bg-red-600 text-white px-1 py-1 text-xs font-bold flex items-center">
              {notificationCount}
            </p>
          </div>
          <div className="hover:bg-gray-100 rounded-full p-2 cursor-pointer">
            <div className="relative">
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-47 bg-white top-7 border border-red-500 hover:bg-red-50 rounded-md shadow-lg z-50">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-500 cursor-pointer"
                  >
                    Sign Out of all accounts
                  </button>
                </div>
              )}
              <img
                src={avatarUrl?.trim() || fallbackUrl}
                alt="avatar"
                className="w-8 h-8 rounded-full"
                onClick={() => setShowDropdown(!showDropdown)}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Subheader */}
      <nav
        className={`flex items-center justify-between px-3 sm:px-5 py-2 sm:py-2 border-b ${panelBg} ${borderCol} sticky z-40 top-12`}
      >
        {/* Desktop Tabs */}
        <div className="hidden sm:flex flex-wrap gap-2 sm:gap-4 text-sm font-semibold">
          {tabs.map(({ label, path, icon }) => {
            const active = location.pathname.startsWith(path);
            const base = isDark
              ? "text-gray-300 hover:bg-gray-700 hover:text-white"
              : "text-gray-600 hover:bg-gray-100 hover:text-black";
            const activeCls = active
              ? isDark
                ? "bg-gray-700 text-white"
                : "bg-gray-100 text-black"
              : "";
            return (
              <Link
                key={label}
                to={path}
                className={`flex items-center px-3 sm:px-4 py-2 rounded-lg transition-colors ${base} ${activeCls}`}
              >
                <span className="mr-2">{icon}</span>
                {label}
              </Link>
            );
          })}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="sm:hidden p-2 rounded-md focus:outline-none"
        >
          {menuOpen ? (
            <X
              size={22}
              className={isDark ? "text-gray-200" : "text-gray-600"}
            />
          ) : (
            <Menu
              size={22}
              className={isDark ? "text-gray-200" : "text-gray-600"}
            />
          )}
        </button>
      </nav>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div
          className={`sm:hidden flex flex-col px-3 py-2 border-b ${panelBg} ${borderCol} text-sm font-semibold `}
        >
          {tabs.map(({ label, path, icon }) => {
            const active = location.pathname.startsWith(path);
            const base = isDark
              ? "text-gray-300 hover:bg-gray-700 hover:text-white"
              : "text-gray-600 hover:bg-gray-100 hover:text-black";
            const activeCls = active
              ? isDark
                ? "bg-gray-700 text-white"
                : "bg-gray-100 text-black"
              : "";
            return (
              <Link
                key={label}
                to={path}
                className={`flex items-center px-3 py-2 rounded-md transition-colors ${base} ${activeCls}`}
                onClick={() => setMenuOpen(false)}
              >
                <span className="mr-2">{icon}</span>
                {label}
              </Link>
            );
          })}
        </div>
      )}

      {/* Dynamic Content */}
      <main className={`flex-1 py-6 ${isDark ? "bg-gray-900" : "bg-white"}`}>
        <Outlet context={{ isDark }} />
      </main>

      {/* Footer */}
      <footer
        className={`px-4 sm:px-6 py-3 border-t ${panelBg} ${borderCol} text-xs sm:text-sm ${textSecondary} flex justify-between`}
      >
        <span>© 2025 Zunoy</span>
        <button
          onClick={() => {
            localStorage.removeItem("zunoyToken");
            navigate("/");
          }}
          className="text-red-600 font-medium hover:underline cursor-pointer"
        >
          Logout
        </button>
      </footer>

      {/* Notification Modal */}
      {showNotifications && (
        <div
          className="fixed inset-0 bg-black/40 flex items-start justify-end z-50 pt-16 sm:pt-5"
          onClick={() => setShowNotifications(false)}
        >
          <div
            className={`w-full max-w-md mx-4 rounded-lg h-[95%] shadow-lg ${panelBg} ${textPrimary} border ${borderCol} overflow-hidden relative`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 border-b border-gray-300">
              <h2 className="font-semibold text-lg">Notifications</h2>
              <button
                onClick={() => setShowNotifications(false)}
                className="text-gray-500 hover:text-gray-700 cursor-pointer hover:bg-gray-50 rounded-full px-2"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="max-h-[calc(95vh-6rem)] overflow-y-auto pb-24">
              {loadingNotif ? (
                <div className="p-4 text-center text-gray-500">Loading...</div>
              ) : notifications.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  No notifications found
                </div>
              ) : (
                <>
                  {/* Recent */}
                  <div className="p-3 border-b text-sm font-medium border-gray-300">
                    Recent Notifications
                  </div>
                  {notifications
                    .filter((n) => n.recent)
                    .map((n) => (
                      <div
                        key={n.id}
                        className={`px-4 py-3 border-b hover:bg-gray-50 border-gray-300 ${hover}`}
                      >
                        <div className="flex items-center gap-3">
                          {n.dotVisible && (
                            <p className="bg-blue-600 rounded-full h-3 w-4"></p>
                          )}
                          <div className="font-medium text-blue-600 w-[75%]">
                            {n.title}
                          </div>
                          <div className="flex gap-4 text-gray-600 border border-gray-300 rounded-lg px-2 py-2">
                            <button onClick={() => markAsRead(n.id)}>
                              <Mail size={18} className="cursor-pointer" />
                            </button>
                            <button onClick={() => deleteNotification(n.id)}>
                              <Trash2 size={18} className="cursor-pointer" />
                            </button>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 ml-5 w-[75%]">
                          {n.description}
                        </div>
                        <div className="text-xs text-gray-400 mt-1 flex justify-end">
                          {new Date(n.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))}

                  {/* Older */}
                  <div className="p-3 border-b text-sm font-medium border-gray-300">
                    Older Notifications
                  </div>
                  {notifications
                    .filter((n) => !n.recent)
                    .map((n) => (
                      <div
                        key={n.id}
                        className={`px-4 py-3 border-b hover:bg-gray-50 border-gray-300 ${hover}`}
                      >
                        <div className="flex items-center gap-3">
                          {n.dotVisible && (
                            <p className="bg-blue-600 rounded-full h-3 w-4"></p>
                          )}
                          <div className="font-medium text-blue-600 w-[75%]">
                            {n.title}
                          </div>
                          <div className="flex gap-4 text-gray-600 border border-gray-300 rounded-lg px-2 py-2">
                            <button onClick={() => markAsRead(n.id)}>
                              <Mail size={18} className="cursor-pointer" />
                            </button>
                            <button onClick={() => deleteNotification(n.id)}>
                              <Trash2 size={18} className="cursor-pointer" />
                            </button>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 ml-5 w-[75%]">
                          {n.description}
                        </div>
                        <div className="text-xs text-gray-400 mt-1 flex justify-end">
                          {new Date(n.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                </>
              )}
            </div>

            {/* Fixed View All Button */}
            <div className="absolute bottom-0 left-0 w-full flex justify-center bg-white border-t border-gray-300 py-3">
              <button
                onClick={() => {
                  setShowNotifications(false);
                  navigate("/notifications");
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition cursor-pointer"
              >
                View All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// import React, { useState } from "react";
// import horizontalLine from "../assets/horizontalline.png";
// import axios from "axios";

// const Login = () => {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [passwordBox, setPasswordBox] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");

//     try {
//       setLoading(true);

//       if (!passwordBox) {
//         const API_URL =
//           "https://zz.perisync.work/account/login/checkEmail?type=web";

//         const payload = { EmailAddr: email };

//         const res = await axios.post(API_URL, payload, {
//           headers: { "Content-Type": "application/json" },
//         });

//         if (res.status === 200) {
//           setPasswordBox(true);
//         } else {
//           throw new Error(res.data?.message || "Email check failed");
//         }
//       } else {
//         const API_URL =
//           "https://zz.perisync.work/account/login/verifyPswd";

//         const payload = {
//           EmailAddr: email,
//           Pswd: password,
//         };

//         const res = await axios.post(API_URL, payload, {
//           headers: { "Content-Type": "application/json" },
//         });

//         if (res.status === 200) {

//           console.log("Login success", res.data);
//           alert("Login successful!");
//         } else {
//           throw new Error(res.data?.message || "Password verification failed");
//         }
//       }
//     } catch (err) {
//       console.error("Axios error:", err);
//       setError(err.message || "Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div>
//       <div className="flex max-w-5xl mt-[10%] mx-auto text-center">
//         <div className="flex flex-col w-full max-w-sm mx-auto">
//           <p className="flex justify-center">
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               x="0px"
//               y="0px"
//               width="40"
//               height="40"
//               viewBox="0 0 48 48"
//             >
//               <path fill="#E8EAF6" d="M42 39L6 39 6 23 24 6 42 23z"></path>
//               <path
//                 fill="#C5CAE9"
//                 d="M39 21L34 16 34 9 39 9zM6 39H42V44H6z"
//               ></path>
//               <path
//                 fill="#B71C1C"
//                 d="M24 4.3L4 22.9 6 25.1 24 8.4 42 25.1 44 22.9z"
//               ></path>
//               <path fill="#D84315" d="M18 28H30V44H18z"></path>
//               <path fill="#01579B" d="M21 17H27V23H21z"></path>
//               <path
//                 fill="#FF8A65"
//                 d="M27.5,35.5c-0.3,0-0.5,0.2-0.5,0.5v2c0,0.3,0.2,0.5,0.5,0.5S28,38.3,28,38v-2C28,35.7,27.8,35.5,27.5,35.5z"
//               ></path>
//             </svg>
//           </p>
//           <h1 className="text-4xl font-bold">Welcome home</h1>
//           <p className="text-sm text-gray-900">Please enter your details</p>

//           <input
//             type="email"
//             name="email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             className="border rounded-full mt-5 px-3 py-2 border-gray-300 focus:outline-none focus:ring-2 ring-blue-500"
//             placeholder="Email"
//             disabled={passwordBox}
//           />

//           {passwordBox && (
//             <input
//               type="password"
//               name="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               className="border rounded-full mt-5 px-3 py-2 border-gray-300 focus:outline-none focus:ring-2 ring-blue-500"
//               placeholder="Password"
//             />
//           )}

//           {error && (
//             <p className="text-red-500 text-xs mt-2">{error}</p>
//           )}

//           <div className="mt-3 flex justify-between">
//             <div>
//               <input type="checkbox" className="cursor-pointer" />
//               <label className="ml-2 text-xs">Remember for 30 days</label>
//             </div>
//             <div className="flex items-center">
//               <p className="text-xs text-blue-700 cursor-pointer hover:text-blue-800">
//                 forget password?
//               </p>
//             </div>
//           </div>

//           <button
//             className="border rounded-full bg-blue-500 border-blue-500 text-white font-semibold mt-5 py-2 cursor-pointer hover:bg-blue-600 disabled:opacity-50"
//             onClick={handleSubmit}
//             disabled={loading}
//           >
//             {loading
//               ? "Loading..."
//               : passwordBox
//               ? "Verify Password"
//               : "Next"}
//           </button>

//           <div className="flex items-center justify-center mt-5">
//             <img src={horizontalLine} className="w-30" alt="" />
//             <p className="mx-2 text-sm">or</p>
//             <img src={horizontalLine} className="w-30" alt="" />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Login;
