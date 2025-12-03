import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import phoneImage from "../assets/Phone.png";
import designImage from "../assets/design.png";
import { ArrowRight } from "lucide-react";
import axios from "axios";
import zunoyIcon from "../assets/Zunoyicon.png";

function cls(...xs) {
  return xs.filter(Boolean).join(" ");
}

const Apps = () => {
  const { isDark } = useOutletContext();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_URL = "https://znginx.perisync.work/api/v1/acc/products";

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = localStorage.getItem("zunoyToken");
        if (!token) throw new Error("No token found. Please login again.");

        const res = await axios.get(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        setProducts(res.data?.data || []);
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const cardBg = isDark ? "bg-gray-800 border-gray-700" : "bg-white";
  const cardBorder = isDark ? "border-gray-700" : "border-gray-200";
  const heading = isDark ? "text-gray-100" : "text-gray-900";
  const body = isDark ? "text-gray-300" : "text-gray-600";
  const sub = isDark ? "text-gray-400" : "text-gray-500";

  return (
    <>
      <div className="flex-1 px-4 sm:px-6 py-3 ml-15 mr-15">
        {loading ? (
          <p className={cls("text-center", body)}>Loading products...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {products.map((product, idx) => (
              <div
                key={product.id || idx}
                className={cls(
                  "border rounded-lg flex flex-col transition-colors",
                  cardBg,
                  cardBorder
                )}
              >
                <div className="p-4 flex-1 flex flex-col">
                  <h3
                    className={cls(
                      "font-bold text-lg flex items-center gap-2",
                      heading
                    )}
                  >
                    <span>
                      <img src={zunoyIcon} alt="icon" className="w-5 h-5" />
                    </span>
                    <span>{product.name}</span>
                    {product.isFree && (
                      <span
                        className={cls(
                          "text-xs px-2 py-0.5 rounded",
                          isDark
                            ? "bg-gray-700 text-gray-300"
                            : "bg-gray-100 text-gray-700"
                        )}
                      >
                        Free
                      </span>
                    )}
                  </h3>

                  <p className={cls("mt-2 flex-1 text-sm sm:text-base", body)}>
                    {product.description || "No description available"}
                  </p>

                  <ul className={cls("text-sm mt-2 space-y-1 mb-3", sub)}>
                    {product.features?.length ? (
                      product.features.map((f, i) => <li key={i}>✔ {f}</li>)
                    ) : (
                      <li>✔ Feature coming soon</li>
                    )}
                  </ul>

                  <a
                    href={product.url || "#"}
                    className={cls(
                      "mt-2 underline text-center flex justify-center text-sm",
                      isDark ? "text-blue-400" : "text-blue-600"
                    )}
                  >
                    Read more
                  </a>
                </div>

                <button
                  className={cls(
                    "mt-auto py-2 font-medium rounded-b-lg cursor-pointer",
                    "hover:opacity-90",
                    "bg-blue-600 text-white"
                  )}
                >
                  {product.tierInfo?.name ? "View Dashboard" : "Try Now"}
                </button>
              </div>
            ))}

            {/* Authenticator card */}
            <div
              className={cls(
                "border rounded-lg p-4 flex flex-col relative overflow-hidden",
                isDark
                  ? "bg-blue-900/50 border-gray-700"
                  : "bg-blue-100 border-gray-200"
              )}
            >
              <img
                src={phoneImage}
                className="w-20 -rotate-12 absolute left-6 top-4 opacity-80 pointer-events-none select-none"
                alt="Phone"
              />
              <div className="z-10 mt-16 flex-1 flex flex-col">
                <h3 className={cls("font-semibold", heading)}>
                  <span className="mr-1">🔒</span> Zunoy Authenticator
                </h3>
                <p className={cls("text-sm mt-4 flex-1", body)}>
                  A simple, reliable, and fast <br /> way to protect your
                  <br />
                  Zunoy apps.
                </p>
                <a
                  className={cls(
                    "font-bold text-lg flex items-center mt-auto cursor-pointer",
                    isDark ? "text-blue-400" : "text-blue-700"
                  )}
                >
                  <span>Try now</span>
                  <ArrowRight className="ml-1" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Help Section */}
      <div
        className={cls(
          "mt-10 flex flex-col lg:flex-row items-center lg:items-start px-4 sm:px-6 py-10 gap-6",
          isDark ? "bg-gray-800" : "bg-blue-50"
        )}
      >
        <div className="lg:w-1/2">
          <h1 className={cls("text-2xl sm:text-4xl font-bold", heading)}>
            Need Help Integrating Zunoy Apps into Your Projects?
          </h1>
          <p className={cls("mt-5 text-sm sm:text-base", body)}>
            Looking to integrate Zunoy’s SaaS products into your workflows or
            need assistance using them in your projects? Our team is here to
            help you get started, streamline your processes, and make the most
            of our tools.
          </p>
          <button
            className={cls(
              "rounded-lg mt-5 px-4 py-2 text-white",
              "bg-blue-700 hover:bg-blue-800"
            )}
          >
            Get Integration Support
          </button>
        </div>
        <div className="lg:w-1/2 flex justify-center">
          <img
            src={designImage}
            className="w-72 sm:w-96 lg:w-[28rem]"
            alt="Design"
          />
        </div>
      </div>
    </>
  );
};

export default Apps;
