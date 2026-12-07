import type { Metadata } from "next";
import { UserDashboard } from "@/components/dashboard/user-dashboard";

export const metadata: Metadata = {
  title: "User Dashboard | Support Ticket Management System",
  description: "Create, view, edit, and manage your support tickets."
};

export default function DashboardPage() {
  return <UserDashboard />;
}