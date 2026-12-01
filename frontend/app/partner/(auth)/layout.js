import AuthShell from "@/components/shell/AuthShell";

export const metadata = {
  title: "Partner",
};

export default function PartnerAuthLayout({ children }) {
  return <AuthShell role="partner">{children}</AuthShell>;
}
