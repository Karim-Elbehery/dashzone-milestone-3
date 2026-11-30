import AdminGuard from "@/components/admin/AdminGuard";
export const instant = false;
export default function AdminLayout({ children }) { return <AdminGuard>{children}</AdminGuard>; }
