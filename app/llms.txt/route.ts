import { NextResponse } from 'next/server';
import { BUSINESS_INFO, SERVICE_AREAS, SERVICE_CATALOG } from '@/lib/business';
import { getSiteUrl, GUIDE_ROUTES } from '@/lib/seo';

export const dynamic = 'force-static';

export async function GET() {
  const baseUrl = getSiteUrl();

  const lines: string[] = [
    `# ${BUSINESS_INFO.name}`,
    '',
    `> ${BUSINESS_INFO.tagline} Verified 24/7 vehicle towing and roadside assistance serving Lake Stevens, Marysville, Everett, Snohomish, Monroe, Arlington, and Granite Falls in Snohomish County, Washington.`,
    '',
    '## Verified Business Facts',
    `- Business Name: ${BUSINESS_INFO.name}`,
    `- Phone: ${BUSINESS_INFO.phoneDisplay}`,
    `- Address: ${BUSINESS_INFO.address}`,
    `- Listed Operating Hours: ${BUSINESS_INFO.hours}`,
    `- Primary Location: ${BUSINESS_INFO.primaryLocation}`,
    `- Coordinates: ${BUSINESS_INFO.coordinates.lat}, ${BUSINESS_INFO.coordinates.lng}`,
    `- Yelp Profile: ${BUSINESS_INFO.yelpUrl}`,
    '- Dispatch Policy: Online intake tools and the Virtual Roadside Assistant organize vehicle and location details. Dispatch availability, pricing, and arrival timing are confirmed directly by phone at +1 (425) 524-8826.',
    '- Life-Safety Notice: In any immediate roadway danger or injury emergency, call 911 first.',
    '',
    '## Core Pages',
    `- [Home](${baseUrl}/)`,
    `- [Towing Services Hub](${baseUrl}/towing-services)`,
    `- [Roadside Assistance Hub](${baseUrl}/roadside-assistance)`,
    `- [Snohomish County Service Areas](${baseUrl}/service-areas)`,
    `- [About ZNT Towing](${baseUrl}/about)`,
    `- [Customer Reviews & Yelp](${baseUrl}/reviews)`,
    `- [Contact & Request Summary Guide](${baseUrl}/contact)`,
    '',
    '## Services',
    ...SERVICE_CATALOG.map(
      (s) => `- [${s.name}](${baseUrl}/services/${s.slug}): ${s.quickAnswer}`
    ),
    '',
    '## Snohomish County Service Locations',
    ...SERVICE_AREAS.map(
      (a) => `- [${a.cityTitle}](${baseUrl}/locations/${a.id}): ${a.quickAnswer}`
    ),
    '',
    '## AEO Guides & Answers',
    ...GUIDE_ROUTES.map((g) => `- [${g.label}](${baseUrl}${g.path})`),
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
