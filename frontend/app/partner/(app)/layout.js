import PartnerGuard from "@/components/partner/PartnerGuard";

// The partner workspace checks the session in the browser, so navigations into
// this tree show a loading shell before the guarded UI can appear.
export const instant = false;

export default function PartnerAppLayout({ children }) {
  return <PartnerGuard>{children}</PartnerGuard>;
}
