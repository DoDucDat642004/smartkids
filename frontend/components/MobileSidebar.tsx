"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

export default function MobileSidebar({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => dialog.current?.close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Mở menu"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="p-2 -ml-2 rounded-lg text-slate-600"
      >
        <Menu size={20} />
      </button>
      <dialog
        ref={dialog}
        aria-label="Điều hướng"
        className="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/40"
        onClick={(event) => {
          if (event.target === event.currentTarget ||
              (event.target instanceof Element && event.target.closest("a"))) {
            dialog.current?.close();
          }
        }}
      >
        <button
          type="button"
          aria-label="Đóng menu"
          onClick={() => dialog.current?.close()}
          className="fixed right-2 top-3 z-[60] rounded-full bg-white p-2 text-slate-900"
        >
          <X size={20} />
        </button>
        {children}
      </dialog>
    </div>
  );
}
