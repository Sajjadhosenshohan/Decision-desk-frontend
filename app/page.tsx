"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/Feedback";
import { homePathFor, useAuth } from "@/features/auth/AuthProvider";

// The root address only decides where to go
export default function RootPage() {
  const router = useRouter();
  const { status, role } = useAuth();

  useEffect(() => {
    if (status === "anon") router.replace("/login");
    if (status === "ready") router.replace(homePathFor(role));
  }, [status, role, router]);

  return <Spinner />;
}
