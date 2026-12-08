"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import Icon from "@/components/Icon";

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "default";
};

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm must be used within a ConfirmProvider");
  return ctx;
}

export default function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>((opts) => {
    setOptions(opts);
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  function settle(value: boolean) {
    resolveRef.current?.(value);
    resolveRef.current = null;
    setOptions(null);
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-6"
          onClick={() => settle(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[var(--color-surface)] p-7 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <span
                className={`grid h-11 w-11 flex-shrink-0 place-items-center rounded-full ${
                  options.tone === "danger" ? "bg-red-50 text-red-600" : "bg-[var(--color-bg-alt)] text-[var(--color-accent-dark)]"
                }`}
              >
                <Icon name={options.tone === "danger" ? "trash" : "chat"} className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <h2 className="text-lg font-semibold">{options.title}</h2>
                <p className="mt-1.5 text-sm text-[var(--color-ink-soft)]">{options.message}</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => settle(false)} className="btn btn-outline !px-5 !py-2.5 !text-sm">
                {options.cancelLabel || "Cancel"}
              </button>
              <button
                onClick={() => settle(true)}
                className={`btn !px-5 !py-2.5 !text-sm ${
                  options.tone === "danger" ? "!bg-red-600 !text-white hover:!bg-red-700" : "btn-primary"
                }`}
              >
                {options.confirmLabel || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}
