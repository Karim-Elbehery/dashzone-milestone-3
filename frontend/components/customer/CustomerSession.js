"use client";

import { createContext, useContext } from "react";

// What every customer page can read: the signed-in customer (from /auth/me),
// their profile row (h_CustomerProfile: name, wallet, active address), the
// number of items in the active cart, and ways to refresh them after a change.
const CustomerSessionContext = createContext(null);

export function CustomerSessionProvider({ value, children }) {
  return (
    <CustomerSessionContext.Provider value={value}>
      {children}
    </CustomerSessionContext.Provider>
  );
}

export function useCustomerSession() {
  const session = useContext(CustomerSessionContext);
  if (!session) {
    throw new Error("useCustomerSession must be used inside the customer layout.");
  }
  return session;
}
