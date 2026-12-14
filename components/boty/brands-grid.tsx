"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const FALLBACK_ACTIVE_BRANDS = [
  { name: "Kongsberg" },
  { name: "ABB" },
  { name: "Siemens" },
  { name: "Danfoss" },
  { name: "Allen-Bradley" },
  { name: "Schneider Electric" },
  { name: "Mitsubishi Electric" },
  { name: "Omron" },
  { name: "Furuno" },
  { name: "Sperry Marine" },
  { name: "Woodward" },
  { name: "Graviner" },
];

export function BrandGrid({ initialBrands = [] }: { initialBrands?: any[] }) {
  const mapped =
    Array.isArray(initialBrands) && initialBrands.length > 0
      ? initialBrands.slice(0, 15).map((b: any) => ({
          name: b.name,
          logo: b.logo || "",
        }))
      : FALLBACK_ACTIVE_BRANDS.map((b) => ({ name: b.name, logo: "" }));

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-[#CBD5E1]" id="brands">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#008C95] mb-1.5">
              OEM Equipment Platforms
            </div>
            <h2 className="font-sans font-black text-2xl sm:text-3xl text-[#0B153B] uppercase tracking-tight">
              Brands &amp; Manufacturers Represented
            </h2>
          </div>

          <Link
            href="/brands"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#008C95] hover:text-[#0B153B] transition-colors shrink-0"
          >
            <span>View All Manufacturers</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
          {mapped.map((brand) => (
            <Link
              key={brand.name}
              href={`/brand/${encodeURIComponent(brand.name)}`}
              className="group h-20 sm:h-24 bg-[#F8FAFC] hover:bg-white border border-[#CBD5E1] hover:border-[#008C95] rounded-xl flex items-center justify-center p-3 sm:p-4 transition-all shadow-2xs hover:shadow-md relative overflow-hidden"
              title={`${brand.name} Spare Parts`}
            >
              {brand.logo ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <Image
                    src={brand.logo}
                    alt={`${brand.name} Marine & Industrial Automation Spare Parts`}
                    fill
                    className="object-contain p-1 filter contrast-125 transition-transform duration-200 group-hover:scale-105"
                    sizes="(max-width: 768px) 140px, 220px"
                  />
                </div>
              ) : (
                <span className="text-xs sm:text-sm font-extrabold text-[#0B153B] group-hover:text-[#008C95] text-center uppercase tracking-wider transition-colors">
                  {brand.name}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
