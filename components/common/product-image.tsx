"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import {
  PRODUCT_PLACEHOLDER_IMAGE,
  isNextImageOptimizable,
  resolveProductImage,
} from "@/lib/product-image";

export interface ProductImageProps extends Omit<ImageProps, "src" | "onError"> {
  src?: string | null;
  fallbackSrc?: string;
  fallbackClassName?: string;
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
  ...rest
}: ProductImageProps) {
  const primarySrc = resolveProductImage(src, fallbackSrc);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const hasError = primarySrc !== fallbackSrc && failedSrc === primarySrc;
  const activeSrc = hasError ? fallbackSrc : primarySrc;
  const isFallback = activeSrc === fallbackSrc;
  const shouldBypassOptimizer = unoptimized ?? !isNextImageOptimizable(activeSrc);

  return (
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
  );
}
