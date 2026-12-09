import { NextResponse } from 'next/server';
import { getBusinessSettingsFromFirestore } from '@/lib/firestoreRest';

export async function GET() {
  try {
    const settings = await getBusinessSettingsFromFirestore();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error('Failed to load business settings:', err);
    return NextResponse.json(
      { error: 'Unable to load business settings.' },
      { status: 500 }
    );
  }
}
