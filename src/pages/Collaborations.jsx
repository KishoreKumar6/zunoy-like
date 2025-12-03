import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";

function cls(...xs) {
  return xs.filter(Boolean).join(" ");
}

const api = axios.create({
  baseURL: "https://znginx.perisync.work",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("zunoyToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default function Account() {
  const [activeTab, setActiveTab] = useState("collaborators");
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [email, setEmail] = useState("");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [sending, setSending] = useState(false);

  const { isDark } = useOutletContext();

  // Theme classes
  const cardBg = isDark ? "bg-gray-900" : "bg-white";
  const cardBorder = isDark ? "border-gray-700" : "border-gray-300";
  const text = isDark ? "text-gray-200" : "text-gray-700";
  const subText = isDark ? "text-gray-400" : "text-gray-500";
  const tableHeader = isDark ? "bg-gray-800" : "bg-gray-50";
  const tableRowHover = isDark ? "hover:bg-gray-800" : "hover:bg-gray-50";

  // Fetch invites
  const fetchInvites = async () => {
    try {
      setLoading(true);
      const res = await api.get(
        "/api/v1/acc/collaboration/invites?page=1&size=25"
      );
      setInvites(res.data.data || []);
    } catch (err) {
      console.error("Error fetching invites:", err);
      setInvites([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "invites") fetchInvites();
  }, [activeTab]);

  const totalPages = Math.ceil(invites.length / rowsPerPage);
  const start = (page - 1) * rowsPerPage;
  const paginatedInvites = invites.slice(start, start + rowsPerPage);

  // handle invite
  const handleInvite = async () => {
    if (!email) return alert("Please enter an email");
    try {
      setSending(true);
      await api.post("/api/v1/acc/collaboration/invite", {
        email,
        tags,
      });
      setShowModal(false);
      setEmail("");
      setTags([]);
      setTagInput("");
      fetchInvites();
    } catch (err) {
      console.error("Invite failed:", err);
      alert("Invite sent already");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-6 ml-15 mr-15">
      <h1 className={cls("text-2xl font-bold mb-4", text)}>Collaborations</h1>

      <div
        className={cls("rounded-md border shadow-sm", cardBg, cardBorder, text)}
      >
        {/* Tabs */}
        <div
          className={cls(
            "flex items-center justify-between border-b px-4",
            cardBorder
          )}
        >
          <div className="flex space-x-6">
            <button
              onClick={() => setActiveTab("collaborators")}
              className={`py-3 text-sm font-medium cursor-pointer ${
                activeTab === "collaborators"
                  ? "border-b-2 border-blue-500 text-blue-500"
                  : subText
              }`}
            >
              Collaborators
            </button>
            <button
              onClick={() => setActiveTab("invites")}
              className={`py-3 text-sm font-medium cursor-pointer ${
                activeTab === "invites"
                  ? "border-b-2 border-blue-500 text-blue-500"
                  : subText
              }`}
            >
              All Invites
            </button>
          </div>

          {/* Search + Button */}
          <div className="flex items-center space-x-3 py-2">
            <input
              type="text"
              placeholder="eg: jon.doe@example.com, Jon Doe"
              className={cls(
                "rounded-md px-3 py-2 text-sm w-80 focus:outline-none border focus:ring focus:ring-blue-400",
                isDark
                  ? "bg-gray-800 border-gray-600 text-gray-200 placeholder-gray-400"
                  : "bg-white border-gray-300 text-gray-700 placeholder-gray-400"
              )}
            />
            <button
              onClick={() => setShowModal(true)}
              className="border rounded-md px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              + New
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y">
            <thead className={cls(tableHeader, cardBorder)}>
              <tr>
                <th
                  className={cls(
                    "px-6 py-3 text-left text-xs font-medium uppercase",
                    subText
                  )}
                >
                  User
                </th>
                <th
                  className={cls(
                    "px-6 py-3 text-left text-xs font-medium uppercase",
                    subText
                  )}
                >
                  Tags
                </th>
                <th
                  className={cls(
                    "px-6 py-3 text-left text-xs font-medium uppercase",
                    subText
                  )}
                >
                  Invited At
                </th>
                <th
                  className={cls(
                    "px-6 py-3 text-left text-xs font-medium uppercase",
                    subText
                  )}
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody className={cls(cardBg, "divide-y divide-gray-300", cardBorder)}>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-24 text-center text-sm text-gray-500"
                  >
                    Loading...
                  </td>
                </tr>
              ) : paginatedInvites.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className={cls("px-6 py-24 text-center text-sm", subText)}
                  >
                    No Data
                  </td>
                </tr>
              ) : (
                paginatedInvites.map((invite) => (
                  <tr key={invite.id} className={tableRowHover}>
                    <td className="px-6 py-4 flex items-center space-x-3">
                      <img
                        src={
                          invite.profilePic ||
                          "https://img.freepik.com/premium-vector/profile-icon_933463-643.jpg"
                        }
                        alt="avatar"
                        className="w-10 h-10 rounded-full"
                      />
                      <div>
                        <div
                          className={cls(
                            "font-medium text-gray-900",
                            isDark ? "text-white" : "text-gray-700"
                          )}
                        >
                          {invite.firstName || invite.lastName
                            ? `${invite.firstName ?? ""} ${
                                invite.lastName ?? ""
                              }`.trim()
                            : invite.email}
                        </div>

                        <div className="text-sm text-gray-500">
                          {invite.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {invite.tags?.length > 0 ? (
                        <span className="px-3 py-1 text-xs border rounded-full text-blue-600 border-blue-300">
                          {invite.tags[0]}
                        </span>
                      ) : (
                        <span className="border py-1 px-2 rounded-full border-gray-300 text-gray-500 text-sm">
                          no tags
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {invite.createdAt
                        ? new Date(invite.createdAt).toLocaleString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "-"}
                      <span className="ml-2 px-2 py-0.5 text-xs border rounded-full text-gray-500">
                        sent
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cls(
                          "px-3 py-1 text-xs font-medium border rounded-full",
                          invite.status === "pending"
                            ? "text-orange-500 border-orange-300 bg-orange-50"
                            : "text-green-600 border-green-300 bg-green-50"
                        )}
                      >
                        {invite.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div
          className={cls(
            "flex justify-between items-center px-6 py-3 border-t text-sm",
            subText,
            cardBorder
          )}
        >
          <span>
            Rows per page:
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setPage(1);
              }}
              className={cls(
                "ml-2 rounded px-1 py-0.5 focus:outline-none focus:ring focus:ring-blue-400",
                isDark
                  ? "bg-gray-800 border-gray-600 text-gray-200"
                  : "bg-white border-gray-300 text-gray-700"
              )}
            >
              <option>10</option>
              <option>20</option>
              <option>50</option>
            </select>
          </span>
          <span>
            {invites.length === 0
              ? "0 - 0 of 0"
              : `${start + 1} - ${Math.min(
                  start + rowsPerPage,
                  invites.length
                )} of ${invites.length}`}
          </span>
          <div className="flex space-x-2">
            <button
              className={cls(
                "px-2 rounded",
                isDark ? "hover:bg-gray-700" : "hover:bg-gray-200"
              )}
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
            >
              &lt;
            </button>
            <button
              className={cls(
                "px-2 rounded",
                isDark ? "hover:bg-gray-700" : "hover:bg-gray-200"
              )}
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages || totalPages === 0}
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">
              Invite a new Collaborator
            </h2>
            <label className="block text-sm font-medium">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jon.doe@zunoy.com"
              className="w-full border border-gray-300 rounded-md px-3 py-2 mb-3 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <label className="block text-sm font-medium">Tags</label>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && tagInput.trim() !== "") {
                  setTags((t) => [...t, tagInput.trim()]);
                  setTagInput("");
                  e.preventDefault();
                }
              }}
              placeholder="Enter your tag and press 'Enter' to add"
              className="w-full border border-gray-300 rounded-md px-3 py-2 mb-3 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex flex-wrap gap-2 mb-3">
              {tags.map((t, i) => (
                <span
                  key={i}
                  className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded border hover:bg-gray-100 cursor-pointer border-gray-400"
                disabled={sending}
              >
                Cancel
              </button>
              <button
                onClick={handleInvite}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 cursor-pointer"
              >
                {sending ? "Inviting..." : "Invite"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
