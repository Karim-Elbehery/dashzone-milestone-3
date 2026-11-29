import CustomerGuard from "@/components/customer/CustomerGuard";

// The customer workspace checks the session in the browser, so navigations
// into this tree show a loading shell before the guarded UI can appear.
export const instant = false;

export default function CustomerAppLayout({ children }) {
  return <CustomerGuard>{children}</CustomerGuard>;
}
