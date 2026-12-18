"use client";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, type ReactNode } from "react";
import { useCurrentAccount } from "@/lib/store";

// Shows its pages only to someone logged in, and sends anyone else to the
// landing page. Pages start fresh when a different account logs in.
const RequireAccount = ({ children }: { children: ReactNode }) => {
  const account = useCurrentAccount();
  const router = useRouter();

  useEffect(() => {
    if (account === null) router.replace("/");
  }, [account, router]);

  if (!account) return null;
  return <Fragment key={account.id}>{children}</Fragment>;
};

export default RequireAccount;
