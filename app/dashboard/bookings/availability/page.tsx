import type { Metadata } from "next";
import AvailabilityEditor from "@/components/AvailabilityEditor";
import BookingLinkBar from "@/components/BookingLinkBar";

// Shown only once the browser storage says someone is logged in (see
// RequireAccount in the dashboard layout), so the server render leaves this page
// out on purpose. This skips Next.js checking it for instant navigation.
export const instant = false;

export const metadata: Metadata = {
  title: "Availability & pricing | Creators.app",
};

export default function AvailabilityPage() {
  return (
    <>
      <AvailabilityEditor />
      <BookingLinkBar />
    </>
  );
}
