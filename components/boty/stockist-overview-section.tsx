import Link from "next/link"
import { Cpu, Anchor, ShieldCheck, ArrowRight } from "lucide-react"

export function StockistOverviewSection() {
  const pillars = [
    {
      title: "Industrial Automation & Control Systems",
      icon: Cpu,
      copy: "Direct warehouse stock of PLC CPU racks, I/O modules, HMI operator touch panels, variable frequency drives (VFDs), servo drives, control PCBs, switchgear, contactors, MCCBs, and power supplies for Siemens, Allen-Bradley, ABB, Danfoss, Schneider Electric, Mitsubishi Electric, and Omron platforms.",
      href: "/products?division=industrial-automation",
      cta: "Browse Industrial Stock",
    },
    {
      title: "Marine Electronics & Shipboard Spares",
      icon: Anchor,
      copy: "Marine automation controllers, remote termination units, watch cabin displays, engine-room alarm monitoring hardware, oil mist detectors, marine radar displays, navigation electronics, pressure transmitters, and solenoid valves for Kongsberg, Furuno, Sperry Marine, Graviner, and Woodward systems.",
      href: "/products?division=marine-automation",
      cta: "Browse Marine Stock",
    },
    {
      title: "Condition Transparency & Global Dispatch",
      icon: ShieldCheck,
      copy: "Located in Bhavnagar near the Alang maritime hub in Gujarat, India, Tawwakal Marine & Automation supplies New / Unused, Brand New Sealed, Open-Box, Refurbished, and Pre-Owned equipment. Every item carries its declared condition grade, and unit/nameplate photographs are shared prior to dispatch via international air courier.",
      href: "/contact",
      cta: "Request Stock Enquiry",
    },
  ]

  return (
    <section
      className="py-12 sm:py-16 bg-white border-b border-[#CBD5E1]"
      id="stockist-overview"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-8">
          <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#008C95] mb-1.5">
            Bhavnagar &bull; Alang Region &bull; Worldwide B2B Export
          </div>
          <h2 className="font-sans font-black text-2xl sm:text-3xl text-[#0B153B] uppercase tracking-tight leading-tight">
            Global Stockist of Marine &amp; Industrial Automation Spare Parts
          </h2>
          <p className="mt-2.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
            Whether vessel engineers need hard-to-find obsolete Kongsberg marine boards or factory maintenance teams need Siemens PLC racks and ABB drives, Tawwakal Marine &amp; Automation supplies stocked spare parts directly to commercial fleets, shipyards, and industrial plants across Europe, Asia, the Middle East, and the Americas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {pillars.map((pillar) => {
            const Icon = pillar.icon
            return (
              <div
                key={pillar.title}
                className="rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#008C95] p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-[#008C95]/10 text-[#008C95] flex items-center justify-center mb-3.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-sans text-sm sm:text-base font-bold text-[#0B153B] uppercase tracking-tight mb-2 leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {pillar.copy}
                  </p>
                </div>

                <Link
                  href={pillar.href}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#008C95] hover:text-[#0B153B] transition-colors pt-2 border-t border-[#E2E8F0]"
                >
                  <span>{pillar.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
