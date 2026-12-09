import firebaseConfig from '../firebase-applet-config.json';
import {
  BusinessSettings,
  getDefaultBusinessSettings,
  getDefaultEnabledServices,
} from './business';
import {
  AnalyticsEventType,
  BookingStatus,
  ValidatedBookingInput,
} from './validation';

const PROJECT_ID = firebaseConfig.projectId;
const DATABASE_ID =
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId ||
  'ai-studio-ce731567-d7e7-4a65-a090-264631c16da2';
const API_KEY = firebaseConfig.apiKey;
const BASE_DOC_PATH = `projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents`;
const FIRESTORE_BASE_URL = `https://firestore.googleapis.com/v1/${BASE_DOC_PATH}`;

export const BOOTSTRAPPED_ADMIN_EMAIL = 'ylee9017@gmail.com';

type FirestoreValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { timestampValue: string }
  | { nullValue: null }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } };

export function toFirestoreValue(val: unknown): FirestoreValue {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === 'string') {
    return { stringValue: val };
  }
  if (typeof val === 'boolean') {
    return { booleanValue: val };
  }
  if (typeof val === 'number') {
    if (Number.isInteger(val)) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (val instanceof Date) {
    return { timestampValue: val.toISOString() };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map((item) => toFirestoreValue(item)),
      },
    };
  }
  if (typeof val === 'object') {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export function fromFirestoreValue(val: FirestoreValue | undefined): unknown {
  if (!val) return null;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return val.doubleValue;
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue.values ?? []).map((v) => fromFirestoreValue(v));
  }
  if ('mapValue' in val) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields ?? {})) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

export function fromFirestoreDocument<T>(doc: {
  name?: string;
  fields?: Record<string, FirestoreValue>;
}): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(doc.fields ?? {})) {
    out[k] = fromFirestoreValue(v);
  }
  return out as T;
}

function toFieldsMap(obj: Record<string, unknown>): Record<string, FirestoreValue> {
  const fields: Record<string, FirestoreValue> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  return fields;
}

export interface BookingRecord extends ValidatedBookingInput {
  bookingId: string;
  status: BookingStatus;
  isDemo: boolean;
  internalNotes?: string;
  calendarEventId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingStatusRecord {
  bookingId: string;
  status: BookingStatus;
  service: string;
  preferredDate: string;
  preferredTime: string;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function createBookingAtomicInFirestore(params: {
  bookingId: string;
  input: ValidatedBookingInput;
  isDemo: boolean;
}): Promise<{ ok: true; bookingId: string } | { ok: false; error: string }> {
  const { bookingId, input, isDemo } = params;
  const bookingDocPath = `${BASE_DOC_PATH}/bookings/${bookingId}`;
  const statusDocPath = `${BASE_DOC_PATH}/booking_status_lookup/${bookingId}`;

  const bookingFields = toFieldsMap({
    bookingId,
    customerName: input.customerName,
    phone: input.phone,
    service: input.service,
    vehicleMake: input.vehicleMake,
    vehicleModel: input.vehicleModel,
    vehicleYear: input.vehicleYear,
    vehicleType: input.vehicleType,
    pickupAddress: input.pickupAddress,
    destination: input.destination,
    preferredDate: input.preferredDate,
    preferredTime: input.preferredTime,
    problemDescription: input.problemDescription,
    chatSessionId: input.chatSessionId,
    status: 'pending',
    source: input.source,
    isDemo,
  });

  const statusFields = toFieldsMap({
    bookingId,
    status: 'pending',
    service: input.service,
    preferredDate: input.preferredDate,
    preferredTime: input.preferredTime,
    isDemo,
  });

  const commitUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents:commit?key=${API_KEY}`;

  const res = await fetch(commitUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [
        {
          currentDocument: { exists: false },
          update: {
            name: statusDocPath,
            fields: statusFields,
          },
          updateTransforms: [
            { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
            { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
          ],
        },
        {
          currentDocument: { exists: false },
          update: {
            name: bookingDocPath,
            fields: bookingFields,
          },
          updateTransforms: [
            { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
            { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error('Firestore commit booking failed:', res.status, text);
    return {
      ok: false,
      error: `Firestore rejected booking creation (${res.status}).`,
    };
  }

  return { ok: true, bookingId };
}

export async function getBookingStatusFromFirestore(
  bookingId: string
): Promise<BookingStatusRecord | null> {
  const safeId = encodeURIComponent(bookingId);
  const url = `${FIRESTORE_BASE_URL}/booking_status_lookup/${safeId}?key=${API_KEY}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Status lookup failed (${res.status}): ${text}`);
  }
  const json = await res.json();
  return fromFirestoreDocument<BookingStatusRecord>(json);
}

export async function getBusinessSettingsFromFirestore(): Promise<BusinessSettings> {
  const defaults = getDefaultBusinessSettings();
  try {
    const url = `${FIRESTORE_BASE_URL}/business_settings/public?key=${API_KEY}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return defaults;
    const json = await res.json();
    const docData = fromFirestoreDocument<Partial<BusinessSettings>>(json);
    return {
      demoMode: typeof docData.demoMode === 'boolean' ? docData.demoMode : defaults.demoMode,
      emailNotificationsEnabled:
        typeof docData.emailNotificationsEnabled === 'boolean'
          ? docData.emailNotificationsEnabled
          : defaults.emailNotificationsEnabled,
      emailProviderStatus:
        typeof docData.emailProviderStatus === 'string'
          ? docData.emailProviderStatus
          : defaults.emailProviderStatus,
      enabledServices: {
        ...getDefaultEnabledServices(),
        ...(docData.enabledServices ?? {}),
      },
      updatedBy: docData.updatedBy,
      updatedAt: docData.updatedAt,
    };
  } catch {
    return defaults;
  }
}

export async function upsertChatSessionInFirestore(params: {
  sessionId: string;
  sessionToken: string;
  intent: string;
  isEmergency: boolean;
  bookingId: string;
  summary: string;
  messages: Array<{ role: string; text: string; timestamp: string }>;
  isDemo: boolean;
}): Promise<boolean> {
  const boundedMessages = params.messages.slice(-60).map((m) => ({
    role: m.role.slice(0, 20),
    text: m.text.slice(0, 1500),
    timestamp: m.timestamp.slice(0, 40),
  }));

  const docPath = `${BASE_DOC_PATH}/chat_sessions/${params.sessionId}`;
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents:commit?key=${API_KEY}`;

  // Check if doc exists? We can try commit with exists: false first; if ALREADY_EXISTS, patch update.
  const createFields = toFieldsMap({
    sessionId: params.sessionId,
    sessionToken: params.sessionToken,
    intent: params.intent.slice(0, 64),
    isEmergency: params.isEmergency,
    bookingId: params.bookingId.slice(0, 64),
    summary: params.summary.slice(0, 2000),
    messages: boundedMessages,
    isDemo: params.isDemo,
  });

  const createRes = await fetch(commitUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [
        {
          currentDocument: { exists: false },
          update: {
            name: docPath,
            fields: createFields,
          },
          updateTransforms: [
            { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
            { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
          ],
        },
      ],
    }),
  });

  if (createRes.ok) return true;

  // Try updating existing session matching sessionToken
  const updateFields = toFieldsMap({
    intent: params.intent.slice(0, 64),
    isEmergency: params.isEmergency,
    bookingId: params.bookingId.slice(0, 64),
    summary: params.summary.slice(0, 2000),
    messages: boundedMessages,
  });

  const updateRes = await fetch(commitUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [
        {
          currentDocument: { exists: true },
          update: {
            name: docPath,
            fields: updateFields,
          },
          updateMask: {
            fieldPaths: ['intent', 'isEmergency', 'bookingId', 'summary', 'messages'],
          },
          updateTransforms: [
            { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
          ],
        },
      ],
    }),
  });

  if (!updateRes.ok) {
    console.warn('Chat session upsert skipped/failed:', updateRes.status);
    return false;
  }
  return true;
}

export async function logAnalyticsEventInFirestore(params: {
  eventId: string;
  eventType: AnalyticsEventType;
  pagePath: string;
  serviceSlug: string;
  isDemo: boolean;
}): Promise<boolean> {
  const docPath = `${BASE_DOC_PATH}/analytics_events/${params.eventId}`;
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents:commit?key=${API_KEY}`;

  const fields = toFieldsMap({
    eventId: params.eventId.slice(0, 128),
    eventType: params.eventType,
    pagePath: params.pagePath.slice(0, 120),
    serviceSlug: params.serviceSlug.slice(0, 80),
    isDemo: params.isDemo,
  });

  const res = await fetch(commitUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      writes: [
        {
          currentDocument: { exists: false },
          update: { name: docPath, fields },
          updateTransforms: [
            { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
          ],
        },
      ],
    }),
  });

  return res.ok;
}

export interface VerifiedAuthUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName?: string;
}

export async function verifyFirebaseIdToken(
  idToken: string
): Promise<VerifiedAuthUser | null> {
  if (!idToken || idToken.length < 20) return null;
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
      cache: 'no-store',
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const user = data?.users?.[0];
  if (!user || !user.localId || !user.email) return null;
  return {
    uid: user.localId,
    email: user.email,
    emailVerified: Boolean(user.emailVerified),
    displayName: user.displayName,
  };
}

export async function verifyAuthorizedAdmin(
  idToken: string
): Promise<VerifiedAuthUser | null> {
  const user = await verifyFirebaseIdToken(idToken);
  if (!user || !user.emailVerified) return null;
  if (user.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return user;
  }
  // Check admin_users/{uid} via Firestore REST using the caller's Bearer token
  const url = `${FIRESTORE_BASE_URL}/admin_users/${encodeURIComponent(user.uid)}?key=${API_KEY}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${idToken}` },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const doc = await res.json();
  const data = fromFirestoreDocument<{ active?: boolean }>(doc);
  return data.active === true ? user : null;
}

export async function listCollectionAsAdmin<T>(params: {
  idToken: string;
  collectionName: string;
  pageSize?: number;
}): Promise<T[]> {
  const size = Math.min(Math.max(params.pageSize ?? 100, 1), 200);
  const url = `${FIRESTORE_BASE_URL}/${params.collectionName}?pageSize=${size}&key=${API_KEY}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${params.idToken}` },
    cache: 'no-store',
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Admin list ${params.collectionName} failed (${res.status}): ${errText}`);
  }
  const data = await res.json();
  const docs = Array.isArray(data.documents) ? data.documents : [];
  return docs.map((d: { name?: string; fields?: Record<string, FirestoreValue> }) =>
    fromFirestoreDocument<T>(d)
  );
}

export async function updateBookingAsAdmin(params: {
  idToken: string;
  bookingId: string;
  status: BookingStatus;
  internalNotes?: string;
  calendarEventId?: string;
}): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const bookingPath = `${BASE_DOC_PATH}/bookings/${params.bookingId}`;
  const statusPath = `${BASE_DOC_PATH}/booking_status_lookup/${params.bookingId}`;

  const bookingUpdates: Record<string, unknown> = { status: params.status };
  const bookingMask = ['status'];
  if (typeof params.internalNotes === 'string') {
    bookingUpdates.internalNotes = params.internalNotes.slice(0, 2000);
    bookingMask.push('internalNotes');
  }
  if (typeof params.calendarEventId === 'string') {
    bookingUpdates.calendarEventId = params.calendarEventId.slice(0, 256);
    bookingMask.push('calendarEventId');
  }

  const commitUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents:commit?key=${API_KEY}`;
  const res = await fetch(commitUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.idToken}`,
    },
    body: JSON.stringify({
      writes: [
        {
          currentDocument: { exists: true },
          update: {
            name: bookingPath,
            fields: toFieldsMap(bookingUpdates),
          },
          updateMask: { fieldPaths: bookingMask },
          updateTransforms: [
            { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
          ],
        },
        {
          currentDocument: { exists: true },
          update: {
            name: statusPath,
            fields: toFieldsMap({ status: params.status }),
          },
          updateMask: { fieldPaths: ['status'] },
          updateTransforms: [
            { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    return { ok: false, status: res.status, error: errText };
  }
  return { ok: true };
}

export async function updateBusinessSettingsAsAdmin(params: {
  idToken: string;
  settings: BusinessSettings;
  updatedBy: string;
}): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const docPath = `${BASE_DOC_PATH}/business_settings/public`;
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents:commit?key=${API_KEY}`;

  const fields = toFieldsMap({
    demoMode: params.settings.demoMode,
    emailNotificationsEnabled: params.settings.emailNotificationsEnabled,
    emailProviderStatus: params.settings.emailProviderStatus.slice(0, 120),
    enabledServices: params.settings.enabledServices,
    updatedBy: params.updatedBy.slice(0, 128),
  });

  const res = await fetch(commitUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.idToken}`,
    },
    body: JSON.stringify({
      writes: [
        {
          update: { name: docPath, fields },
          updateTransforms: [
            { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    return { ok: false, status: res.status, error: errText };
  }
  return { ok: true };
}
