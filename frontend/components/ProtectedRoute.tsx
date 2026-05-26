"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { UserRole } from "@/lib/types";
import { ProfileSkeleton } from "./Skeleton";

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

export default function ProtectedRoute({ children, adminOnly }: ProtectedRouteProps) {
  const { isAuthenticated, loading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.replace("/auth");
      return;
    }
    if (adminOnly && user?.role !== UserRole.Admin) {
      router.replace("/hotels");
    }
  }, [loading, isAuthenticated, adminOnly, user, router]);

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (!isAuthenticated) return null;
  if (adminOnly && user?.role !== UserRole.Admin) return null;

  return <>{children}</>;
}
