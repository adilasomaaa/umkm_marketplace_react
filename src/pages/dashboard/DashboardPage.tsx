import AdminDashboard from "@/components/Dashboard/AdminDashboard";
import { useAuth } from "@/context/AuthContext";
import { getRole } from "@/lib/rbac";

const DashboardPage = () => {
  const { user } = useAuth();
  if (getRole(user) === "admin") return <AdminDashboard />;
  return <div>DashboardPage</div>;
};

export default DashboardPage;
