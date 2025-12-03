import { useState, useEffect } from "react";
import axios from "axios";
import googlePlay from "../assets/googleplay.png";
import appStore from "../assets/appstore.png";
import qrCode from "../assets/qrcode.png";
import phoneImage from "../assets/Phone.png";
import zunoyIcon from "../assets/zunoy-icon.png";
import { useOutletContext } from "react-router-dom";
import SetupMFA from "./SetupMFA";

function cls(...xs) {
  return xs.filter(Boolean).join(" ");
}

export default function Account() {
  const [activeTab, setActiveTab] = useState("MFA");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [killSession, setKillSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [sessions, setSessions] = useState([]);
  const { isDark } = useOutletContext();
  const [showSetupMFA, setShowSetupMFA] = useState(false);

  // THEME CLASSES
  const bg = isDark ? "bg-gray-900" : "bg-white";
  const cardBg = isDark ? "bg-gray-800" : "bg-white";
  const cardBorder = isDark ? "border-gray-700" : "border-gray-300";
  const text = isDark ? "text-gray-300" : "text-gray-700";
  const heading = isDark ? "text-gray-100" : "text-gray-900";
  const sub = isDark ? "text-gray-400" : "text-gray-500";
  const inputBg = isDark
    ? "bg-gray-900 border-gray-700 text-gray-200"
    : "bg-white border-gray-300 text-gray-800";
  const zunoyAuth = isDark ? "bg-gray-800" : "bg-blue-50";

  const RESET_URL =
    "https://znginx.perisync.work/api/v1/acc/account/resetPassword";
  const SESSION_URL =
    "https://znginx.perisync.work/api/v1/acc/account/session?page=1&size=25";

  // Fetch last password updated
  useEffect(() => {
    const fetchLastUpdated = async () => {
      try {
        const token = localStorage.getItem("zunoyToken");
        if (!token) return;

        const res = await axios.get(RESET_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = res.data?.data || res.data;
        if (data?.passwordResetAt) setLastUpdated(data.passwordResetAt);
      } catch (err) {
        console.error("Error fetching last updated:", err);
      }
    };

    fetchLastUpdated();
  }, []);

  // Fetch sessions
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const token = localStorage.getItem("zunoyToken");
        if (!token) return;

        const res = await axios.get(SESSION_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setSessions(res.data?.data || []);
      } catch (err) {
        console.error("Error fetching sessions:", err);
      }
    };

    if (activeTab === "MySessions") fetchSessions();
  }, [activeTab]);

  const handlePasswordUpdate = async () => {
    if (newPassword !== confirmPassword) {
      setMsg("❌ New Password and Confirm Password do not match.");
      return;
    }

    try {
      setLoading(true);
      setMsg("");
      const token = localStorage.getItem("zunoyToken");
      if (!token) throw new Error("No token found. Please login again.");

      const res = await axios.put(
        RESET_URL,
        { oldPassword, newPassword, killSession },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data?.msg === "password updated") {
        setMsg("✅ Password updated successfully!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setKillSession(false);
        setLastUpdated(new Date().toISOString());
      } else {
        setMsg("❌ Failed to update password.");
      }
    } catch (err) {
      console.error("Error updating password:", err);
      setMsg("❌ Error updating password.");
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "MFA", label: "MFA" },
    { id: "UpdatePassword", label: "Update Password" },
    { id: "MySessions", label: "My Sessions" },
  ];

  return (
    <div
      className={cls(
        "py-1 px-3 min-h-screen transition-colors ml-15 mr-15",
        bg
      )}
    >
      {/* Tabs */}
      <div className={`flex border-b mb-6 space-x-6 ${cardBorder}`}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-2 font-medium transition-colors ${
              activeTab === tab.id
                ? "text-blue-500 border-b-2 border-blue-500 text-sm cursor-pointer"
                : `${text} hover:text-blue-400 text-sm cursor-pointer`
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* MFA Tab */}
      {activeTab === "MFA" && (
        <div className="space-y-6">
          {activeTab === "MFA" && (
            <div className="space-y-6">
              {!showSetupMFA && (
                <div
                  className={cls("border rounded-lg p-6", cardBg, cardBorder)}
                >
                  <div
                    className={`flex justify-between items-start mb-4 border-b pb-3 ${cardBorder}`}
                  >
                    <h2 className={`text-lg font-semibold ${heading}`}>
                      Multi-Factor Authentication (MFA)
                    </h2>
                    <span
                      className={`text-sm rounded-full px-3 py-1 border ${sub} ${cardBorder}`}
                    >
                      Inactive
                    </span>
                  </div>
                  <h3 className={`font-bold mb-2 text-lg ${heading}`}>
                    TOTP Authenticator - Strengthen Your Account Security
                  </h3>
                  <p className={`mb-4 text-md ${text}`}>
                    Protect your accounts with an extra layer of security.
                  </p>
                  <button
                    onClick={() => setShowSetupMFA(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 cursor-pointer"
                  >
                    Setup MFA
                  </button>
                </div>
              )}

              {showSetupMFA && (
                <SetupMFA onBack={() => setShowSetupMFA(false)} />
              )}
            </div>
          )}

          <div
            className={`bg-blue-50 rounded-md p-6 flex flex-col md:flex-row items-center justify-between ${zunoyAuth} ${cardBorder}`}
          >
            <div className="space-y-3 max-w-sm ">
              <div className="flex items-center gap-2">
                <img src={zunoyIcon} alt="Zunoy" className="w-14 h-10" />
                <h3 className={`text-lg font-semibold ${heading}`}>
                  Zunoy Authenticator
                </h3>
              </div>
              <p className={`text-md ${sub}`}>
                A simple, reliable, and fast way to protect your online accounts
                with multi-factor authentication.
              </p>
              <a
                href="#"
                className="text-blue-600 font-medium hover:underline text-lg"
              >
                Learn more
              </a>
            </div>

            <div>
              <img
                src={phoneImage}
                alt="Phone"
                className="w-28 object-contain"
              />
            </div>

            <div className="flex flex-col items-center mt-6 md:mt-0 space-y-3">
              <img
                src={qrCode}
                alt="QR"
                className="w-24 h-24 rounded bg-white"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                Available on Play Store and App Store
              </p>
              <div className="flex space-x-2">
                <img src={googlePlay} alt="Google Play" className="h-10" />
                <img src={appStore} alt="App Store" className="h-10" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Update Password */}
      {activeTab === "UpdatePassword" && (
        <div
          className={cls("border rounded-lg p-6 space-y-4", cardBg, cardBorder)}
        >
          <h2 className={`font-semibold text-lg ${heading}`}>
            Update Password
          </h2>
          <p className={`text-sm ${sub}`}>
            Last updated on{" "}
            {lastUpdated
              ? new Date(lastUpdated).toLocaleString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "N/A"}
          </p>

          <input
            type="password"
            placeholder="Current Password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className={`border rounded-lg mx-auto flex md:w-1/3 px-3 py-2  ${inputBg}`}
          />
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={`border rounded-lg w-full md:w-1/3 px-3 py-2 mx-auto flex ${inputBg}`}
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`border rounded-lg w-full md:w-1/3 px-3 py-2 mx-auto flex ${inputBg}`}
          />

          <div className="flex items-center gap-2 w-full md:w-1/3 mx-auto">
            <input
              type="checkbox"
              checked={killSession}
              onChange={() => setKillSession(!killSession)}
            />
            <label className={`${text}`}>Logout from all devices</label>
          </div>

          {msg && <p className="text-sm text-red-500">{msg}</p>}

          <button
            onClick={handlePasswordUpdate}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 w-full md:w-1/7 mx-auto flex"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </div>
      )}

      {/* Sessions */}
      {activeTab === "MySessions" && (
        <div className={cls("border rounded-lg p-6", cardBg, cardBorder)}>
          <h2 className={`font-semibold text-lg mb-4 ${heading}`}>
            My Sessions
          </h2>

          <div className="overflow-x-auto">
            <table className={`min-w-full border rounded-lg ${cardBorder}`}>
              <thead>
                <tr
                  className={cls(
                    "text-left",
                    isDark ? "bg-gray-700" : "bg-gray-100"
                  )}
                >
                  <th
                    className={`px-4 py-2 border-b font-semibold ${cardBorder}`}
                  >
                    Device
                  </th>
                  <th
                    className={`px-4 py-2 border-b font-semibold ${cardBorder}`}
                  >
                    Location
                  </th>
                  <th
                    className={`px-4 py-2 border-b font-semibold ${cardBorder}`}
                  >
                    Last used
                  </th>
                </tr>
              </thead>
              <tbody>
                {sessions.length > 0 ? (
                  sessions.map((s, idx) => (
                    <tr
                      key={idx}
                      className={cls(
                        "transition-colors",
                        isDark ? "hover:bg-gray-700" : "hover:bg-gray-50"
                      )}
                    >
                      <td
                        className={`px-4 py-2 border-b ${cardBorder} ${text}`}
                      >
                        {s.deviceName}
                      </td>
                      <td
                        className={`px-4 py-2 border-b ${cardBorder} ${text}`}
                      >
                        {s.location}
                      </td>
                      <td
                        className={`px-4 py-2 border-b ${cardBorder} ${text}`}
                      >
                        {new Date(s.lastUsed).toLocaleString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className={`px-4 py-4 text-center ${sub}`}>
                      No sessions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className={`text-sm mt-3 ${sub}`}>
            Rows per page: 10 &nbsp; 1 - {sessions.length} of {sessions.length}
          </p>
        </div>
      )}
    </div>
  );
}
