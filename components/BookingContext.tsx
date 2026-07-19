"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

interface BookingRequest {
  treatmentId: string;
  nonce: number;
}

interface BookingContextValue {
  request: BookingRequest | null;
  requestBooking: (treatmentId: string) => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<BookingRequest | null>(null);
  const nonceRef = useRef(0);

  const requestBooking = useCallback((treatmentId: string) => {
    nonceRef.current += 1;
    setRequest({ treatmentId, nonce: nonceRef.current });
  }, []);

  return <BookingContext.Provider value={{ request, requestBooking }}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking debe usarse dentro de <BookingProvider>");
  return ctx;
}
