import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageLoading } from "@/components/ui/LoadingSpinner";

type NotificationsPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

export default function NotificationsPage({ searchParams }: NotificationsPageProps) {
  return (
    <Suspense fallback={<PageLoading />}>
      <NotificationsRedirect searchParams={searchParams} />
    </Suspense>
  );
}

async function NotificationsRedirect({ searchParams }: NotificationsPageProps) {
  const { tab } = await searchParams;
  redirect(tab === "offers" ? "/#notification-offers" : "/#notifications");
  return null;
}
