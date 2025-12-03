import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Trash2, ArrowLeft } from "lucide-react";
import axios from "axios";
import { useOutletContext } from "react-router-dom";

function cls(...xs) {
  return xs.filter(Boolean).join(" ");
}

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const { isDark } = useOutletContext();
  const [loading, setLoading] = useState(false);

  const heading = isDark ? "bg-gray-800" : "bg-gray-50";

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("zunoyToken");
        const res = await axios.get(
          "https://znginx.perisync.work/api/v1/acc/notification?page=1&size=25&type=standard",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // Add dotVisible flag to each notification
        const enriched = (res.data.data || []).map((n) => ({
          ...n,
          dotVisible: true,
        }));

        setNotifications(enriched);
      } catch (err) {
        console.error("Error fetching notifications", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem("zunoyToken");
      await axios.patch(
        `https://znginx.perisync.work/api/v1/acc/notification/mark/read`,
        { id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Hide dot without removing from recent/older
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
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      console.error("Error deleting notification", err);
    }
  };

  const renderNotification = (n) => (
    <div
      key={n.id}
      className="px-4 py-3 border-b last:border-0 hover:bg-gray-50 border-gray-300"
    >
      <div className="flex items-center gap-3">
        {n.dotVisible && <p className="bg-blue-600 rounded-full h-3 w-4"></p>}
        <div className="font-medium text-blue-600 w-full">{n.title}</div>
        <div className="flex gap-3 text-gray-600 border border-gray-300 rounded-lg px-2 py-1">
          <button onClick={() => markAsRead(n.id)}>
            <Mail size={18} className="cursor-pointer" />
          </button>
          <button onClick={() => deleteNotification(n.id)}>
            <Trash2 size={18} className="cursor-pointer" />
          </button>
        </div>
      </div>
      <div className="text-sm text-gray-600 ml-5 w-[75%]">{n.description}</div>
      <div className="text-xs text-gray-400 mt-1 flex justify-end">
        {new Date(n.createdAt).toLocaleString()}
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-blue-600 mb-4"
      >
        <ArrowLeft size={18} className="mr-2" />
        Back
      </button>

      <h1 className="text-2xl font-bold mb-4">Notifications</h1>

      {loading ? (
        <div className="text-gray-500">Loading...</div>
      ) : notifications.length === 0 ? (
        <div className="text-gray-500">No notifications found</div>
      ) : (
        <>
          {/* Recent Section */}
          <div className="border border-gray-300 rounded-lg mb-6">
            <div className={cls("p-3 border-b rounded-lg border-gray-300 font-semibold ", heading)}>
              Recent Notifications
            </div>
            {notifications.filter((n) => n.recent).map(renderNotification)}
          </div>

          {/* Older Section */}
          <div className="border rounded-lg border-gray-300">
            <div className={cls("p-3 rounded-lg border-b border-gray-300 font-semibold", heading)}>
              Older Notifications
            </div>
            {notifications.filter((n) => !n.recent).map(renderNotification)}
          </div>
        </>
      )}
    </div>
  );
}
