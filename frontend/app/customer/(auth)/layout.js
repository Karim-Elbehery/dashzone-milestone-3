import AuthShell from "@/components/shell/AuthShell";

export const metadata = {
  title: "Customer",
};

export default function CustomerAuthLayout({ children }) {
  return <AuthShell role="customer">{children}</AuthShell>;
}
