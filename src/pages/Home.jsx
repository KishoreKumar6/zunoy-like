// src/pages/Home.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { verifyJWT } from "../utils/jwt";
import zenoyImage from "../assets/image1.png";
import phoneImage from "../assets/Phone.png";
import designImage from "../assets/design.png";
import { Link } from "react-router-dom";
import {
  Bell,
  Sun,
  UserCircle,
  Monitor,
  User,
  FileText,
  Shield,
  Info,
  Users,
  ArrowRight,
} from "lucide-react"; // icons (npm install lucide-react)

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const tabs = [
    {
      icon: <Monitor className="text-gray-400 cursor-pointer" size={18} />,
      label: " All apps",
      path: "/apps",
    },
    {
      icon: <User className="text-gray-400 cursor-pointer" size={18} />,
      label: " Account",
      path: "/account",
    },
    {
      icon: <FileText className="text-gray-400 cursor-pointer" size={18} />,
      label: " Billing",
      path: "/billing",
    },
    {
      icon: <Shield className="text-gray-400 cursor-pointer" size={18} />,
      label: " Security",
      path: "/security",
    },
    {
      icon: <Info className="text-gray-400 cursor-pointer" size={18} />,
      label: " Support",
      path: "/support",
    },
    {
      icon: <Users className="text-gray-400 cursor-pointer" size={18} />,
      label: "Collaborations",
      path: "/collaborations",
    },
  ];

  useEffect(() => {
    (async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
      const payload = await verifyJWT(token);
      if (!payload) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      setUser(payload);
      setChecking(false);
    })();
  }, [navigate]);

  if (checking) return <div className="p-8">Checking auth...</div>;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Top Navbar */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-gray-300 bg-white sticky z-50 top-0">
        <div className="flex items-center gap-2">
          <img src={zenoyImage} alt="Zunoy" className="" />

          <span className="font-semibold text-xl">| Accounts</span>
        </div>
        <div className="flex items-center gap-5 mr-5">
          <Sun className="text-gray-400 cursor-pointer" size={27} />
          <Bell className="text-gray-400 cursor-pointer" size={25} />
          <UserCircle className="text-gray-500 cursor-pointer" size={28} />
        </div>
      </header>

      {/* Subheader Navigation */}
      <nav className="flex flex-wrap gap-4 md:gap-3 px-5 py-3 border-b bg-white text-sm border-gray-300 font-semibold sticky z-50 top-14.5">
        {tabs.map(({ label, path, icon }) => (
          <Link
            key={label}
            to={path}
            className="flex items-center gap-0 text-gray-500 hover:bg-gray-100 px-4 py-2 rounded-lg transition-colors hover:text-black"
          >
            <span className="mr-5">{icon}</span>
            {label}
          </Link>
        ))}
      </nav>

      {/* Content */}
      <main className="flex-1 px-6 py-6 mr-20 mt-2 ml-20 ">
        {/* Cards Grid */}
       
      </main>

     

      {/* Footer (optional logout) */}
      <footer className="px-6 py-4 border-t text-sm text-gray-600 flex justify-between">
        <span>© 2025 Zunoy</span>
        <button
          onClick={() => {
            localStorage.removeItem("token");
            navigate("/login");
          }}
          className="text-red-600 font-medium hover:underline"
        >
          Logout
        </button>
      </footer>
    </div>
  );
}
