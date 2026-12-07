import type { Metadata } from "next";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard | Support Ticket Management System",
  description: "Review all support tickets, update ticket statuses, and handle deletion requests."
};

export default function AdminPage() {
  return <AdminDashboard />;
}