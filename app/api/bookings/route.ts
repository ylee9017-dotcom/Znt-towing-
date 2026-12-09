import { NextRequest, NextResponse } from 'next/server';
import {
  formatBusinessDateTime,
  generateBookingId,
} from '@/lib/business';
import {
  createBookingAtomicInFirestore,
  getBusinessSettingsFromFirestore,
  logAnalyticsEventInFirestore,
  upsertChatSessionInFirestore,
} from '@/lib/firestoreRest';
import { dispatchOwnerBookingNotification } from '@/lib/notifications';
import {
  BookingInput,
  FIELD_LIMITS,
  validateBookingPayload,
} from '@/lib/validation';

export async function POST(req: NextRequest) {
  let body: Partial<BookingInput>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const settings = await getBusinessSettingsFromFirestore();
  const validation = validateBookingPayload(body, settings.enabledServices);

  if (!validation.valid) {
    return NextResponse.json(
      { error: 'Validation failed.', fields: validation.errors },
      { status: 400 }
    );
  }

  const bookingId = generateBookingId(new Date());
  const isDemo = settings.demoMode;

  void logAnalyticsEventInFirestore({
    eventId: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    eventType: 'booking_submission',
    pagePath: validation.data.source === 'ai_chatbot' ? '/chatbot' : '/contact',
    serviceSlug: validation.data.service,
    isDemo,
  });

  const dbResult = await createBookingAtomicInFirestore({
    bookingId,
    input: validation.data,
    isDemo,
  });

  if (!dbResult.ok) {
    return NextResponse.json(
      {
        error:
          'We could not save your booking request right now. Please call +1 (425) 524-8826 directly for assistance.',
        details: dbResult.error,
      },
      { status: 502 }
    );
  }

  if (
    validation.data.chatSessionId &&
    FIELD_LIMITS.idRegex.test(validation.data.chatSessionId)
  ) {
    const rawToken =
      typeof (body as { sessionToken?: unknown }).sessionToken === 'string'
        ? (body as { sessionToken: string }).sessionToken
        : validation.data.chatSessionId;
    const safeToken = FIELD_LIMITS.idRegex.test(rawToken)
      ? rawToken
      : validation.data.chatSessionId;

    void upsertChatSessionInFirestore({
      sessionId: validation.data.chatSessionId,
      sessionToken: safeToken,
      intent: validation.data.service,
      isEmergency: validation.data.service.toLowerCase().includes('emergency'),
      bookingId,
      summary: `Booked ${validation.data.service} for ${validation.data.vehicleYear} ${validation.data.vehicleMake} ${validation.data.vehicleModel} at ${validation.data.pickupAddress}.`,
      messages: [
        {
          role: 'system',
          text: `Booking ${bookingId} created via confirmed summary.`,
          timestamp: new Date().toISOString(),
        },
      ],
      isDemo,
    });
  }

  void logAnalyticsEventInFirestore({
    eventId: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    eventType: 'booking_success',
    pagePath: validation.data.source === 'ai_chatbot' ? '/chatbot' : '/contact',
    serviceSlug: validation.data.service,
    isDemo,
  });

  const notification = await dispatchOwnerBookingNotification({
    bookingId,
    booking: validation.data,
    isDemo,
  });

  return NextResponse.json(
    {
      bookingId,
      status: 'pending',
      isDemo,
      createdAtPacific: formatBusinessDateTime(new Date()),
      notice:
        'Your request has been saved as PENDING. This is not a confirmed dispatch until ZNT Towing reviews and confirms it with you.',
      notification,
    },
    { status: 201 }
  );
}
