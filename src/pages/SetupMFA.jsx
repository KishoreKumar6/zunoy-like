import { useState, useEffect } from "react";
import axios from "axios";
import { QRCodeCanvas } from "qrcode.react";
import zunoyAuthImg from "../assets/zunoyAuth.png";
import googlePlay from "../assets/googleplay.png";
import appStore from "../assets/appstore.png";
import zunoyIcon from "../assets/Zunoyicon.png";
import { useOutletContext } from "react-router-dom";

function cls(...xs) {
  return xs.filter(Boolean).join(" ");
}

export default function SetupMFA({ onBack }) {
  const [qrUrl, setQrUrl] = useState("");
  const [manualCode, setManualCode] = useState("");
  const [appName, setAppName] = useState("");
  const [otp1, setOtp1] = useState("");
  const [otp2, setOtp2] = useState("");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [mfaActive, setMfaActive] = useState(false);
  const [updatedAt, setUpdatedAt] = useState("");
  const [active, setActive] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const { isDark } = useOutletContext();

  const heading = isDark ? "text-gray-400" : "text-gray-900";
  const zunoyAuth = isDark ? "bg-gray-800" : "bg-blue-50";

  // helper to load MFA status or QR
  const loadStatus = async () => {
    try {
      const token = localStorage.getItem("zunoyToken");
      if (!token) return;

      const statusRes = await axios.get(
        "https://znginx.perisync.work/api/v1/acc/totp",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (statusRes.data?.active) {
        setUpdatedAt(statusRes.data?.updatedAt);
        setMfaActive(true);
        setActive(statusRes.data?.active);
        setAppName(statusRes.data?.name || "Zunoy");
        setQrUrl("");
        setManualCode("");
        return;
      }

      // If inactive, generate QR
      const res = await axios.get(
        "https://znginx.perisync.work/api/v1/acc/totp/generateUrl",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setManualCode(res.data?.secret || "");
      setQrUrl(res.data?.url || "");
      setMfaActive(false);
    } catch (err) {
      console.error(err);
      setMsg("❌ Failed to fetch MFA status/QR code.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleVerify = async () => {
    try {
      setMsg("");
      const token = localStorage.getItem("zunoyToken");

      const payload = {
        name: appName,
        secret: manualCode,
        totp1: otp1,
        totp2: otp2,
        url: qrUrl,
      };

      const res = await axios.post(
        "https://znginx.perisync.work/api/v1/acc/totp/verify",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data === "recoveryCode" || res.status === 200) {
        setMsg("✅ MFA Enabled!");
        setMfaActive(true);
      } else {
        setMsg("❌ Verification failed.");
      }
    } catch (err) {
      console.error(err);
      setMsg("❌ Error verifying OTP.");
    }
  };

  // toggle endpoint disables MFA if it's active
  const handleDisable = async () => {
    try {
      const token = localStorage.getItem("zunoyToken");
      await axios.get("https://znginx.perisync.work/api/v1/acc/totp/toggle", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMsg("MFA disabled.");
      setMfaActive(false);
      setShowConfirmModal(false);
      // immediately load new QR so user can set up again
      loadStatus();
    } catch (err) {
      console.error(err);
      setMsg("❌ Error disabling MFA.");
    }
  };

  if (loading) return <div className="p-6">Loading…</div>;

  return (
    <div className="space-y-4">
      {/* CONFIRMATION MODAL */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 shadow-lg">
            <h3 className="text-lg font-semibold mb-3">Disable MFA?</h3>
            <p className="text-sm mb-5 text-gray-700">
              Are you sure you want to disable MFA?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-lg border hover:bg-gray-100 cursor-pointer border-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDisable}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer "
              >
                Disable
              </button>
            </div>
          </div>
        </div>
      )}

      {mfaActive ? (
        <div className="rounded-lg py-3 px-4 space-y-4 border border-gray-300">
          <div className="border-b border-gray-300 flex justify-between py-3">
            <p className="text-lg font-semibold">
              Multi-Factor Authentication ( MFA )
            </p>
            <p className="text-sm border-green-500 border rounded-full text-center text-green-500 px-3 py-1 font-semibold mt-1">
              {active ? "ON" : "OFF"}
            </p>
          </div>

          <div>
            <p className="text-lg font-bold">
              TOTP Authenticator - Strengthen Your Account Security
            </p>
            <p className={cls("text-md", heading)}>
              Protect your accounts with an extra layer of security using
              TOTP-based two-factor authentication. Our authenticator app
              generates unique 6-digit codes that refresh every 30 seconds. Even
              if your password is stolen, your accounts remain safe and secure.
            </p>
          </div>
          <div className="flex gap-4">
            <img src={zunoyAuthImg} className="w-10 h-12" alt="Zunoy Auth" />
            <div>
              <h3 className="text-lg font-bold">{appName}</h3>
              <p className={cls("text-sm", heading)}>
                {updatedAt
                  ? new Date(updatedAt).toLocaleString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })
                  : "NA"}
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setShowConfirmModal(true)}
              disabled={loading}
              className="bg-white text-red-600 border border-red-600 rounded-md px-4 py-2 hover:bg-red-100 cursor-pointer"
            >
              Disable
            </button>
            <button
              onClick={loadStatus}
              className="bg-white text-blue-600 border border-blue-600 px-4 py-2 rounded-md hover:bg-blue-100 cursor-pointer"
            >
              Reconfigure
            </button>
          </div>
          {msg && <p className="text-sm text-red-500">{msg}</p>}
        </div>
      ) : (
        // Normal MFA setup flow
        <>
          <div className="rounded p-4 space-y-2">
            <button
              onClick={onBack}
              className="text-blue-600 hover:underline text-sm cursor-pointer"
            >
              ← Back
            </button>
            <h2 className="text-4xl font-bold">Setup OTP Authenticator</h2>
            <h3 className="font-medium">Step 1:</h3>
            <p className="text-sm">
              Download an authenticator app of your choice and open it. We
              accept Microsoft Auth, Google Auth, Zoho OneAuth, Zunoy Auth and
              many more...
            </p>
            <div
              className={cls(
                " mt-4 w-full p-5 rounded-lg flex justify-between",
                zunoyAuth
              )}
            >
              <div className="flex flex-col">
                <div className="flex gap-4">
                  <img src={zunoyIcon} className="w-8" alt="Zunoy" />
                  <p className="font-bold text-2xl">Zunoy Authenticator</p>
                </div>

                <div className="flex gap-4 mt-4 flex-wrap">
                  <p className="text-sm">* Biometric App Lock</p>
                  <p className="text-sm">* Import/Export Codes</p>
                  <p className="text-sm">* Cloud Syncing</p>
                  <p className="text-sm">* Offline Access Support</p>
                </div>
              </div>

              <div className="flex gap-3">
                <img
                  src={googlePlay}
                  className="h-15 w-30 bg-white rounded"
                  alt="Google Play"
                />
                <img
                  src={appStore}
                  className="h-15 w-25 py-3 px-4 bg-white rounded"
                  alt="App Store"
                />
              </div>
            </div>
          </div>

          <div className="p-4 space-y-2">
            <h3 className="font-medium">
              Step 2:
              <p className="text-gray-600 text-sm">
                Scan the below QR or enter the code manually on the
                authenticator app.
              </p>
              <label className="block text-sm font-medium mt-4">App Name</label>
              <input
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 mb-3 mt-1 w-2/5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </h3>

            {qrUrl && (
              <div className="flex gap-12 border border-gray-300 px-4 py-3 rounded-lg w-2/5">
                <QRCodeCanvas value={qrUrl} size={140} />
                <div>
                  <p className="text-sm">Manual Entry Code:</p>
                  <p className="text-lg font-semibold break-all">
                    {manualCode}
                  </p>
                  <p className="text-sm text-gray-700">spaces do not matter</p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2 ml-5">
            <h3 className="font-medium">
              Step 3:
              <p className="text-sm text-gray-700">
                Once you get the OTP code on your authenticator app, enter the
                back to back 2 TOTP codes here to verify.
              </p>
            </h3>
            <div className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="TOTP 1"
                value={otp1}
                onChange={(e) => setOtp1(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 w-2/7 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="TOTP 2"
                value={otp2}
                onChange={(e) => setOtp2(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 w-2/7 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {msg && <p className="text-sm text-red-500">{msg}</p>}
              <button
                onClick={handleVerify}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-fit"
              >
                Verify & Submit
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
