import { NextRequest, NextResponse } from 'next/server';
import { Type } from '@google/genai';
import {
  BUSINESS_INFO,
  formatBusinessDateTime,
  generateBookingId,
  getBusinessTodayIso,
  SERVICE_CATALOG,
} from '@/lib/business';
import {
  createBookingAtomicInFirestore,
  getBusinessSettingsFromFirestore,
  logAnalyticsEventInFirestore,
  upsertChatSessionInFirestore,
} from '@/lib/firestoreRest';
import { getGeminiClient } from '@/lib/gemini';
import { dispatchOwnerBookingNotification } from '@/lib/notifications';
import {
  BookingInput,
  detectImmediateDanger,
  FIELD_LIMITS,
  sanitizeText,
  validateBookingPayload,
} from '@/lib/validation';

interface ChatTurnInput {
  role: 'user' | 'assistant';
  text: string;
  timestamp?: string;
}

interface ChatApiRequest {
  sessionId: string;
  sessionToken: string;
  messages: ChatTurnInput[];
  collectedFields?: Partial<BookingInput>;
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        'Natural, helpful reply to the customer. Ask at most 1 or 2 related questions per turn.',
    },
    intent: {
      type: Type.STRING,
      description:
        'Detected customer intent: tow_truck, breakdown, flat_tire, dead_battery, out_of_fuel, lockout, vehicle_transport, general_question, or emergency_danger.',
    },
    isEmergencyDanger: {
      type: Type.BOOLEAN,
      description:
        'True if the customer mentions injuries, fire, active highway danger, or life-safety emergency.',
    },
    collectedFields: {
      type: Type.OBJECT,
      properties: {
        customerName: { type: Type.STRING },
        phone: { type: Type.STRING },
        service: { type: Type.STRING },
        vehicleMake: { type: Type.STRING },
        vehicleModel: { type: Type.STRING },
        vehicleYear: { type: Type.STRING },
        vehicleType: { type: Type.STRING },
        pickupAddress: { type: Type.STRING },
        destination: { type: Type.STRING },
        preferredDate: { type: Type.STRING },
        preferredTime: { type: Type.STRING },
        problemDescription: { type: Type.STRING },
      },
    },
    missingRequiredFields: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    readyForConfirmation: {
      type: Type.BOOLEAN,
      description:
        'True only when all required booking fields are collected and you have presented a complete summary asking the user to confirm.',
    },
    userConfirmedSubmission: {
      type: Type.BOOLEAN,
      description:
        'True ONLY when a complete summary was already shown in an earlier turn and the user explicitly confirmed in their latest message to submit the booking.',
    },
    summary: {
      type: Type.STRING,
      description: 'Short 1-2 sentence summary of the conversation for dispatch records.',
    },
  },
  required: [
    'reply',
    'intent',
    'isEmergencyDanger',
    'collectedFields',
    'missingRequiredFields',
    'readyForConfirmation',
    'userConfirmedSubmission',
    'summary',
  ],
};

export async function POST(req: NextRequest) {
  let body: ChatApiRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const sessionId = sanitizeText(body.sessionId, FIELD_LIMITS.idMax);
  const sessionToken = sanitizeText(body.sessionToken, FIELD_LIMITS.idMax);
  if (
    !FIELD_LIMITS.idRegex.test(sessionId) ||
    !FIELD_LIMITS.idRegex.test(sessionToken) ||
    !Array.isArray(body.messages) ||
    body.messages.length === 0
  ) {
    return NextResponse.json(
      { error: 'Valid sessionId, sessionToken, and messages are required.' },
      { status: 400 }
    );
  }

  const sanitizedMessages = body.messages.slice(-30).map((m) => ({
    role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
    text: sanitizeText(m.text, 1500),
    timestamp: m.timestamp || new Date().toISOString(),
  }));

  const latestUserText =
    [...sanitizedMessages].reverse().find((m) => m.role === 'user')?.text ?? '';
  const immediateDanger = detectImmediateDanger(latestUserText);

  const settings = await getBusinessSettingsFromFirestore();
  const enabledList = SERVICE_CATALOG.filter(
    (s) => settings.enabledServices[s.slug] !== false
  ).map((s) => `${s.name}${s.requiresDestination ? ' (destination required)' : ' (roadside)'}`);
  const disabledList = SERVICE_CATALOG.filter(
    (s) => settings.enabledServices[s.slug] === false
  ).map((s) => s.name);

  const todayIso = getBusinessTodayIso(new Date());
  const nowPacific = formatBusinessDateTime(new Date());

  const systemInstruction = `
You are the "ZNT Virtual Roadside Assistant" for ZNT Towing in Lake Stevens, Washington, USA.

VERIFIED BUSINESS FACTS (NEVER INVENT OTHERS):
- Business name: ${BUSINESS_INFO.name}
- Phone: ${BUSINESS_INFO.phoneDisplay}
- Address: ${BUSINESS_INFO.address}
- Listed hours: ${BUSINESS_INFO.hours}
- Tagline: "${BUSINESS_INFO.tagline}"
- Business timezone: America/Los_Angeles (Current Pacific Time: ${nowPacific}, Today's date: ${todayIso})
- Currently enabled services: ${enabledList.join(', ')}
${disabledList.length > 0 ? `- Currently disabled services (do not book these): ${disabledList.join(', ')}` : ''}

STRICT TRUTHFULNESS & SAFETY RULES:
1. NEVER invent or promise: pricing, rates, ETA/arrival times, confirmed dispatch availability, fleet size, owner identity, company history, or licenses/insurance. If asked for price or arrival time, politely explain that ZNT Towing confirms pricing and dispatch availability directly when they review the request or by calling ${BUSINESS_INFO.phoneDisplay}.
2. IMMEDIATE DANGER RULE: If the customer indicates anyone is injured, trapped, a fire/smoke hazard, or they are stranded in active dangerous traffic, set isEmergencyDanger=true and FIRST advise them to move to safety if possible and call 911 / local emergency services immediately.
3. CONVERSATIONAL BOOKING COLLECTION (Ask 1 or 2 related questions at a time — NEVER overwhelm with a long form):
   Required fields to collect before booking:
   1. customerName (Customer name)
   2. phone (Contact phone number)
   3. service (Must match one of the enabled services above)
   4. vehicleMake
   5. vehicleModel
   6. vehicleYear (4-digit year)
   7. vehicleType (e.g., Sedan, SUV / Crossover, Pickup Truck, Van / Minivan, Coupe / Sports, Motorcycle, Commercial Van / Box, Other)
   8. pickupAddress (Pickup street address, highway milepost/exit, or intersection + city)
   9. destination (Required for towing & vehicle transport requests; optional/empty string for roadside-only assistance)
   10. preferredDate (YYYY-MM-DD, default to ${todayIso} if customer says "now", "ASAP", or "today")
   11. preferredTime (e.g., "ASAP" or HH:MM)
   12. problemDescription (Brief description of what happened)
4. CONFIRMATION STEP:
   - Once all required fields are gathered, present a clear bulleted summary of ALL collected details and ask the customer to confirm before submitting. Set readyForConfirmation=true and userConfirmedSubmission=false.
   - ONLY set userConfirmedSubmission=true when the summary was already shown in a previous assistant message AND the customer explicitly replies confirming submission (e.g. "Yes", "Looks good", "Submit it", "Confirm").
   - Never claim a booking is already saved in your reply unless the server inserts it. Do NOT invent a booking ID yourself.
5. Merge any previously collected fields provided below with new facts from the conversation without erasing already-collected fields unless the user corrects them.

Previously collected fields:
${JSON.stringify(body.collectedFields ?? {})}
`.trim();

  const transcript = sanitizedMessages
    .map((m) => `${m.role === 'user' ? 'Customer' : 'Assistant'}: ${m.text}`)
    .join('\n');

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Conversation so far:\n${transcript}\n\nRespond to the customer's latest message as JSON.`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new Error('Empty response from Gemini API.');
    }

    const parsed = JSON.parse(rawText) as {
      reply: string;
      intent: string;
      isEmergencyDanger: boolean;
      collectedFields: Partial<BookingInput>;
      missingRequiredFields: string[];
      readyForConfirmation: boolean;
      userConfirmedSubmission: boolean;
      summary: string;
    };

    const mergedFields: Partial<BookingInput> = {
      ...(body.collectedFields ?? {}),
      ...(parsed.collectedFields ?? {}),
    };
    // Remove blank overwrites from empty schema defaults if prior value existed
    const mergedRecord = mergedFields as Record<string, unknown>;
    const parsedRecord = (parsed.collectedFields ?? {}) as Record<string, unknown>;
    const prevRecord = (body.collectedFields ?? {}) as Record<string, unknown>;
    for (const key of Object.keys(mergedRecord)) {
      const val = parsedRecord[key];
      const prev = prevRecord[key];
      if ((!val || String(val).trim() === '') && prev && String(prev).trim() !== '') {
        mergedRecord[key] = prev;
      }
    }

    let createdBookingId = '';
    let finalReply = parsed.reply;
    let bookingStatus: string | null = null;
    let submissionFailed = false;

    if (immediateDanger && !parsed.isEmergencyDanger) {
      parsed.isEmergencyDanger = true;
    }

    if (parsed.userConfirmedSubmission) {
      const validation = validateBookingPayload(
        {
          ...mergedFields,
          chatSessionId: sessionId,
          source: 'ai_chatbot',
        },
        settings.enabledServices
      );

      if (!validation.valid) {
        const missingList = Object.values(validation.errors).join(' ');
        finalReply = `Before I can submit your request, I still need a few details: ${missingList}`;
        parsed.readyForConfirmation = false;
      } else {
        const candidateBookingId = generateBookingId(new Date());
        void logAnalyticsEventInFirestore({
          eventId: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          eventType: 'booking_submission',
          pagePath: '/chatbot',
          serviceSlug: validation.data.service,
          isDemo: settings.demoMode,
        });

        const dbResult = await createBookingAtomicInFirestore({
          bookingId: candidateBookingId,
          input: validation.data,
          isDemo: settings.demoMode,
        });

        if (!dbResult.ok) {
          submissionFailed = true;
          finalReply = `I'm sorry — our online booking system could not save your request right now. Please call ZNT Towing directly at ${BUSINESS_INFO.phoneDisplay} so our team can help you right away.`;
        } else {
          createdBookingId = candidateBookingId;
          bookingStatus = 'pending';
          void logAnalyticsEventInFirestore({
            eventId: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            eventType: 'booking_success',
            pagePath: '/chatbot',
            serviceSlug: validation.data.service,
            isDemo: settings.demoMode,
          });
          void dispatchOwnerBookingNotification({
            bookingId: createdBookingId,
            booking: validation.data,
            isDemo: settings.demoMode,
          });
          finalReply = `Your request has been saved! Your booking reference is **${createdBookingId}** (Status: **Pending**${settings.demoMode ? ' — Demo Mode' : ''}). Please note that this is not a confirmed dispatch until ZNT Towing reviews and confirms it with you. If you need immediate help, please call ${BUSINESS_INFO.phoneDisplay}.`;
        }
      }
    }

    const updatedMessages = [
      ...sanitizedMessages,
      {
        role: 'assistant' as const,
        text: finalReply,
        timestamp: new Date().toISOString(),
      },
    ];

    void upsertChatSessionInFirestore({
      sessionId,
      sessionToken,
      intent: parsed.intent || 'general_question',
      isEmergency: Boolean(parsed.isEmergencyDanger || immediateDanger),
      bookingId: createdBookingId,
      summary: parsed.summary || 'Customer roadside conversation',
      messages: updatedMessages,
      isDemo: settings.demoMode,
    });

    if (sanitizedMessages.filter((m) => m.role === 'user').length === 1) {
      void logAnalyticsEventInFirestore({
        eventId: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        eventType: 'chatbot_conversation',
        pagePath: '/chatbot',
        serviceSlug: mergedFields.service || '',
        isDemo: settings.demoMode,
      });
    }

    return NextResponse.json({
      reply: finalReply,
      intent: parsed.intent,
      isEmergencyDanger: Boolean(parsed.isEmergencyDanger || immediateDanger),
      collectedFields: mergedFields,
      missingRequiredFields: parsed.missingRequiredFields ?? [],
      readyForConfirmation: Boolean(parsed.readyForConfirmation) && !createdBookingId,
      bookingId: createdBookingId || null,
      bookingStatus,
      submissionFailed,
      isDemo: settings.demoMode,
    });
  } catch (err) {
    console.error('Gemini chat endpoint error:', err);
    if (immediateDanger) {
      const emergencyReply = `If anyone is injured, trapped, near fire or smoke, or in active roadway traffic, please move to a safe location away from traffic and call **911** or local emergency services immediately. Once everyone is safe, call ZNT Towing directly at ${BUSINESS_INFO.phoneDisplay}.`;
      return NextResponse.json({
        reply: emergencyReply,
        intent: 'emergency_danger',
        isEmergencyDanger: true,
        collectedFields: body.collectedFields ?? {},
        missingRequiredFields: [],
        readyForConfirmation: false,
        bookingId: null,
        bookingStatus: null,
        submissionFailed: false,
        isDemo: settings.demoMode,
      });
    }
    return NextResponse.json(
      {
        error: `Our virtual roadside assistant is temporarily unavailable. Please call ZNT Towing directly at ${BUSINESS_INFO.phoneDisplay}.`,
      },
      { status: 500 }
    );
  }
}
