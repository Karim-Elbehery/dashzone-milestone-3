import RiderGuard from "@/components/rider/RiderGuard";

export const instant = false;

export default function RiderAppLayout({ children }) {
  return <RiderGuard>{children}</RiderGuard>;
}
