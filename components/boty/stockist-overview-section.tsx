import Link from "next/link"
import { Cpu, Anchor, ShieldCheck, ArrowRight } from "lucide-react"

export function StockistOverviewSection() {
  const pillars = [
    {
      title: "Factory & Industrial Automation",
      icon: Cpu,
      copy: "Ready-to-ship PLCs, I/O modules, HMI touch screens, VFD drives, servo drives, power supplies, switchgear, and control boards for Siemens, Allen-Bradley, ABB, Danfoss, Schneider Electric, Mitsubishi, and Omron.",
      href: "/products?division=industrial-automation",
      cta: "Browse Industrial Parts",
    },
    {
      title: "Marine & Ship Spare Parts",
      icon: Anchor,
      copy: "Marine controllers, alarm panels, oil mist detectors, radar displays, bridge navigation spares, sensors, and solenoid valves for Kongsberg, Furuno, Sperry Marine, Graviner, and Woodward systems.",
      href: "/products?division=marine-automation",
      cta: "Browse Marine Parts",
    },
    {
      title: "Photos First & 29-Day Warranty",
      icon: ShieldCheck,
      copy: "Based in Bhavnagar near Alang, India, we supply new, unused, refurbished, and tested surplus parts worldwide. You receive real unit photos and condition details by email before buying, backed by our 29-day warranty.",
      href: "/contact",
      cta: "Get Price & Stock",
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
            Bhavnagar, India &bull; Worldwide Shipping
          </div>
          <h2 className="font-sans font-black text-2xl sm:text-3xl text-[#0B153B] uppercase tracking-tight leading-tight">
            Marine &amp; Industrial Spare Parts Ready to Ship
          </h2>
          <p className="mt-2.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
            Whether your ship needs a hard-to-find Kongsberg board or your plant needs a Siemens PLC or ABB drive, we ship quality-checked spares directly to buyers across Europe, Asia, the Middle East, and the Americas.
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
