'use client'

// Real-visitor speed data (site backlog item 6, desk-002, t2621).
// Next's built-in reporter (next/web-vitals, no new package, no new vendor)
// hands us Core Web Vitals from each real visit; we send one GA4 event per
// metric through the gtag already loaded in app/layout.tsx.
//
// Event: web_vitals
//   metric_name    LCP | INP | CLS | FCP | TTFB
//   metric_value   ms, rounded (CLS is x1000 so it stays an integer)
//   metric_rating  good | needs-improvement | poor (Google's thresholds)
//   metric_bucket  the value rounded down to a fixed step, as text, so a
//                  weekly 75th percentile can be read from counts per bucket
//                  in the GA4 Data API (GA4 itself has no percentile)
//   page_type      home | shop | product | happy-mail | blog | class | other
//   metric_id      unique per page load, to dedupe
//
// The four GA4 parameters metric_name, metric_rating, metric_bucket and
// page_type have to be registered as event-scoped custom dimensions before
// the Data API can group by them. Not done here: that is an admin change.

import { useReportWebVitals } from 'next/web-vitals'

type Metric = Parameters<Parameters<typeof useReportWebVitals>[0]>[0]

const SENT = new Set(['LCP', 'INP', 'CLS', 'FCP', 'TTFB'])

export function pageType(path: string): string {
  if (path === '/' || path === '') return 'home'
  const parts = path.split('/').filter(Boolean)
  const seg = parts[0] ?? ''
  if (seg === 'shop') return parts.length > 1 ? 'product' : 'shop'
  if (seg === 'happy-mail') return 'happy-mail'
  if (seg === 'blog') return 'blog'
  if (seg === 'class' || seg === 'classes') return 'class'
  return 'other'
}

export function bucket(name: string, value: number): string {
  if (name === 'CLS') {
    // 0.01 steps to 1.00
    const b = Math.min(Math.floor(value * 100) / 100, 1)
    return b >= 1 ? '1.00+' : b.toFixed(2)
  }
  // ms metrics: 100 ms steps to 10 s
  const b = Math.min(Math.floor(value / 100) * 100, 10000)
  return b >= 10000 ? '10000+' : String(b)
}

function send(metric: Metric, tries = 0) {
  if (typeof window === 'undefined') return
  const w = window as any
  if (!w.gtag) {
    // gtag loads afterInteractive; an early metric (TTFB, FCP) can beat it.
    if (tries < 20) setTimeout(() => send(metric, tries + 1), 500)
    return
  }
  try {
    w.gtag('event', 'web_vitals', {
      metric_name: metric.name,
      metric_value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
      metric_rating: metric.rating,
      metric_bucket: bucket(metric.name, metric.value),
      metric_id: metric.id,
      page_type: pageType(window.location.pathname),
      transport_type: 'beacon',
    })
  } catch {}
  if (process.env.NODE_ENV === 'development') {
    console.log('[analytics] web_vitals', metric.name, metric.value, metric.rating)
  }
}

// Module-level, so the hook gets the same function every render and does not
// register a second reporter (Next's docs ask for a stable callback).
function report(metric: Metric) {
  if (SENT.has(metric.name)) send(metric)
}

export default function WebVitalsReporter() {
  useReportWebVitals(report)
  return null
}
