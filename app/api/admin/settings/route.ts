import { NextRequest, NextResponse } from 'next/server';
import {
  BusinessSettings,
  getDefaultEnabledServices,
  SERVICE_CATALOG,
} from '@/lib/business';
import {
  updateBusinessSettingsAsAdmin,
  verifyAuthorizedAdmin,
} from '@/lib/firestoreRest';
import { sanitizeText } from '@/lib/validation';

export async function PATCH(req: NextRequest) {
  const authHeader = req.headers.get('authorization') ?? '';
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!idToken) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const admin = await verifyAuthorizedAdmin(idToken);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 403 });
  }

  let body: Partial<BusinessSettings>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const defaultMap = getDefaultEnabledServices();
  const nextEnabled: Record<string, boolean> = { ...defaultMap };
  if (body.enabledServices && typeof body.enabledServices === 'object') {
    for (const s of SERVICE_CATALOG) {
      if (typeof body.enabledServices[s.slug] === 'boolean') {
        nextEnabled[s.slug] = body.enabledServices[s.slug];
      }
    }
  }

  const nextSettings: BusinessSettings = {
    demoMode: typeof body.demoMode === 'boolean' ? body.demoMode : true,
    emailNotificationsEnabled: Boolean(body.emailNotificationsEnabled),
    emailProviderStatus:
      sanitizeText(body.emailProviderStatus ?? '', 120) ||
      'Not configured (connect RESEND_API_KEY & OWNER_NOTIFICATION_EMAIL)',
    enabledServices: nextEnabled,
  };

  const result = await updateBusinessSettingsAsAdmin({
    idToken,
    settings: nextSettings,
    updatedBy: admin.email,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: 'Failed to update business settings.', details: result.error },
      { status: result.status }
    );
  }

  return NextResponse.json({ settings: nextSettings });
}
