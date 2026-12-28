"use client"

import { useState, useEffect, useTransition } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { Menu, X, Search, ChevronDown, ArrowRight, FileText, Mail, ShieldCheck, Loader2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Logo } from "@/components/common/logo"
import { useQuickEnquiry } from "@/components/quick-enquiry-provider"

export function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { openQuickEnquiry } = useQuickEnquiry()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [mobileOpenSector, setMobileOpenSector] = useState<string | null>(null)
  const [isSearchingNav, startSearchTransition] = useTransition()

  useEffect(() => {
    setIsMenuOpen(false)
    setIsMobileSearchOpen(false)
    setActiveDropdown(null)
    setMobileOpenSector(null)
  }, [pathname])

  // Scroll locking for mobile menu
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMenuOpen])

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const query = String(formData.get('q') || '').trim()
    setIsMenuOpen(false)
    setIsMobileSearchOpen(false)
    startSearchTransition(() => {
      if (query) {
        router.push(`/products?q=${encodeURIComponent(query)}`)
      } else {
        router.push('/products')
      }
    })
  }

  if (pathname?.startsWith("/admin")) return null

  const industrialAutomationDropdown = [
    { 
      name: "PLC Systems & Modules", 
      href: "/products/plc-systems", 
      image: "/categories/plc-systems.webp",
      desc: "Siemens Simatic, Allen-Bradley, Omron, Mitsubishi" 
    },
    { 
      name: "HMI Touch Panels & Displays", 
      href: "/products/hmi-panels", 
      image: "/categories/hmi.webp",
      desc: "Pro-face, Siemens Comfort, Beijer, Hakko" 
    },
    { 
      name: "VFD & Inverters", 
      href: "/products/vfd-inverters", 
      image: "/categories/vfd.webp",
      desc: "Danfoss VLT, ABB ACS, Yaskawa, Siemens Sinamics" 
    },
    { 
      name: "Industrial AC & DC Drives", 
      href: "/products/ac-dc-drives", 
      image: "/categories/drives.webp",
      desc: "Modular frequency drives & heavy-duty motor control" 
    },
    { 
      name: "Servo Drives & Amplifiers", 
      href: "/products/servo-drives", 
      image: "/categories/servo-drive.webp",
      desc: "Multi-axis motion & precision servo controllers" 
    },
    { 
      name: "Servo Motors & Encoders", 
      href: "/products/servo-motors", 
      image: "/categories/servo-motor.webp",
      desc: "AC synchronous servo motors & resolvers" 
    },
    { 
      name: "Controllers & Control Units", 
      href: "/products/controllers", 
      image: "/categories/controller.webp",
      desc: "PID controllers, embedded & process units" 
    },
    { 
      name: "I/O Modules & Expansion", 
      href: "/products/io-modules", 
      image: "/categories/i-o-modules.webp",
      desc: "Digital, analog, communication & rack cards" 
    },
    { 
      name: "Circuit Breakers & Switchgear", 
      href: "/products/circuit-breakers", 
      image: "/categories/circuit-breaker.webp",
      desc: "Molded case, vacuum & air circuit breakers" 
    },
    { 
      name: "Power Supplies & Relays", 
      href: "/products/power-supplies", 
      image: "/categories/power-supply.webp",
      desc: "24V DC DIN-rail supplies & safety relays" 
    },
    { 
      name: "MTL Intrinsic Safety Modules", 
      href: "/products/mtl-intrinsic-safety-modules", 
      image: "/categories/amplifier.webp",
      desc: "Intrinsic safety isolators & barriers (New / Unused inventory)" 
    },
    { 
      name: "Industrial & Marine Switches", 
      href: "/products/network-switches", 
      image: "/categories/switch.webp",
      desc: "HP A3600 & enterprise automation Ethernet switches" 
    },
    { 
      name: "Electronic PCB Boards", 
      href: "/products/pcb-boards", 
      image: "/categories/pcb.webp",
      desc: "Marine & industrial electronic circuit boards (spare stock)" 
    },
  ]

  const marineAutomationDropdown = [
    { 
      name: "Kongsberg Marine Automation", 
      href: "/products/kongsberg-marine-automation", 
      image: "/categories/control-unit.webp",
      desc: "RCU-502, RTB-420, RDIOR-420, RMP-420, RHUB-200-5, RSER-200 & keyboards" 
    },
    { 
      name: "Watch Cabin Unit Displays", 
      href: "/products/watch-cabin-units", 
      image: "/categories/alarm.webp",
      desc: "Marine watch cabin alarm display units (New / Unused stock)" 
    },
    { 
      name: "Engine Room Controls & AMS", 
      href: "/products/engine-room-controls", 
      image: "/categories/marine-automation.webp",
      desc: "Alarm monitoring systems (AMS) & telemetry" 
    },
    { 
      name: "Bridge Navigation & Telecom", 
      href: "/products/bridge-navigation", 
      image: "/categories/telecom-and-communication.webp",
      desc: "VHF/MF transceivers, GPS, AIS & gyro spares" 
    },
    { 
      name: "Marine Radar Systems", 
      href: "/products/marine-radar", 
      image: "/categories/radar.webp",
      desc: "S-Band & X-Band scanners, displays & magnetrons" 
    },
    { 
      name: "Oil Mist Detectors (OMD)", 
      href: "/products/oil-mist-detectors", 
      image: "/categories/oil-mist-detector.webp",
      desc: "Graviner, Daihatsu & Schaller crankcase safety" 
    },
    { 
      name: "Pressure & Level Transmitters", 
      href: "/products/transmitters", 
      image: "/categories/transmitter.webp",
      desc: "Danfoss, Rosemount 4-20mA marine sensors" 
    },
    { 
      name: "Flame & Boiler Scanners", 
      href: "/products/flame-scanners", 
      image: "/categories/detector.webp",
      desc: "Boiler burner scanners & combustion safeties" 
    },
    { 
      name: "Control Valves & Actuators", 
      href: "/products/control-valves", 
      image: "/categories/control-valve.webp",
      desc: "Pneumatic, motorized & hydraulic throttle valves" 
    },
    { 
      name: "Solenoid Valves", 
      href: "/products/solenoid-valves", 
      image: "/categories/solenoid-valve.webp",
      desc: "Danfoss, ASCO marine high-pressure valves" 
    },
    { 
      name: "Marine Fire Alarm Systems", 
      href: "/products/marine-fire-alarms", 
      image: "/categories/alarm.webp",
      desc: "Consilium, Salwico marine smoke/fire units" 
    },
    { 
      name: "Marine Sensors & Pickups", 
      href: "/products/sensors", 
      image: "/categories/sensors.webp",
      desc: "Danfoss KPI/KPS series & RPM sensors" 
    },
  ]

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Products", href: "/products" },
    { 
      name: "Industrial Automation", 
      href: "/products?division=industrial-automation",
      dropdown: industrialAutomationDropdown
    },
    { 
      name: "Marine Automation", 
      href: "/products?division=marine-automation",
      dropdown: marineAutomationDropdown
    },
    { name: "Brands", href: "/brands" },
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" }
  ]

  return (
    <header className="sticky top-0 left-0 right-0 z-50 bg-white border-b border-[#CBD5E1] shadow-xs">
      
      {/* Top Announcement & Direct Commercial Contact Bar */}
      <div className="bg-[#061D45] text-white text-[10px] sm:text-xs border-b border-white/10 py-1.5 px-3.5 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          
          {/* Left Contact Details: Email & GST */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 sm:gap-x-5 min-w-0 py-0.5">
            <a 
              href="mailto:sales@tawwakalautomation.com" 
              className="inline-flex items-center gap-1 text-white/90 hover:text-[#0095A8] transition-colors font-semibold min-w-0 truncate max-w-full"
            >
              <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#0095A8] shrink-0" />
              <span className="truncate">sales@tawwakalautomation.com</span>
            </a>

            <span className="inline-flex items-center gap-1 text-white/90 font-semibold shrink-0">
              <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#0095A8] shrink-0" />
              <span>GST: 24BRHPS1707F1ZY</span>
            </span>
          </div>

          {/* Right Announcement Badge */}
          <div className="hidden lg:flex items-center gap-2 text-white/75 shrink-0 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0095A8]" />
            <span>Global Marine &amp; Industrial Spares</span>
          </div>

        </div>
      </div>

      {/* Top Main Bar: Logo, Central Search Box, and Request for Quotes CTA */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2 sm:py-3">
        <div className="flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center shrink-0 min-w-0" aria-label="Tawwakal Automation Home">
            <Logo variant="dark" size="md" />
          </Link>

          {/* Central Live Search Bar (Exact layout from reference screenshot) */}
          <form 
            onSubmit={handleSearch} 
            className="hidden md:flex flex-1 max-w-xl mx-4 lg:mx-8 relative"
          >
            <input
              type="text"
              name="q"
              placeholder="Search by Part Number/Model/Brand..."
              className="w-full bg-[#F4F7FA] border border-[#DDE4EC] focus:border-[#008C95] focus:bg-white text-xs sm:text-sm text-[#0B153B] placeholder:text-muted-foreground rounded-full py-2.5 pl-5 pr-12 outline-hidden transition-all shadow-2xs"
            />
            <button
              type="submit"
              disabled={isSearchingNav}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#008C95] hover:bg-[#00767E] disabled:opacity-80 text-white flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
              aria-label={isSearchingNav ? "Searching inventory" : "Submit search"}
            >
              {isSearchingNav ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            </button>
          </form>

          {/* Right Action Group */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Quick Enquiry Pill Button (compact on mobile, full on sm+) */}
            <button
              type="button"
              onClick={() => openQuickEnquiry()}
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-[#0B153B] hover:bg-[#008C95] text-white px-2.5 py-1.5 sm:px-5 sm:py-2.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-xs cursor-pointer"
            >
              <FileText className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#008C95] shrink-0" />
              <span className="hidden sm:inline">Send Enquiry</span>
              <span className="sm:hidden">Enquiry</span>
            </button>

            {/* Mobile search trigger */}
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false)
                setIsMobileSearchOpen((prev) => !prev)
              }}
              className="md:hidden w-9 h-9 rounded-full border border-black/[0.08] bg-[#F4F7FA] flex items-center justify-center text-primary shrink-0"
              aria-label={isMobileSearchOpen ? "Close search" : "Search products"}
            >
              {isMobileSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>

            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => {
                setIsMobileSearchOpen(false)
                setIsMenuOpen((prev) => !prev)
              }}
              className="md:hidden w-9 h-9 rounded-full border border-black/[0.08] bg-[#F4F7FA] flex items-center justify-center text-primary shrink-0"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Collapsible Mobile Search Bar */}
        {isMobileSearchOpen && !isMenuOpen && (
          <form onSubmit={handleSearch} className="md:hidden mt-2.5 relative">
            <input
              type="text"
              name="q"
              autoFocus
              placeholder="Search by Part Number / Model / Brand..."
              className="w-full bg-[#F4F7FA] border border-[#DDE4EC] focus:border-[#008C95] focus:bg-white text-xs text-[#0B153B] placeholder:text-muted-foreground rounded-full py-2.5 pl-4 pr-11 outline-hidden"
            />
            <button
              type="submit"
              disabled={isSearchingNav}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#008C95] text-white flex items-center justify-center"
              aria-label={isSearchingNav ? "Searching inventory" : "Submit search"}
            >
              {isSearchingNav ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            </button>
          </form>
        )}
      </div>

      {/* Sub-Navigation Links Row (Exact layout from reference screenshot) */}
      <nav className="border-t border-white/10 bg-[#0B153B] hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-5 lg:gap-7 h-9 lg:h-10">
            {navLinks.map((link) => {
              const isActive = link.href === "/" 
                ? pathname === "/" 
                : pathname === link.href || (link.href !== "/#industries" && pathname.startsWith(link.href))

              return (
                <div 
                  key={link.name}
                  className="relative group py-2"
                  onMouseEnter={() => link.dropdown && setActiveDropdown(link.name)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <Link
                    href={link.href}
                    className={`text-xs font-bold transition-colors flex items-center gap-1 uppercase tracking-wider ${
                      isActive
                        ? "text-[#008C95]"
                        : "text-white/80 hover:text-[#008C95]"
                    }`}
                  >
                    {link.name}
                    {link.dropdown && (
                      <ChevronDown className="w-3 h-3 opacity-60 group-hover:rotate-180 transition-transform duration-200" />
                    )}
                  </Link>

                  {/* Active bottom line */}
                  {isActive && (
                    <motion.div 
                      layoutId="activeSubNavIndicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#008C95]"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}

                  {/* Mega Dropdown with Category Icons & Descriptions */}
                  {link.dropdown && activeDropdown === link.name && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.99 }}
                      transition={{ duration: 0.16 }}
                      className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-[640px] lg:w-[680px] z-50 pointer-events-auto"
                    >
                      <div className="bg-white rounded-2xl border border-[#DDE4EC] shadow-2xl overflow-hidden text-left">
                        {/* Dropdown Header */}
                        <div className="bg-[#FAF8F5] px-4 py-2.5 border-b border-[#E6E2D8] flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#008C95] animate-pulse" />
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B153B]">
                              {link.name} Stock & Categories
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#008C95] bg-[#008C95]/10 px-2.5 py-0.5 rounded-full border border-[#008C95]/20">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Quality Checked Spares</span>
                          </div>
                        </div>

                        {/* 2-Column Grid with Category Image Icons */}
                        <div className="p-3 grid grid-cols-2 gap-2 max-h-[460px] overflow-y-auto">
                          {link.dropdown.map((item: any, idx: number) => (
                            <Link 
                              key={`${link.name}-${idx}-${item.name}`} 
                              href={item.href}
                              onClick={() => setActiveDropdown(null)}
                              className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#F4F7FA] border border-transparent hover:border-[#DDE4EC] transition-all group/item"
                            >
                              <div className="w-11 h-11 rounded-xl bg-[#FAF8F5] border border-black/[0.06] p-1.5 shrink-0 flex items-center justify-center group-hover/item:border-[#008C95]/40 group-hover/item:bg-white group-hover/item:shadow-2xs transition-all">
                                <Image
                                  src={item.image}
                                  alt={item.name}
                                  width={36}
                                  height={36}
                                  className="w-full h-full object-contain transition-transform duration-200 group-hover/item:scale-110"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-bold text-[#0B153B] group-hover/item:text-[#008C95] truncate transition-colors flex items-center gap-1">
                                  <span>{item.name}</span>
                                </div>
                                <div className="text-[11px] text-[#64748B] group-hover/item:text-[#0B153B]/70 truncate leading-snug">
                                  {item.desc}
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-[#008C95] opacity-0 -translate-x-1 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all shrink-0 ml-auto" />
                            </Link>
                          ))}
                        </div>

                        {/* Dropdown Footer CTA */}
                        <div className="bg-[#FAF8F5] px-4 py-2.5 border-t border-[#E6E2D8] flex items-center justify-between">
                          <span className="text-[11px] text-muted-foreground hidden sm:inline">
                            Worldwide Express Dispatch &bull; OEM Genuine Spares
                          </span>
                          <Link 
                            href={link.href}
                            onClick={() => setActiveDropdown(null)}
                            className="text-xs font-bold text-[#008C95] hover:text-[#00767E] flex items-center gap-1.5 ml-auto group/btn"
                          >
                            <span>View All {link.name} Inventory</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-black/[0.08] shadow-xl overflow-hidden"
          >
            <div className="max-h-[calc(100dvh-96px)] overflow-y-auto px-4 py-5 space-y-4">
              <form onSubmit={handleSearch} className="relative mb-4">
                <input
                  type="text"
                  name="q"
                  placeholder="Search by Part Number/Model/Brand..."
                  className="w-full bg-[#F4F7FA] border border-black/[0.06] rounded-full px-4 py-2.5 pl-10 text-xs focus:outline-hidden focus:border-[#008C95]"
                />
                <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3" />
              </form>

              {navLinks.map((link) => (
                <div key={link.name} className="py-1 border-b border-black/[0.04] pb-2">
                  <div className="flex items-center justify-between">
                    <Link
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="text-sm font-bold text-[#0B153B] hover:text-[#008C95] uppercase tracking-wide py-1"
                    >
                      {link.name}
                    </Link>
                    {link.dropdown && (
                      <button
                        type="button"
                        onClick={() => setMobileOpenSector(mobileOpenSector === link.name ? null : link.name)}
                        className="p-2 text-[#0B153B]/70 hover:text-[#008C95]"
                        aria-label={`Toggle ${link.name} categories`}
                      >
                        <ChevronDown 
                          className={`w-4 h-4 transition-transform duration-200 ${
                            mobileOpenSector === link.name ? "rotate-180 text-[#008C95]" : ""
                          }`} 
                        />
                      </button>
                    )}
                  </div>

                  {link.dropdown && mobileOpenSector === link.name && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-2.5 space-y-1.5 pl-1"
                    >
                      {link.dropdown.map((cat: any) => (
                        <Link
                          key={cat.name}
                          href={cat.href}
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-2.5 p-2 rounded-xl bg-[#FAF8F5] hover:bg-[#F4F7FA] border border-black/[0.04] transition-colors"
                        >
                          <div className="w-9 h-9 rounded-lg bg-white border border-black/[0.06] p-1 shrink-0 flex items-center justify-center">
                            <Image
                              src={cat.image}
                              alt={cat.name}
                              width={32}
                              height={32}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-semibold text-[#0B153B] truncate">
                              {cat.name}
                            </div>
                            <div className="text-[10px] text-muted-foreground truncate">
                              {cat.desc}
                            </div>
                          </div>
                        </Link>
                      ))}
                      <Link
                        href={link.href}
                        onClick={() => setIsMenuOpen(false)}
                        className="block py-2 text-xs font-bold text-[#008C95] hover:underline"
                      >
                        View All {link.name} &rarr;
                      </Link>
                    </motion.div>
                  )}
                </div>
              ))}

              <div className="pt-4 border-t border-black/[0.08]">
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false)
                    openQuickEnquiry()
                  }}
                  className="block w-full text-center rounded-full bg-[#0B153B] text-white py-3 text-xs font-bold tracking-wider uppercase hover:bg-[#008C95] transition-colors shadow-xs cursor-pointer"
                >
                  Send Enquiry
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isSearchingNav && (
        <div className="h-0.5 w-full bg-[#E2E8F0] overflow-hidden" role="status" aria-label="Searching catalog">
          <div className="h-full w-1/2 bg-[#008C95] animate-pulse" />
        </div>
      )}
    </header>
  )
}
