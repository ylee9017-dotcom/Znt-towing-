import { NextRequest, NextResponse } from 'next/server';
import { formatBusinessDateTime } from '@/lib/business';
import { getBookingStatusFromFirestore } from '@/lib/firestoreRest';
import { FIELD_LIMITS } from '@/lib/validation';

export async function GET(req: NextRequest) {
  const bookingId = req.nextUrl.searchParams.get('bookingId')?.trim() ?? '';

  if (
    bookingId.length < FIELD_LIMITS.bookingIdMin ||
    bookingId.length > FIELD_LIMITS.bookingIdMax ||
    !FIELD_LIMITS.idRegex.test(bookingId)
  ) {
    return NextResponse.json(
      { error: 'Please enter a valid booking reference ID (e.g., ZNT-20261208-XXXXXX).' },
      { status: 400 }
    );
  }

  try {
    const statusRecord = await getBookingStatusFromFirestore(bookingId);
    if (!statusRecord) {
      return NextResponse.json(
        { error: `No booking request found for reference ${bookingId}.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      booking: {
        ...statusRecord,
        createdAtPacific: formatBusinessDateTime(statusRecord.createdAt),
        updatedAtPacific: formatBusinessDateTime(statusRecord.updatedAt),
      },
    });
  } catch (err) {
    console.error('Status lookup error:', err);
    return NextResponse.json(
      { error: 'Unable to check booking status right now.' },
      { status: 500 }
    );
  }
}
