import { useEffect, useState } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: "https://znginx.perisync.work",
  headers: { "Content-Type": "application/json" },
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("zunoyToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default function TicketChat({ ticketId }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Fetch comments
  useEffect(() => {
    const fetchComments = async () => {
      try {
        setLoading(true);
        const res = await api.get(
          `/api/v1/support/ticket/comments?ticketId=${ticketId}&page=1&size=25`
        );
        const data = res.data?.data || res.data || [];
        setComments(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching comments:", err);
        setComments([]);
      } finally {
        setLoading(false);
      }
    };
    fetchComments();
  }, [ticketId]);

  // Post comment
  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      const formData = new FormData();
      formData.append("ticketId", ticketId);
      formData.append("comment", message);

      await api.post("/api/v1/support/comment", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage("");

      // re-fetch comments
      const res = await api.get(
        `/api/v1/support/ticket/comments?ticketId=${ticketId}&page=1&size=25`
      );
      const data = res.data?.data || res.data || [];
      setComments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      alert("Error sending comment");
    }
  };

  return (
    <>
      <form
        onSubmit={handleSend}
        className="p-3 flex space-x-2 mb-5 rounded-lg border border-gray-300 relative"
      >
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 rounded px-3 py-2 mb-20 focus:outline-none"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 h-10 absolute right-2 top-24 cursor-pointer"
        >
          Post
        </button>
      </form>
      <div className="border rounded-lg bg-white border-gray-300 flex flex-col h-[500px]">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="font-semibold text-xl border-b border-gray-300 py-3">
            Chat History
          </div>
          {loading ? (
            <div className="text-gray-500 text-center">Loading...</div>
          ) : comments.length === 0 ? (
            <div className="text-gray-500 text-center">No comments yet</div>
          ) : (
            comments.map((c) => (
              <div
                key={c.id}
                className="flex items-start space-x-3 border-b border-gray-300 pb-3 last:border-none"
              >
                <img
                  src={c.profilePic || "/default-avatar.png"}
                  alt=""
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <div className="text-md font-semibold">
                    {c.name || c.firstName}{" "}
                    <span className="text-gray-500 text-xs">
                      {new Date(c.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-gray-900">
                    <span dangerouslySetInnerHTML={{ __html: c.comment }} />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
