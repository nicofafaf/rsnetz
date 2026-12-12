import "../admin.css";

export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-body">{children}</div>;
}
