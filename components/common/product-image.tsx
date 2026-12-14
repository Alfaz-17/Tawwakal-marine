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
        <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10 flex justify-center">
          <span className="inline-flex items-center gap-1 rounded-md bg-[#0B153B]/85 px-2 py-1 text-[9.5px] font-semibold text-white shadow-xs max-w-full">
            <Camera className="w-2.5 h-2.5 text-[#00C4D4] shrink-0" />
            <span className="truncate">Photos on request</span>
          </span>
        </div>
      )}

      {isFallback && showMissingNotice && missingNoticeVariant === "detail" && (
        <div
          className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 z-10 rounded-xl bg-[#0B153B]/92 backdrop-blur-md p-3 sm:p-4 text-white shadow-lg border border-white/15"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#00C4D4] mb-0.5">
                <Camera className="w-3.5 h-3.5 shrink-0" />
                <span>Photos Uploading Soon</span>
              </div>
              <p className="text-[11px] sm:text-xs text-white/85 leading-snug">
                Send a Quick Enquiry for live unit &amp; label photos.
              </p>
            </div>
            {onRequestMissingPhoto && (
              <button
                type="button"
                onClick={onRequestMissingPhoto}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#008C95] hover:bg-[#00767E] text-white text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <span>Request Photos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
