import { NextRequest, NextResponse } from 'next/server';
import {
  updateBookingAsAdmin,
  verifyAuthorizedAdmin,
} from '@/lib/firestoreRest';
import {
  BOOKING_STATUSES,
  BookingStatus,
  FIELD_LIMITS,
  sanitizeText,
} from '@/lib/validation';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ bookingId: string }> }
) {
  const authHeader = req.headers.get('authorization') ?? '';
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!idToken) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const admin = await verifyAuthorizedAdmin(idToken);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 403 });
  }

  const { bookingId } = await context.params;
  if (
    !bookingId ||
    bookingId.length > FIELD_LIMITS.bookingIdMax ||
    !FIELD_LIMITS.idRegex.test(bookingId)
  ) {
    return NextResponse.json({ error: 'Invalid bookingId.' }, { status: 400 });
  }

  let body: {
    status?: string;
    internalNotes?: string;
    calendarEventId?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const status = body.status as BookingStatus;
  if (!BOOKING_STATUSES.includes(status)) {
    return NextResponse.json({ error: 'Invalid booking status.' }, { status: 400 });
  }

  const internalNotes =
    typeof body.internalNotes === 'string'
      ? sanitizeText(body.internalNotes, FIELD_LIMITS.internalNotesMax)
      : undefined;
  const calendarEventId =
    typeof body.calendarEventId === 'string'
      ? sanitizeText(body.calendarEventId, FIELD_LIMITS.calendarEventIdMax)
      : undefined;

  const result = await updateBookingAsAdmin({
    idToken,
    bookingId,
    status,
    internalNotes,
    calendarEventId,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: 'Failed to update booking in Firestore.', details: result.error },
      { status: result.status }
    );
  }

  return NextResponse.json({ updated: true, bookingId, status });
}
