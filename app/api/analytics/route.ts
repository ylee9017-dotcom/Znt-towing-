import { NextRequest, NextResponse } from 'next/server';
import {
  getBusinessSettingsFromFirestore,
  logAnalyticsEventInFirestore,
} from '@/lib/firestoreRest';
import {
  ANALYTICS_EVENT_TYPES,
  AnalyticsEventType,
  sanitizeText,
} from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      eventType?: string;
      pagePath?: string;
      serviceSlug?: string;
    };

    const eventType = body.eventType as AnalyticsEventType;
    if (!ANALYTICS_EVENT_TYPES.includes(eventType)) {
      return NextResponse.json({ error: 'Invalid analytics event type.' }, { status: 400 });
    }

    const settings = await getBusinessSettingsFromFirestore();
    const pagePath = sanitizeText(body.pagePath ?? '/', 120) || '/';
    const serviceSlug = sanitizeText(body.serviceSlug ?? '', 80);
    const eventId = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

    const ok = await logAnalyticsEventInFirestore({
      eventId,
      eventType,
      pagePath,
      serviceSlug,
      isDemo: settings.demoMode,
    });

    return NextResponse.json({ recorded: ok });
  } catch {
    return NextResponse.json({ recorded: false }, { status: 400 });
  }
}
