"use client";
import type { ReactNode } from "react";
import CallsDashboard from "@/components/CallsDashboard";
import { hasBookingHours } from "@/lib/availability";
import { useCurrentAccount } from "@/lib/store";

// Shows the setup steps ("children") until the account has saved hours for at
// least one day, then the calls dashboard.
const BookingsView = ({ children }: { children: ReactNode }) => {
  const account = useCurrentAccount();
  if (!account) return null;
  return hasBookingHours(account.availability) ? <CallsDashboard /> : children;
};

export default BookingsView;
