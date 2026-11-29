"use client";

import { createContext, useContext } from "react";

const RiderSessionContext = createContext(null);

export function RiderSessionProvider({ value, children }) {
  return (
    <RiderSessionContext.Provider value={value}>
      {children}
    </RiderSessionContext.Provider>
  );
}

export function useRiderSession() {
  const session = useContext(RiderSessionContext);
  if (!session) {
    throw new Error("useRiderSession must be used inside the rider layout.");
  }
  return session;
}
