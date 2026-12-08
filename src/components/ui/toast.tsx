import { createContext, type PropsWithChildren, useContext, useMemo } from "react";
import { toast } from "sonner";

import { Toaster } from "@/components/shadcn/sonner";
import { useIsMobile } from "@/hooks/use-mobile";

export type ToastVariant = "info" | "success" | "error";

export type ToastOptions = {
  title: string;
  message?: string;
  variant?: ToastVariant;
  /** Milliseconds before auto-dismiss. */
  duration?: number;
};

type ToastContextValue = {
  show: (options: ToastOptions) => void;
  hide: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

/** Koffito's `useToast()` API, shown with sonner: top of the screen on phones, bottom right on desktop. */
export function ToastProvider({ children }: PropsWithChildren) {
  const isMobile = useIsMobile();

  const value = useMemo<ToastContextValue>(
    () => ({
      show: ({ title, message, variant = "info", duration = 3000 }) => {
        const options = { description: message, duration };
        if (variant === "success") toast.success(title, options);
        else if (variant === "error") toast.error(title, options);
        else toast(title, options);
      },
      hide: () => toast.dismiss(),
    }),
    [],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toaster position={isMobile ? "top-center" : "bottom-right"} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return value;
}
