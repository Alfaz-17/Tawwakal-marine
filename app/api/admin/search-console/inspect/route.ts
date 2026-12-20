import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getSearchConsoleAccessToken } from '@/lib/search-console-auth';

export async function POST(request: Request) {
  if (!await getSession()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  let body: any;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const urls = Array.isArray(body.urls) ? body.urls.slice(0, 10) : [];
  if (!urls.length || urls.some((url: any) => typeof url !== 'string' || !/^https:\/\/tawwakalautomation\.com\//i.test(url))) {
    return NextResponse.json({ error: 'Provide up to 10 product URLs from tawwakalautomation.com.' }, { status: 400 });
  }
  try {
    const { accessToken, propertyUrl } = await getSearchConsoleAccessToken();
    const results = [];
    for (const inspectionUrl of urls) {
      const response = await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
        method: 'POST', headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ inspectionUrl, siteUrl: propertyUrl, languageCode: 'en-US' }),
        signal: AbortSignal.timeout(20000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message || 'Google URL inspection failed.');
      const result = data.inspectionResult || {};
      const index = result.indexStatusResult || {};
      const rich = result.richResultsResult || {};
      results.push({ url: inspectionUrl, verdict: index.verdict || 'UNKNOWN', coverageState: index.coverageState || '', indexingState: index.indexingState || '', robotsTxtState: index.robotsTxtState || '', pageFetchState: index.pageFetchState || '', lastCrawlTime: index.lastCrawlTime || null, richResultsVerdict: rich.verdict || 'UNKNOWN', detectedItems: rich.detectedItems || [] });
    }

    const perfResponse = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(propertyUrl)}/searchAnalytics/query`, {
      method: 'POST', headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ startDate: new Date(Date.now() - 28 * 86400000).toISOString().slice(0, 10), endDate: new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10), dimensions: ['page'], dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'includingRegex', expression: urls.map((u: string) => u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') }] }], rowLimit: 100 }),
      signal: AbortSignal.timeout(20000),
    });
    const perfData = perfResponse.ok ? await perfResponse.json() : {};
    return NextResponse.json({ results, performance: perfData.rows || [], performanceWindowDays: 28, dataThrough: new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10) });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Search Console inspection failed.' }, { status: 502 });
  }
}
