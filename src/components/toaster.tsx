"use client";

import { useEffect, useState } from "react";
import { TOAST_EVENT } from "@/lib/toast";

export function Toaster() {
  const [item, setItem] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = (e: Event) => {
      clearTimeout(timer);
      setItem({ id: Date.now(), text: (e as CustomEvent<string>).detail });
      timer = setTimeout(() => setItem(null), 2600);
    };
    window.addEventListener(TOAST_EVENT, show);
    return () => { clearTimeout(timer); window.removeEventListener(TOAST_EVENT, show); };
  }, []);

  return (
    <div className="toaster" role="status">
      {item && (
        <p key={item.id} className="toast">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.webp" alt="" width={28} height={24} />
          {item.text}
        </p>
      )}
    </div>
  );
}
