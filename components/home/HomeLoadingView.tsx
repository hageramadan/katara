import Image from "next/image";
import logo from "@/public/logo.png";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function HomeLoadingView({ label }: { label?: string }) {
  return (
    <div className="home-loading-screen fixed inset-0 z-[100] flex min-h-svh flex-col items-center justify-center gap-7 bg-white px-6" aria-busy="true">
      <Image src={logo} alt="Katara Go" preload sizes="192px" className="h-auto w-40 object-contain sm:w-48" />
      <LoadingSpinner label={label} />
    </div>
  );
}
