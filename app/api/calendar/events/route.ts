import { NextRequest, NextResponse } from 'next/server';
import { BUSINESS_INFO } from '@/lib/business';
import { verifyAuthorizedAdmin } from '@/lib/firestoreRest';
import { sanitizeText } from '@/lib/validation';

export async function GET(req: NextRequest) {
  const oauthToken = req.headers.get('authorization') ?? '';
  const firebaseToken = req.headers.get('x-firebase-id-token') ?? '';

  if (!oauthToken.startsWith('Bearer ') || !firebaseToken) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const admin = await verifyAuthorizedAdmin(firebaseToken);
  if (!admin) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  const timeMin = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=12&orderBy=startTime&singleEvents=true&timeMin=${encodeURIComponent(
    timeMin
  )}`;

  const res = await fetch(url, {
    headers: { Authorization: oauthToken },
    cache: 'no-store',
  });

  const data = await res.json();
  if (!res.ok) {
    return NextResponse.json(
      { error: data?.error?.message || 'Failed to read Google Calendar events.' },
      { status: res.status }
    );
  }

  return NextResponse.json({ events: data.items ?? [] });
}

export async function POST(req: NextRequest) {
  const oauthToken = req.headers.get('authorization') ?? '';
  const firebaseToken = req.headers.get('x-firebase-id-token') ?? '';

  if (!oauthToken.startsWith('Bearer ') || !firebaseToken) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const admin = await verifyAuthorizedAdmin(firebaseToken);
  if (!admin) {
    return NextResponse.json({ error: 'Admin authorization required.' }, { status: 403 });
  }

  let body: {
    bookingId?: string;
    customerName?: string;
    phone?: string;
    service?: string;
    pickupAddress?: string;
    destination?: string;
    preferredDate?: string;
    preferredTime?: string;
    problemDescription?: string;
    isDemo?: boolean;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const bookingId = sanitizeText(body.bookingId, 64);
  const service = sanitizeText(body.service, 80);
  const customerName = sanitizeText(body.customerName, 120);
  const pickupAddress = sanitizeText(body.pickupAddress, 240);
  const preferredDate = sanitizeText(body.preferredDate, 20);
  const preferredTime = sanitizeText(body.preferredTime, 20);

  if (!bookingId || !service || !customerName || !pickupAddress) {
    return NextResponse.json({ error: 'Missing required event details.' }, { status: 400 });
  }

  // Construct start/end ISO strings in America/Los_Angeles
  const datePart = /^\d{4}-\d{2}-\d{2}$/.test(preferredDate)
    ? preferredDate
    : new Intl.DateTimeFormat('en-CA', {
        timeZone: BUSINESS_INFO.timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date());

  const timeMatch = preferredTime.match(/^(\d{1,2}):(\d{2})$/);
  const startHour = timeMatch ? Number(timeMatch[1]) : 9;
  const startMin = timeMatch ? Number(timeMatch[2]) : 0;
  const pad = (n: number) => String(n).padStart(2, '0');
  const startLocal = `${datePart}T${pad(Math.min(Math.max(startHour, 0), 23))}:${pad(
    Math.min(Math.max(startMin, 0), 59)
  )}:00`;
  const endHour = (startHour + 1) % 24;
  const endLocal = `${datePart}T${pad(endHour)}:${pad(Math.min(Math.max(startMin, 0), 59))}:00`;

  const eventPayload = {
    summary: `${body.isDemo ? '[DEMO] ' : ''}ZNT Towing — ${service} (${bookingId})`,
    location: pickupAddress,
    description: [
      `Booking Reference: ${bookingId}`,
      `Customer: ${customerName}`,
      `Phone: ${sanitizeText(body.phone, 40)}`,
      `Service: ${service}`,
      `Pickup: ${pickupAddress}`,
      `Destination: ${sanitizeText(body.destination, 240) || 'N/A (Roadside)'}`,
      `Notes: ${sanitizeText(body.problemDescription, 1000)}`,
      body.isDemo ? '\n[Created in Demo Mode]' : '',
    ].join('\n'),
    start: {
      dateTime: startLocal,
      timeZone: BUSINESS_INFO.timezone,
    },
    end: {
      dateTime: endLocal,
      timeZone: BUSINESS_INFO.timezone,
    },
  };

  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    {
      method: 'POST',
      headers: {
        Authorization: oauthToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventPayload),
    }
  );

  const data = await res.json();
  if (!res.ok) {
    return NextResponse.json(
      { error: data?.error?.message || 'Failed to create Google Calendar event.' },
      { status: res.status }
    );
  }

  return NextResponse.json({
    eventId: data.id,
    htmlLink: data.htmlLink,
    summary: data.summary,
  });
}
