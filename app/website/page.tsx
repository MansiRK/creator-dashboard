import type { Metadata } from "next";
import RequireAccount from "@/components/RequireAccount";
import WebsiteBuilder from "@/components/WebsiteBuilder";

export const metadata: Metadata = {
  title: "Here's your website",
};

export default function WebsitePage() {
  return (
    <RequireAccount>
      <WebsiteBuilder />
    </RequireAccount>
  );
}
