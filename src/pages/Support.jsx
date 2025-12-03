import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import zunoyIcon from "../assets/zunoy-icon.png";
import TicketChat from "./TicketChat";

function cls(...xs) {
  return xs.filter(Boolean).join(" ");
}

// Axios instance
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
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showNewTicket, setShowNewTicket] = useState(false);

  return selectedTicket ? (
    <TicketDetail
      ticketId={selectedTicket}
      onBack={() => setSelectedTicket(null)}
    />
  ) : showNewTicket ? (
    <NewTicket
      onBack={() => setShowNewTicket(false)}
      onCreated={() => setShowNewTicket(false)}
    />
  ) : (
    <TicketList
      onSelect={(id) => setSelectedTicket(id)}
      onNew={() => setShowNewTicket(true)}
    />
  );
}

// ---------------------- Ticket List ----------------------
function TicketList({ onSelect, onNew }) {
  const [activeTab, setActiveTab] = useState("All");
  const { isDark } = useOutletContext();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const cardBg = isDark ? "bg-gray-800" : "bg-white";
  const text = isDark ? "text-gray-300" : "text-gray-700";
  const hover = isDark ? "hover:bg-gray-800" : "hover:bg-gray-50";
  const tabs = ["All", "Open", "In-Progress", "Closed"];

  const statusMap = {
    All: "",
    Open: "open",
    "In-Progress": "in-progress",
    Closed: "closed",
  };

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        let url = `/api/v1/support/tickets?page=1&size=25`;
        if (statusMap[activeTab]) {
          url += `&status=${statusMap[activeTab]}`;
        }
        const res = await api.get(url);

        let data = res.data?.data || res.data || [];
        if (!Array.isArray(data)) {
          data = [];
        }
        setTickets(data);
      } catch (err) {
        console.error("Error fetching tickets:", err);
        setTickets([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, [activeTab]);

  const totalPages = Math.ceil((tickets?.length || 0) / rowsPerPage);
  const start = (page - 1) * rowsPerPage;
  const paginatedTickets = Array.isArray(tickets)
    ? tickets.slice(start, start + rowsPerPage)
    : [];

  return (
    <div className="py-1 px-3 md:mx-12">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Support Tickets</h1>
        <button
          onClick={onNew}
          className="border border-blue-600 text-blue-600 px-4 py-1 rounded-lg hover:bg-blue-50 cursor-pointer"
        >
          + New
        </button>
      </div>

      {/* Tabs */}
      <div
        className={`flex border-b border-gray-200 mb-4 space-x-6 overflow-x-auto ${text}`}
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setPage(1);
            }}
            className={`pb-2 font-medium whitespace-nowrap cursor-pointer ${
              activeTab === tab
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="border rounded-lg border-gray-300 overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className={`text-left ${cardBg}`}>
              <th className="px-4 py-2 border-b font-medium border-gray-300">
                No.
              </th>
              <th className="px-4 py-2 border-b font-medium border-gray-300">
                Product
              </th>
              <th className="px-4 py-2 border-b font-medium border-gray-300">
                Created At
              </th>
              <th className="px-4 py-2 border-b font-medium border-gray-300">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan="4"
                  className="text-center text-gray-500 py-10 border-b border-gray-300"
                >
                  Loading...
                </td>
              </tr>
            ) : paginatedTickets.length === 0 ? (
              <tr>
                <td
                  colSpan="4"
                  className="text-center text-gray-500 py-10 border-b border-gray-300"
                >
                  No Data
                </td>
              </tr>
            ) : (
              paginatedTickets.map((ticket, idx) => (
                <tr
                  key={ticket.id || idx}
                  className={`cursor-pointer border-b border-gray-300 ${hover}`}
                  onClick={() => onSelect(ticket.id)}
                >
                  <td className="px-4 py-2 border-gray-300">
                    <div className="font-medium">{ticket.ticketNum}</div>
                    <div className="text-sm text-gray-500">
                      {ticket.priority}
                    </div>
                  </td>
                  <td className="px-4 py-4 border-gray-300 flex items-center space-x-2">
                    <img src={zunoyIcon} alt="icon" className="w-5 h-5" />
                    <span>{ticket.product?.name || "N/A"}</span>
                  </td>
                  <td className="px-4 py-2 border-gray-300">
                    {ticket.createdAt
                      ? new Date(ticket.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "N/A"}
                  </td>
                  <td className="px-4 py-2 border-gray-300">
                    <span
                      className={cls(
                        "px-3 py-1 rounded-full text-sm font-medium",
                        ticket.status === "open"
                          ? "text-red-500 border border-red-500"
                          : ticket.status === "In-Progress"
                          ? "text-yellow-600 border border-yellow-600"
                          : "text-green-600 border border-green-600"
                      )}
                    >
                      {ticket.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center px-4 py-2 text-sm text-gray-500">
          <div className="mb-2 md:mb-0">
            Rows per page:{" "}
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setPage(1);
              }}
              className="border rounded px-1 py-0.5"
            >
              <option>10</option>
              <option>25</option>
              <option>50</option>
            </select>
          </div>
          <div>
            {tickets.length === 0
              ? "0 - 0 of 0"
              : `${start + 1} - ${Math.min(
                  start + rowsPerPage,
                  tickets.length
                )} of ${tickets.length}`}
            <button
              className="ml-3 px-2 py-1 text-gray-400 disabled:opacity-50"
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
            >
              ‹
            </button>
            <button
              className="px-2 py-1 text-gray-400 disabled:opacity-50"
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages || totalPages === 0}
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------------New Ticket----------------------
function NewTicket({ onBack, onCreated }) {
  const [serviceID, setServiceID] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("Low");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("serviceID", serviceID);
      formData.append("reachOut", false);
      formData.append("description", message);
      formData.append("category", category);
      formData.append("priority", priority.toLowerCase());

      const res = await api.post("/api/v1/support/newTicket", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.msg === "success") {
        setSuccessMsg("Ticket created successfully");
        onCreated();
      } else {
        alert("Unexpected response");
      }
    } catch (err) {
      console.error(err);
      alert("Error creating ticket");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-16">
      <button
        onClick={onBack}
        className="text-blue-600 flex items-center mb-4 cursor-pointer hover:text-blue-400"
      >
        ← Back
      </button>

      <form
        onSubmit={handleSubmit}
        className="border border-gray-300 rounded-lg p-6 space-y-4 bg-white "
      >
        <h2 className="text-xl font-bold mb-4">Create a new Ticket</h2>
        <hr className="text-gray-300"></hr>
        <div>
          <label className="block mb-4 font-medium text-gray-800">
            Product/Service
          </label>
          <select
            value={serviceID}
            onChange={(e) => setServiceID(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 w-full cursor-pointer focus:outline-none focus:ring-2 ring-blue-500"
          >
            <option value="">Select a product</option>
            <option value="1">Account</option>
            <option value="2">Uptime</option>
            <option value="3">MockAPI</option>
            <option value="4">FormAPI</option>
          </select>
        </div>

        <div className="flex space-x-4">
          <div className="flex-1">
            <label className="block mb-1 font-medium ">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border border-gray-300 bg-gray-50 rounded px-3 py-2 w-full cursor-pointer focus:outline-none focus:ring-2 ring-blue-500"
            >
              <option value="">Select a category</option>
              <option value="Login / Password Issues">
                Login / Password Issues
              </option>
              <option value="Workspace Limit Reached">
                Workspace Limit Reached
              </option>
              <option value="Email Verification Failed">
                Email Verification Failed
              </option>
              <option value="Profile Update Errors">
                Profile Update Errors
              </option>
              <option value="Role / Permission Problems">
                Role / Permission Problems
              </option>
              <option value="Multi-user Access Setup">
                Multi-user Access Setup
              </option>
              <option value="Workspace Deletion Request">
                Workspace Deletion Request
              </option>
            </select>
          </div>

          <div className="flex-1">
            <label className="block mb-1 font-medium">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="border rounded px-3 py-2 w-full cursor-pointer focus:outline-none focus:ring-2 ring-blue-500 border-gray-300"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block mb-1 font-medium">Message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows="5"
            className="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 ring-blue-500 border-gray-300"
            placeholder="Type here..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 cursor-pointer"
        >
          {loading ? "Creating..." : "Create"}
        </button>

        {successMsg && <p className="text-green-600">{successMsg}</p>}
      </form>
    </div>
  );
}

// ---------------------- Ticket Detail ----------------------
function TicketDetail({ ticketId, onBack }) {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/api/v1/support/ticket?id=${ticketId}`);
        setTicket(res.data.data || res.data);
      } catch (err) {
        console.error("Error fetching ticket detail:", err);
        setTicket(null);
      } finally {
        setLoading(false);
      }
    };
    fetchTicket();
  }, [ticketId]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!ticket) return <div className="p-6">Ticket not found</div>;

  return (
    <div className="p-6 mr-15 ml-15 ">
      {/* Back button */}
      <button
        onClick={onBack}
        className="text-blue-600 flex items-center mb-4 cursor-pointer hover:text-blue-400"
      >
        ← Back
      </button>

      {/* Tabs */}

      <div className="border-b border-gray-200 mb-4">
        <nav className="flex space-x-6">
          <button
            className={`pb-2 font-medium cursor-pointer ${
              activeTab === "Overview"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("Overview")}
          >
            Overview
          </button>
          <button
            className={`pb-2 font-medium cursor-pointer ${
              activeTab === "Chat"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("Chat")}
          >
            Chat
          </button>
        </nav>
      </div>

      {/* Ticket Details */}
      {activeTab === "Overview" ? (
        <div>
          <h2 className="text-xl font-bold mb-4">Ticket details</h2>
          <div className="border rounded-lg bg-white border-gray-300">
            <div className="divide-y divide-gray-300">
              <DetailRow label="Ticket No" value={ticket.ticketNum} />
              <DetailRow label="Category" value={ticket.category} />
              <DetailRow
                label="Product/Service"
                value={
                  <span className="flex items-center space-x-2">
                    <img src={zunoyIcon} alt="icon" className="w-5 h-5" />
                    <span>{ticket.product?.name}</span>
                  </span>
                }
              />
              <DetailRow
                label="Description"
                value={
                  <span
                    dangerouslySetInnerHTML={{ __html: ticket.description }}
                  />
                }
              />
              <DetailRow
                label="Priority"
                value={
                  <span className="px-3 py-1 border border-orange-400 text-orange-500 rounded-full text-sm">
                    {ticket.priority}
                  </span>
                }
              />
              <DetailRow
                label="Raised At"
                value={
                  ticket.createdAt
                    ? new Date(ticket.createdAt).toLocaleString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "N/A"
                }
              />
            </div>
          </div>
        </div>
      ) : (
        <TicketChat ticketId={ticketId} />
      )}
    </div>
  );
}

// Reusable row for details
function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between px-4 py-3">
      <span className="font-medium text-gray-700">{label}</span>
      <span className="text-gray-900 mr-80">{value}</span>
    </div>
  );
}
