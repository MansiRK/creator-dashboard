import { redirect } from "next/navigation";
import { DASHBOARD_PATH } from "@/lib/demo";

// The dashboard home isn't designed yet, so go straight to Bookings.
export default function DashboardPage() {
  redirect(DASHBOARD_PATH);
}
