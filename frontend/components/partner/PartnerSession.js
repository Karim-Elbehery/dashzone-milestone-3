"use client";

import { createContext, useContext } from "react";

const PartnerSessionContext = createContext(null);

export function PartnerSessionProvider({ value, children }) {
  return (
    <PartnerSessionContext.Provider value={value}>
      {children}
    </PartnerSessionContext.Provider>
  );
}

export function usePartnerSession() {
  const session = useContext(PartnerSessionContext);
  if (!session) {
    throw new Error("usePartnerSession must be used inside the partner layout.");
  }
  return session;
}
