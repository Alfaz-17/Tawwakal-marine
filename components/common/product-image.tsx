"use client";

import { useEffect, useState } from "react";
import Image, { type ImageProps } from "next/image";
import { Camera, ArrowRight } from "lucide-react";
import {
  PRODUCT_PLACEHOLDER_IMAGE,
  isNextImageOptimizable,
  resolveProductImage,
} from "@/lib/product-image";

export interface ProductImageProps extends Omit<ImageProps, "src" | "onError"> {
  src?: string | null;
  fallbackSrc?: string;
  fallbackClassName?: string;
  showMissingNotice?: boolean;
  missingNoticeVariant?: "card" | "detail";
  onRequestMissingPhoto?: () => void;
  onFallbackChange?: (isFallback: boolean) => void;
}

/**
 * Renders a product image with automatic fallback to the branded Tawwakal Automation
 * placeholder whenever the image is missing, invalid, or fails to load.
 */
export function ProductImage({
  src,
  alt,
  fallbackSrc = PRODUCT_PLACEHOLDER_IMAGE,
  className,
  fallbackClassName,
  unoptimized,
  showMissingNotice = false,
  missingNoticeVariant = "card",
  onRequestMissingPhoto,
  onFallbackChange,
  ...rest
}: ProductImageProps) {
  const primarySrc = resolveProductImage(src, fallbackSrc);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const hasError = primarySrc !== fallbackSrc && failedSrc === primarySrc;
  const activeSrc = hasError ? fallbackSrc : primarySrc;
  const isFallback = activeSrc === fallbackSrc;
  const shouldBypassOptimizer = unoptimized ?? !isNextImageOptimizable(activeSrc);

  useEffect(() => {
    onFallbackChange?.(isFallback);
  }, [isFallback, onFallbackChange]);

  return (
    <>
      <Image
        {...rest}
        src={activeSrc}
        alt={alt}
        unoptimized={shouldBypassOptimizer}
        className={isFallback && fallbackClassName ? fallbackClassName : className}
        onError={() => {
          if (!isFallback) {
            setFailedSrc(primarySrc);
          }
        }}
      />

      {isFallback && showMissingNotice && missingNoticeVariant === "card" && (
        <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10 rounded-lg bg-[#061D45]/90 backdrop-blur-xs px-2.5 py-1.5 text-center shadow-xs border border-white/15">
          <p className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-white flex items-center justify-center gap-1">
            <Camera className="w-3 h-3 text-[#0095A8] shrink-0" />
            <span className="truncate">Photos Uploading Soon</span>
          </p>
          <p className="text-[9px] text-white/80 truncate">
            Enquire for Live Pics &amp; Quote
          </p>
        </div>
      )}

      {isFallback && showMissingNotice && missingNoticeVariant === "detail" && (
        <div
          className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 z-10 rounded-xl bg-[#061D45]/92 backdrop-blur-md p-3.5 sm:p-4 text-white shadow-lg border border-white/15"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#00C4D4] mb-0.5">
                <Camera className="w-3.5 h-3.5 shrink-0" />
                <span>Product Photos Uploading Soon</span>
              </div>
              <p className="text-[11px] sm:text-xs text-white/85 leading-snug">
                Submit a quick enquiry for live chassis &amp; nameplate photos plus pricing.
              </p>
            </div>
            {onRequestMissingPhoto && (
              <button
                type="button"
                onClick={onRequestMissingPhoto}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0095A8] hover:bg-[#007D8D] text-white text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <span>Enquire for Pics &amp; Quote</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
