import { Suspense } from "react";
import AgencyUserForm from "@/components/agency/users/AgencyUserForm";
import { PageLoading } from "@/components/ui/LoadingSpinner";
export default function NewUserPage() { return <Suspense fallback={<PageLoading />}><AgencyUserForm /></Suspense>; }
