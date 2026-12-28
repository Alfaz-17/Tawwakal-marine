import { MarineLoader } from "@/components/common/marine-loader"

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col">
      <div className="h-1 w-full bg-[#E2E8F0] overflow-hidden">
        <div className="h-full w-1/2 bg-[#008C95] animate-pulse" />
      </div>
      <MarineLoader message="Loading page..." />
    </div>
  )
}
