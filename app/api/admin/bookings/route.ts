import { NextRequest, NextResponse } from 'next/server';
import {
  formatBusinessDateTime,
  generateBookingId,
  getBusinessTodayIso,
} from '@/lib/business';
import {
  BookingRecord,
  createBookingAtomicInFirestore,
  getBusinessSettingsFromFirestore,
  listCollectionAsAdmin,
  updateBookingAsAdmin,
  verifyAuthorizedAdmin,
} from '@/lib/firestoreRest';
import { BookingStatus } from '@/lib/validation';

function extractBearerToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) return '';
  return authHeader.slice(7).trim();
}

interface ChatSessionRecord extends Record<string, unknown> {
  sessionId: string;
  intent: string;
  isEmergency: boolean;
  bookingId: string;
  summary: string;
  messages: Array<{ role: string; text: string; timestamp: string }>;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AnalyticsEventRecord extends Record<string, unknown> {
  eventId: string;
  eventType: string;
  pagePath: string;
  serviceSlug: string;
  isDemo: boolean;
  createdAt: string;
}

export async function GET(req: NextRequest) {
  const idToken = extractBearerToken(req);
  if (!idToken) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const admin = await verifyAuthorizedAdmin(idToken);
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized: account is not an approved ZNT Towing administrator.' },
      { status: 403 }
    );
  }

  try {
    const [bookings, chatSessions, analyticsEvents, settings] = await Promise.all([
      listCollectionAsAdmin<BookingRecord>({ idToken, collectionName: 'bookings', pageSize: 200 }),
      listCollectionAsAdmin<ChatSessionRecord>({
        idToken,
        collectionName: 'chat_sessions',
        pageSize: 200,
      }),
      listCollectionAsAdmin<AnalyticsEventRecord>({
        idToken,
        collectionName: 'analytics_events',
        pageSize: 200,
      }),
      getBusinessSettingsFromFirestore(),
    ]);

    const sortedBookings = [...bookings]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((b) => ({
        ...b,
        createdAtPacific: formatBusinessDateTime(b.createdAt),
        updatedAtPacific: formatBusinessDateTime(b.updatedAt),
      }));

    const countsByType: Record<string, number> = {
      homepage_visit: 0,
      service_page_view: 0,
      call_click: 0,
      chatbot_open: 0,
      chatbot_conversation: 0,
      booking_form_start: 0,
      booking_submission: 0,
      booking_success: 0,
    };
    for (const evt of analyticsEvents) {
      if (evt.eventType in countsByType) {
        countsByType[evt.eventType] += 1;
      }
    }

    const engagementDenominator =
      countsByType.chatbot_conversation + countsByType.booking_form_start;
    const conversionRate =
      engagementDenominator > 0
        ? Math.round((countsByType.booking_success / engagementDenominator) * 1000) / 10
        : 0;

    return NextResponse.json({
      admin: {
        uid: admin.uid,
        email: admin.email,
        displayName: admin.displayName ?? admin.email,
      },
      bookings: sortedBookings,
      chatSessions,
      analytics: {
        counts: countsByType,
        conversionRate,
        totalEvents: analyticsEvents.length,
      },
      settings,
    });
  } catch (err) {
    console.error('Admin GET bookings error:', err);
    return NextResponse.json(
      { error: 'Failed to retrieve admin dashboard data from Firestore.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const idToken = extractBearerToken(req);
  if (!idToken) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const admin = await verifyAuthorizedAdmin(idToken);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 403 });
  }

  let action = '';
  try {
    const body = (await req.json()) as { action?: string };
    action = body.action ?? '';
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (action !== 'seed_demo_records') {
    return NextResponse.json({ error: 'Unsupported admin action.' }, { status: 400 });
  }

  const today = getBusinessTodayIso(new Date());
  const samples: Array<{
    customerName: string;
    phone: string;
    service: string;
    vehicleMake: string;
    vehicleModel: string;
    vehicleYear: string;
    vehicleType: string;
    pickupAddress: string;
    destination: string;
    preferredDate: string;
    preferredTime: string;
    problemDescription: string;
    status: BookingStatus;
    notes: string;
  }> = [
    {
      customerName: 'Alex Mercer (Sample)',
      phone: '(425) 555-0114',
      service: 'Emergency Towing',
      vehicleMake: 'Subaru',
      vehicleModel: 'Forester',
      vehicleYear: '2020',
      vehicleType: 'SUV / Crossover',
      pickupAddress: 'SR 9 & Lundeen Pkwy, Lake Stevens, WA',
      destination: 'Snohomish Valley Automotive, Snohomish, WA',
      preferredDate: today,
      preferredTime: '17:15',
      problemDescription: '[DEMO SAMPLE] Alternator warning light followed by engine stall on shoulder.',
      status: 'pending',
      notes: 'Fictional demonstration sample record for workflow preview.',
    },
    {
      customerName: 'Priya Nair (Sample)',
      phone: '(425) 555-0168',
      service: 'Jump-Start Assistance',
      vehicleMake: 'Honda',
      vehicleModel: 'CR-V',
      vehicleYear: '2022',
      vehicleType: 'SUV / Crossover',
      pickupAddress: 'Frontier Village Shopping Center, Lake Stevens, WA',
      destination: '',
      preferredDate: today,
      preferredTime: '14:30',
      problemDescription: '[DEMO SAMPLE] Battery drained after leaving hazard lights on.',
      status: 'confirmed',
      notes: 'Fictional demonstration sample record — confirmed status preview.',
    },
    {
      customerName: 'Marcus Vance (Sample)',
      phone: '(425) 555-0182',
      service: 'Vehicle Transport',
      vehicleMake: 'Ford',
      vehicleModel: 'F-150',
      vehicleYear: '2018',
      vehicleType: 'Pickup Truck',
      pickupAddress: 'State Ave & 4th St, Marysville, WA',
      destination: 'Everett Service Center, Everett, WA',
      preferredDate: today,
      preferredTime: '10:00',
      problemDescription: '[DEMO SAMPLE] Scheduled flatbed transfer for brake line service.',
      status: 'completed',
      notes: 'Fictional demonstration sample record — completed status preview.',
    },
  ];

  const createdIds: string[] = [];
  for (const sample of samples) {
    const bookingId = generateBookingId(new Date());
    const createRes = await createBookingAtomicInFirestore({
      bookingId,
      isDemo: true,
      input: {
        customerName: sample.customerName,
        phone: sample.phone,
        service: sample.service,
        vehicleMake: sample.vehicleMake,
        vehicleModel: sample.vehicleModel,
        vehicleYear: sample.vehicleYear,
        vehicleType: sample.vehicleType,
        pickupAddress: sample.pickupAddress,
        destination: sample.destination,
        preferredDate: sample.preferredDate,
        preferredTime: sample.preferredTime,
        problemDescription: sample.problemDescription,
        chatSessionId: '',
        source: 'web_form',
      },
    });
    if (createRes.ok) {
      createdIds.push(bookingId);
      await updateBookingAsAdmin({
        idToken,
        bookingId,
        status: sample.status,
        internalNotes: sample.notes,
      });
    }
  }

  return NextResponse.json({
    seededCount: createdIds.length,
    bookingIds: createdIds,
  });
}
