import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearToast } from "../features/uiSlice.js";

export default function Toast() {
  const dispatch = useDispatch();
  const toast = useSelector((state) => state.ui.toast);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => dispatch(clearToast()), 2000);
    return () => window.clearTimeout(timer);
  }, [dispatch, toast]);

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
