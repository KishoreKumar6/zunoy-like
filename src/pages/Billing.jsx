import { useEffect, useState } from "react";
import axios from "axios";
import { useOutletContext } from "react-router-dom";

function cls(...xs) {
  return xs.filter(Boolean).join(" ");
}

export default function Account() {
  const [activeTab, setActiveTab] = useState("billing");
  const [billing, setBilling] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    line1: "",
    line2: "",
    city: "",
    state: "",
    country: "",
    postalCode: "",
  });
  const [invoices, setInvoices] = useState([]);
  const [totalInvoices, setTotalInvoices] = useState(0);
  const { isDark } = useOutletContext();
  const heading = isDark ? "text-gray-400" : "text-gray-900";

  useEffect(() => {
    const fetchBilling = async () => {
      try {
        const token = localStorage.getItem("zunoyToken");
        const res = await axios.get(
          "https://znginx.perisync.work/api/v1/acc/account/billing/details",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setBilling(res.data);
      } catch (err) {
        console.error("Error fetching billing details:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchInvoices = async () => {
      try {
        const token = localStorage.getItem("zunoyToken");
        const res = await axios.get(
          "https://znginx.perisync.work/api/v1/acc/invoice?page=1&size=25",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        console.log("Invoices API response:", res.data);

        setInvoices(res.data.invoices || []);
      } catch (err) {
        console.error("Error fetching invoices:", err);
        setInvoices([]);
      }
    };

    fetchBilling();
    fetchInvoices();
  }, []);

  const handleEdit = () => {
    setFormData({
      line1: billing?.address?.line1 || "",
      line2: billing?.address?.line2 || "",
      city: billing?.address?.city || "",
      state: billing?.address?.state || "",
      country: billing?.address?.country || "",
      postalCode: billing?.address?.postalCode || "",
    });
    setEditMode(true);
  };

  const handleChange = (e) => {
    console.log(e)
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("zunoyToken");
      await axios.put(
        "https://znginx.perisync.work/api/v1/acc/account/billing/address",
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setBilling((prev) => ({
        ...prev,
        address: { ...formData },
      }));
      setEditMode(false);
    } catch (err) {
      console.error("Error saving billing address:", err);
      alert("Error saving billing address");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl p-5">
        <p>Loading billing details…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      {/* Tabs */}
      <div className="flex gap-5 border-b text-sm border-gray-300">
        <p
          onClick={() => setActiveTab("billing")}
          className={cls(
            "cursor-pointer px-4 pb-3",
            activeTab === "billing"
              ? "text-blue-600 font-semibold border-b-2 border-blue-600"
              : "text-gray-600"
          )}
        >
          Billing
        </p>
        <p
          onClick={() => setActiveTab("invoice")}
          className={cls(
            "cursor-pointer px-4 pb-3",
            activeTab === "invoice"
              ? "text-blue-600 font-semibold border-b-2 border-blue-600"
              : "text-gray-600"
          )}
        >
          Invoice
        </p>
      </div>

      {/* Billing Tab */}
      {activeTab === "billing" && (
        <div className="mt-5">
          {/* Billing Address Card */}
          <div className="border mx-auto max-w-6xl border-gray-300 rounded-lg">
            <div className="flex justify-between items-center px-5 pt-5 pb-3 border-b border-gray-300">
              <p className="font-semibold text-lg">Billing Address</p>
              {!editMode ? (
                <button
                  onClick={handleEdit}
                  className="border px-3 py-1 rounded-md text-blue-600 border-blue-600 hover:bg-blue-50 cursor-pointer"
                >
                  Edit
                </button>
              ) : (
                <div className="space-x-2">
                  <button
                    onClick={handleSave}
                    className="border px-3 py-1 rounded-md text-white bg-blue-500 font-semibold border-blue-500 hover:bg-blue-600 cursor-pointer"
                  >
                    Update
                  </button>
                  <button
                    onClick={() => setEditMode(false)}
                    className="hover:bg-gray-100 cursor-pointer font-semibold px-3 py-1 rounded-lg text-blue-500 "
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {!billing?.address ? (
              <div className="p-5 text-center text-gray-500">
                No billing address found.
              </div>
            ) : (
              <div className="p-5 space-y-4">
                {[
                  { label: "Line 1", name: "line1" },
                  { label: "Line 2", name: "line2" },
                  { label: "City", name: "city" },
                  { label: "State/Province/Region", name: "state" },
                  { label: "Country", name: "country" },
                  { label: "Zip Code", name: "postalCode" },
                ].map((field) => (
                  <div key={field.name} className="border-b border-gray-300">
                    <p className="text-sm font-semibold">{field.label}</p>
                    {editMode ? (
                      <input
                        type="text"
                        name={field.name}
                        value={formData[field.name]}
                        onChange={handleChange}
                        className="w-full px-3 py-1 border rounded-md mt-1 border-gray-300 focus:ring-2 ring-blue-100 focus:ouline-none"
                      />
                    ) : (
                      <p className={cls(heading)}>
                        {billing.address[field.name]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Invoice PO */}
          <div className="px-4 py-3 border border-gray-300 mt-5 rounded-lg">
            <div className="flex justify-between">
              <p className="text-xl font-semibold">Invoice Purchase Order</p>
              <button className="border border-blue-500 px-4 text-blue-500 rounded-lg py-2">
                Save
              </button>
            </div>
            <p>
              By default, no purchase order line is shown on your account's
              billing invoices. If you want to show a purchase order line,
              please enter it here.
            </p>
            <div>
              <p className="border border-gray-300 px-3 py-2 mt-4 rounded-lg w-1/3">
                {billing?.poNumber}
              </p>
            </div>
          </div>

          {/* Tax ID */}
          <div className="px-4 py-3 border border-gray-300 mt-5 rounded-lg">
            <div className="flex justify-between">
              <p className="text-xl font-semibold">Tax ID / GST</p>
              <button className="border border-blue-500 px-4 text-blue-500 rounded-lg py-2">
                Save
              </button>
            </div>
            <p>
              If you would like your invoice to render a specific Tax ID / GST,
              enter it here.
            </p>
            <div>
              <p className="border border-gray-300 px-3 py-5 mt-4 rounded-lg w-1/3">
                {billing.taxID}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Tab */}
      {activeTab === "invoice" && (
        <div className="mt-5 border border-gray-300 rounded-lg">
          <div className="flex justify-between items-center px-5 py-3 border-b border-gray-300">
            <p className="font-semibold text-lg">Invoices</p>
            <input
              type="text"
              placeholder="eg: ZUN/INV/2001-02/001"
              className="border rounded-lg px-3 py-2 w-80 text-sm border-gray-300"
            />
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b border-gray-300">
              <tr>
                {["Inv No.", "Date", "Product", "Plan", "Amount", "Status"].map(
                  (col) => (
                    <th
                      key={col}
                      className="text-left px-5 py-3 font-medium text-gray-700"
                    >
                      {col}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {!invoices || invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-gray-500 py-10">
                    No Data
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer"
                  >
                    <td className="px-5 py-3">{inv?.invNo || "N/A"}</td>
                    <td className="px-5 py-3">
                      {inv?.generatedAt
                        ? new Date(inv.generatedAt).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>
                    <td className="px-5 py-3 font-semibold">
                      {inv?.product?.name || "N/A"}
                    </td>
                    <td className="px-5 py-3">{inv?.tier?.name || "N/A"}</td>
                    <td className="px-5 py-3">
                      {inv?.amount ? `₹${inv.amount}` : "N/A"}
                    </td>
                    <td
                      className={cls(
                        "px-5 capitalize",
                        inv?.status === "paid"
                          ? " text-green-600 "
                          : "text-red-600"
                      )}
                    >
                      {inv?.status || "N/A"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="flex justify-between items-center px-5 py-3 text-sm text-gray-600">
            <div>
              Rows per page:{" "}
              <select className="border rounded px-2 py-1 text-sm">
                <option>10</option>
                <option>25</option>
                <option>50</option>
              </select>
            </div>
            <div>
              1 - {invoices.length} of {totalInvoices}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
