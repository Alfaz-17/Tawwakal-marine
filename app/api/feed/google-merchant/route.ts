import { NextResponse } from 'next/server'

// Storefront pricing is quote-only (no fixed public prices displayed or exported).
export async function GET() {
  const baseUrl = 'https://tawwakalautomation.com'
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Tawwakal Automation - Marine &amp; Industrial Equipment</title>
    <link>${baseUrl}</link>
    <description>Quote-only B2B stockist catalog. Submit an enquiry on any product page for availability and commercial quotation.</description>
  </channel>
</rss>`

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
