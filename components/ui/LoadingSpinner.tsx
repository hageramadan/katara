type SpinnerProps = {
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export default function LoadingSpinner({ label = "جارٍ التحميل / Loading", size = "md", className = "text-[#00A8B5]" }: SpinnerProps) {
  const sizes = { sm: "size-5 border-2", md: "size-9 border-[3px]", lg: "size-12 border-4" };
  return (
    <span role="status" className={`inline-flex items-center justify-center align-middle ${className}`}>
      <span aria-hidden="true" className={`animate-spin rounded-full border-current border-t-transparent motion-reduce:animate-none ${sizes[size]}`} />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function PageLoading() {
  return <div aria-busy="true" className="flex min-h-[70svh] items-center justify-center"><LoadingSpinner size="lg" /></div>;
}
