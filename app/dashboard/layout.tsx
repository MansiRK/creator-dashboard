import CallNotice from "@/components/CallNotice";
import DashboardSidebar from "@/components/DashboardSidebar";
import RequireAccount from "@/components/RequireAccount";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <RequireAccount>
      <div className="flex min-h-dvh flex-col bg-white font-[family-name:var(--font-geist)] lg:flex-row">
        <DashboardSidebar />
        <main className="min-w-0 flex-1 px-[16px] py-[24px] sm:px-[40px] lg:pt-[41px] lg:pb-[40px]">
          {children}
        </main>
        <CallNotice />
      </div>
    </RequireAccount>
  );
}
