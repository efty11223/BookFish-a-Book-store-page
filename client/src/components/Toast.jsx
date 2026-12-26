import { useShop } from "../context/ShopContext.jsx";

export default function Toast() {
  const { toast } = useShop();

  if (!toast) return null;
  const message = typeof toast === "string" ? toast : toast.message;
  const isError = typeof toast === "object" && toast.type === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className={`fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full px-5 py-3 text-sm font-medium shadow-lg ${isError ? "bg-red-700 text-white" : "bg-[#1c1a17] text-[#f2ede4] dark:bg-[#f2ede4] dark:text-[#121110]"}`}
    >
      {message}
    </div>
  );
}
