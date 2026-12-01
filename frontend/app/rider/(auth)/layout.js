import AuthShell from "@/components/shell/AuthShell";

export const metadata = {
  title: "Rider",
};

export default function RiderAuthLayout({ children }) {
  return <AuthShell role="rider">{children}</AuthShell>;
}
