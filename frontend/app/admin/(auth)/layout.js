import AuthShell from "@/components/shell/AuthShell";

export const metadata = {
  title: "Admin",
};

export default function AdminAuthLayout({ children }) {
  return <AuthShell role="admin">{children}</AuthShell>;
}
