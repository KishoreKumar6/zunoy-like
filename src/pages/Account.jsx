import React, { useEffect, useState } from "react";
import {
  User,
  Phone,
  Mail,
  Building,
  Globe,
  LogIn,
  Edit3,
  Trash2,
} from "lucide-react";
import axios from "axios";
import { useOutletContext } from "react-router-dom";

function cls(...xs) {
  return xs.filter(Boolean).join(" ");
}

export default function Account() {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timezones, setTimezones] = useState([]);
  const [timezone, setTimezone] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteRequested, setDeleteRequested] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});
  const { isDark } = useOutletContext();

  // Avatar modal states
  const [avatarUrl, setAvatarUrl] = useState();
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [avatarOptions, setAvatarOptions] = useState([]);

  // Theme classes
  const cardBg = isDark ? "bg-gray-800" : "bg-white";
  const cardBorder = isDark ? "border-gray-700" : "border-gray-200";
  const body = isDark ? "text-gray-300" : "text-gray-600";
  const heading = isDark ? "text-gray-100" : "text-gray-900";
  const sub = isDark ? "text-gray-400" : "text-gray-500";

  const API_URL = "https://znginx.perisync.work/api/v1/acc/account/read";
  const TIMEZONE_URL =
    "https://znginx.perisync.work/api/v1/acc/account/timezones";
  const UPDATE_TZ_URL =
    "https://znginx.perisync.work/api/v1/acc/account/timezone/update";
  const DELETE_URL = "https://znginx.perisync.work/api/v1/acc/account/delete";
  const REVOKE_URL = "https://znginx.perisync.work/api/v1/acc/account/revoke";
  const UPDATE_PROFILE_URL =
    "https://znginx.perisync.work/api/v1/acc/account/update";

  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const token = localStorage.getItem("zunoyToken");
        const res = await axios.get(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data =
          res.data?.data || res.data?.account || res.data?.user || res.data;

        const mapped = {
          firstName: data.first_name || data.firstName || "",
          lastName: data.last_name || data.lastName || "",
          phoneNo: data.phone_No || data.phoneNo || "",
          email: data.email || "",
          accountType: data.account_type || data.accountType || "",
          organization: data.organization?.name || "",
          website: data.website || "",
          createdAt: data.created_at || data.createdAt || "",
          lastLoginAt: data.last_login_at || data.lastLoginAt || "",
          timeZone: data.time_Zone || data.timeZone || "",
        };

        setAccount(mapped);
        setEditData(mapped);

        const tzValue =
          typeof mapped.timeZone === "object"
            ? mapped.timeZone.value || mapped.timeZone.label
            : mapped.timeZone;

        setTimezone(tzValue || "");
      } catch (err) {
        console.error("Error fetching account:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchTimezones = async () => {
      try {
        const token = localStorage.getItem("zunoyToken");
        const res = await axios.get(TIMEZONE_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (Array.isArray(res.data)) setTimezones(res.data);
        else if (res.data?.data) setTimezones(res.data.data);
      } catch (err) {
        console.error("Error fetching timezones:", err);
      }
    };

    fetchAccount();
    fetchTimezones();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("zunoyToken");

    const fetchCurrentAvatar = async () => {
      try {
        const res = await axios.get(
          "https://znginx.perisync.work/api/v1/acc/account/avatar",
          {
            headers: { Authorization: `Bearer ${token}` },
            responseType: "blob",
          }
        );

        const imageUrl = URL.createObjectURL(res.data);
        setAvatarUrl(imageUrl);
        setSelectedAvatar({ id: null, url: imageUrl });
      } catch (err) {
        console.error("Error fetching current avatar:", err);
      }
    };

    const fetchAvatarOptions = async () => {
      try {
        const res = await axios.get(
          "https://znginx.perisync.work/api/v1/acc/account/avatar",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setAvatarOptions(res.data);
      } catch (err) {
        console.error("Error fetching avatar list:", err);
      }
    };

    fetchCurrentAvatar();
    fetchAvatarOptions();
  }, []);

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      setMessage("");
      const token = localStorage.getItem("zunoyToken");
      const res = await axios.put(UPDATE_PROFILE_URL, editData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 200) {
        setMessage("Profile updated successfully!");
        setAccount(editData);
        setEditMode(false);
      } else {
        setMessage("Failed to update profile");
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      setMessage("Error updating profile");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTimezone = async () => {
    if (!timezone) return;

    const tzObj = timezones.find(
      (tz) =>
        tz.label === timezone ||
        tz.name === timezone ||
        tz.tzCode === timezone ||
        tz.value === timezone
    );
    if (!tzObj) {
      setMessage("Invalid timezone selection");
      return;
    }

    try {
      setSaving(true);
      setMessage("");
      const token = localStorage.getItem("zunoyToken");
      const res = await axios.put(UPDATE_TZ_URL, tzObj, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data?.msg === "success") {
        setMessage("Timezone updated successfully!");
        setAccount((prev) => ({ ...prev, timeZone: tzObj }));
      } else {
        setMessage("Failed to update timezone");
      }
    } catch (err) {
      console.error("Error updating timezone:", err);
      setMessage("Error updating timezone");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteOrRevoke = async () => {
    try {
      setDeleting(true);
      setDeleteMsg("");
      const token = localStorage.getItem("zunoyToken");

      if (!deleteRequested) {
        const res = await axios.delete(DELETE_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.msg === "success") {
          setDeleteRequested(true);
          setDeleteMsg("Account deletion requested successfully!");
        } else setDeleteMsg("Failed to request account deletion");
      } else {
        const res = await axios.delete(REVOKE_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.msg === "success") {
          setDeleteRequested(false);
          setDeleteMsg("Account deletion revoked successfully!");
        } else setDeleteMsg("Failed to revoke deletion");
      }
    } catch (err) {
      console.error("Error handling delete/revoke:", err);
      setDeleteMsg("Error handling delete/revoke");
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveAvatar = async () => {
    if (!selectedAvatar) return;
    setUploading(true);
    try {
      const token = localStorage.getItem("zunoyToken");
      const formData = new FormData();

      if (selectedAvatar.id) {
        formData.append("id", selectedAvatar.id);
      } else {
        const blob = await fetch(selectedAvatar.url).then((r) => r.blob());
        formData.append("avatar", blob, "avatar.png");
      }

      await axios.post(
        "https://znginx.perisync.work/api/v1/acc/account/uploadPic",
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      localStorage.setItem("avatarUrl", selectedAvatar.url);
      setAvatarUrl(selectedAvatar.url);
      alert("Avatar updated successfully!");
      setShowAvatarModal(false);
    } catch (err) {
      console.error("Error uploading avatar:", err);
      alert("Error uploading avatar");
    } finally {
      setUploading(false);
    }
  };

  const fallbackUrl =
    "https://img.freepik.com/premium-photo/3d-avatar-icon-businessman-suit-leader-success-management-concept-trendy-modern-vector-3d-style_839035-1809120.jpg";

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-gray-600">
        Loading account...
      </div>
    );
  }

  if (!account) {
    return (
      <div className="flex justify-center items-center h-64 text-red-600">
        Failed to load account information.
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Profile Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="relative rounded-lg max-w-md mx-auto w-20 h-20">
            {/* Avatar Image */}
            <img
              src={selectedAvatar?.url?.trim() || fallbackUrl}
              alt="avatar.png"
              className="w-full h-full border border-gray-300 rounded-full cursor-pointer object-cover"
              onClick={() => setShowAvatarModal(true)}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = fallbackUrl;
              }}
            />
            <div
              className="absolute inset-0 bg-black/70 bg-opacity-60 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300 cursor-pointer"
              onClick={() => setShowAvatarModal(true)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 7h2l2-3h10l2 3h2v13H3V7zm9 3a4 4 0 100 8 4 4 0 000-8z"
                />
              </svg>
            </div>
          </div>

          <div>
            <h2 className={cls("text-lg font-bold", heading)}>
              {account.firstName || "—"} {account.lastName || ""}
            </h2>
            <p className={cls("text-sm", sub)}>{account.email || "—"}</p>
          </div>
        </div>
        <div>
          <p
            className={cls(
              "font-semibold rounded-full px-3 py-1 text-sm w-50",
              isDark
                ? "bg-gray-700 text-blue-400 border border-blue-500"
                : "bg-white text-blue-600 border border-blue-200"
            )}
          >
            Joined on:{" "}
            {account.createdAt
              ? new Date(account.createdAt).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "N/A"}
          </p>
        </div>
      </div>
      {/* Avatar Modal */}
      {showAvatarModal && (
        <div className="fixed inset-0 bg-black/70 bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto overflow-hidden ">
            <p className="text-lg font-semibold mb-4">Choose your Avatar</p>
            <div className="flex flex-col items-center mb-4">
              <img
                src={selectedAvatar?.url || "/fallback-avatar.png"}
                alt="selected avatar"
                className="w-20 h-20 rounded-full mb-2"
              />
              <button
                onClick={() => setSelectedAvatar(null)}
                className="text-blue-500 text-sm underline"
              >
                Clear
              </button>
            </div>

            <div className="grid grid-cols-6 gap-3 mt-4 ">
              {avatarOptions.map((avatar) => (
                <img
                  key={avatar.id}
                  src={avatar.url}
                  alt={avatar.name}
                  // onClick={() => setSelectedAvatar(avatar.url)}
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`w-20 h-20 hover:border-blue-600 rounded-full cursor-pointer border-4  ${
                    selectedAvatar?.id === avatar.id
                      ? "border-blue-500"
                      : "border-transparent"
                  }`}
                />
              ))}
            </div>

            <div className="flex justify-end mt-6 space-x-3">
              <button
                onClick={() => setShowAvatarModal(false)}
                className="px-4 py-2 border rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAvatar}
                disabled={uploading}
                className="px-4 py-2 bg-blue-500 text-white rounded-md cursor-pointer hover:bg-blue-600 disabled:opacity-50"
              >
                {uploading ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Profile Info */}
      <div
        className={cls("mt-6 border rounded-lg ml-4", cardBg, cardBorder, body)}
      >
        <div
          className={cls(
            "flex justify-between items-center border-b px-4 py-3",
            cardBg,
            cardBorder
          )}
        >
          <h3 className={cls("font-semibold text-lg", heading)}>
            Profile Information
          </h3>
          {!editMode ? (
            <button
              onClick={() => setEditMode(true)}
              className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm cursor-pointer hover:bg-blue-700 flex items-center gap-1"
            >
              <Edit3 size={16} /> Edit
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm cursor-pointer hover:bg-blue-700"
              >
                {saving ? "Updating..." : "Update"}
              </button>
              <button
                onClick={() => {
                  setEditData(account);
                  setEditMode(false);
                }}
                className="bg-gray-500 text-white px-3 py-2 rounded-lg text-sm cursor-pointer hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div className={cls("divide-y px-3", cardBg)}>
          <InfoRow
            icon={<User />}
            label="First Name"
            value={account.firstName || "—"}
            editMode={editMode}
            field="firstName"
            editData={editData}
            setEditData={setEditData}
          />
          <InfoRow
            icon={<User />}
            label="Last Name"
            value={account.lastName || "—"}
            editMode={editMode}
            field="lastName"
            editData={editData}
            setEditData={setEditData}
          />
          <InfoRow
            icon={<Phone />}
            label="Contact Number"
            value={account.phoneNo || "-"}
            editMode={editMode}
            field="phoneNo"
            editData={editData}
            setEditData={setEditData}
          />
          <InfoRow
            icon={<Mail />}
            label="Email"
            value={account.email || "—"}
            editMode={editMode}
            field="email"
            editData={editData}
            setEditData={setEditData}
          />
          <InfoRow
            icon={<User />}
            label="Account Type"
            value={account.accountType || "—"}
            editMode={editMode}
            field="accountType"
            editData={editData}
            setEditData={setEditData}
          />
          <InfoRow
            icon={<Building />}
            label="Company Name"
            value={account.organization || "—"}
            editMode={editMode}
            field="organization"
            editData={editData}
            setEditData={setEditData}
          />
          <InfoRow
            icon={<Globe />}
            label="Website"
            value={account.website || "N/A"}
            editMode={editMode}
            field="website"
            editData={editData}
            setEditData={setEditData}
          />
          <InfoRow
            icon={<LogIn />}
            label="Last Login At"
            value={
              account.lastLoginAt
                ? new Date(account.lastLoginAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "N/A"
            }
            editMode={false}
          />
        </div>
      </div>
      {/* Preferred Timezone */}
      <div
        className={cls(
          "rounded-lg p-4 md:p-6 space-y-4 mt-5 ml-4 border",
          cardBg,
          cardBorder,
          body
        )}
      >
        <div className="flex justify-between border-b pb-2 border-gray-300">
          <h3 className={cls("font-semibold text-lg", heading)}>
            Preferred Timezone
          </h3>
          <button
            onClick={handleSaveTimezone}
            disabled={saving}
            className={cls(
              "px-4 py-2 rounded-lg cursor-pointer text-sm",
              saving
                ? "bg-gray-500 text-white"
                : isDark
                ? "bg-gray-700 border border-blue-500 text-blue-400 hover:bg-gray-600"
                : "bg-white border border-blue-500 text-blue-600 hover:bg-gray-100"
            )}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <p className={cls("text-sm", sub)}>
            Choose your local timezone. We'll automatically adjust displayed
            times from UTC.
          </p>
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            {" "}
            <p
              className={cls(
                "px-2 py-2 rounded-lg text-sm",
                cardBorder,
                cardBg,
                heading
              )}
            >
              {" "}
              {account.timeZone?.label}{" "}
            </p>{" "}
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className={cls(
                "rounded-lg px-3 py-2 w-full md:w-auto cursor-pointer border",
                cardBorder,
                isDark ? "bg-gray-700 text-gray-200" : "bg-white text-gray-700"
              )}
            >
              {" "}
              {timezones.length > 0 ? (
                timezones.map((tz, idx) => (
                  <option key={idx} value={tz.value || tz.tzCode || tz.label}>
                    {" "}
                    {tz.label || tz.name || tz.tzCode}{" "}
                  </option>
                ))
              ) : (
                <option>Loading timezones...</option>
              )}{" "}
            </select>{" "}
          </div>{" "}
        </div>{" "}
        {message && (
          <p className="text-sm mt-2 text-green-500 font-medium">{message}</p>
        )}{" "}
      </div>
      <div
        className={cls(
          "rounded-lg p-4 md:p-6 space-y-4 ml-4 mt-5 border",
          cardBg,
          cardBorder,
          body
        )}
      >
        {" "}
        <h3
          className={cls(
            "font-semibold text-lg border-b pb-2 border-gray-300",
            heading
          )}
        >
          {" "}
          Delete your Account{" "}
        </h3>{" "}
        <p className={cls("text-sm md:text-base", sub)}>
          {" "}
          Deleting your Zunoy account is permanent and will remove all your
          data. If you proceed, you can still cancel before it’s finalized.{" "}
        </p>{" "}
        <button
          onClick={handleDeleteOrRevoke}
          disabled={deleting}
          className={cls(
            "px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium cursor-pointer",
            deleteRequested
              ? "bg-yellow-500 hover:bg-yellow-400 text-white"
              : "bg-red-600 hover:bg-red-700 text-white"
          )}
        >
          {" "}
          <Trash2 size={16} />{" "}
          {deleting
            ? "Processing..."
            : deleteRequested
            ? "Cancel Deletion"
            : "Request Account Deletion"}{" "}
        </button>{" "}
        {deleteMsg && (
          <p className="text-sm mt-2 text-blue-400 font-medium">{deleteMsg}</p>
        )}{" "}
      </div>{" "}
    </div>
  );
}

// Reusable Row Component with edit support
function InfoRow({
  icon,
  label,
  value,
  editMode,
  field,
  editData,
  setEditData,
}) {
  const { isDark } = useOutletContext();
  const heading = isDark ? "text-gray-100" : "text-gray-900";
  const valueText = isDark ? "text-gray-300" : "text-gray-600";
  const cardBorder = isDark ? "border-gray-700" : "border-gray-200";
  const inputBg = isDark
    ? "bg-gray-700 text-gray-200"
    : "bg-white text-gray-800";
  return (
    <div
      className={cls(
        "flex items-center px-4 py-4 border-b text-sm gap-6 last:border-none",
        cardBorder
      )}
    >
      {" "}
      <div className="w-6 text-gray-500">{icon}</div>{" "}
      <div className="flex flex-col w-full">
        {" "}
        <div className={cls("min-w-[120px] font-medium", heading)}>
          {label}
        </div>{" "}
        {editMode && field ? (
          <input
            type="text"
            value={editData[field] || ""}
            onChange={(e) =>
              setEditData((prev) => ({ ...prev, [field]: e.target.value }))
            }
            className={cls(
              "mt-1 px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500",
              inputBg,
              cardBorder
            )}
          />
        ) : (
          <div className={cls("mt-1", valueText)}>{value || "—"}</div>
        )}{" "}
      </div>{" "}
    </div>
  );
}
