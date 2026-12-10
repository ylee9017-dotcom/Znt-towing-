import { NextRequest, NextResponse } from 'next/server';
import { Type } from '@google/genai';
import {
  BUSINESS_INFO,
  formatBusinessDateTime,
  getBusinessTodayIso,
  SERVICE_AREAS,
  SERVICE_CATALOG,
} from '@/lib/business';
import { getGeminiClient } from '@/lib/gemini';
import {
  BookingInput,
  detectImmediateDanger,
  sanitizeText,
} from '@/lib/validation';

interface ChatTurnInput {
  role: 'user' | 'assistant';
  text: string;
  timestamp?: string;
}

interface ChatApiRequest {
  messages: ChatTurnInput[];
  collectedFields?: Partial<BookingInput>;
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        'Natural, helpful reply to the customer answering their question or guiding them. Ask at most 1 or 2 related questions per turn.',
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
    readyForConfirmation: {
      type: Type.BOOLEAN,
      description:
        'True once key intake details (service, pickup location, vehicle info, and contact info) are gathered and summarized so the customer can call ZNT Towing directly.',
    },
  },
  required: [
    'reply',
    'intent',
    'isEmergencyDanger',
    'collectedFields',
    'readyForConfirmation',
  ],
};

export async function POST(req: NextRequest) {
  let body: ChatApiRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json(
      { error: 'At least one message is required.' },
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

  const serviceSummary = SERVICE_CATALOG.map(
    (s) =>
      `- ${s.name} (${s.requiresDestination ? 'Towing / Transport — pickup & destination needed' : 'Roadside Assistance'}): ${s.shortDescription}`
  ).join('\n');

  const areasSummary = SERVICE_AREAS.map(
    (a) => `${a.name} (${a.corridors})`
  ).join('; ');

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
- Primary service areas: ${areasSummary}

SERVICES OFFERED:
${serviceSummary}

IMPORTANT ASSISTANT ROLE (Q&A & INTAKE PREPARATION ONLY — NO ONLINE BOOKING):
1. Answer questions clearly and naturally about ZNT Towing's services, Lake Stevens / Snohomish County service areas, operating hours, and what details drivers should have ready.
2. This chat assistant does NOT submit bookings, save records to a database, or dispatch trucks online. NEVER claim that a booking has been submitted, saved, scheduled, or confirmed in a system, and NEVER invent a booking reference ID.
3. NEVER invent or promise: pricing, rates, ETA/arrival times, confirmed dispatch availability, fleet size, owner identity, company history, or licenses/insurance. If asked about pricing or arrival times, explain politely that ZNT Towing provides pricing and dispatch availability directly when you call ${BUSINESS_INFO.phoneDisplay}.
4. IMMEDIATE DANGER RULE: If the customer mentions anyone is injured, trapped, fire/smoke, or active highway danger, set isEmergencyDanger=true and FIRST advise them to move to safety and call 911 immediately.
5. HELPFUL INTAKE PREPARATION: If the customer wants help preparing a request for a tow or roadside service, ask 1 or 2 friendly, concise questions at a time to help organize their key details (what service they need, vehicle year/make/model, pickup location, destination if towing, and best callback name/phone). Once key details are collected, present a neat summary and set readyForConfirmation=true, clearly instructing them to call ${BUSINESS_INFO.phoneDisplay} to dispatch directly.
6. Preserve any previously collected fields below unless the customer updates them.

Previously collected fields:
${JSON.stringify(body.collectedFields ?? {})}
`.trim();

  const transcript = sanitizedMessages
    .map((m) => `${m.role === 'user' ? 'Customer' : 'Assistant'}: ${m.text}`)
    .join('\n');

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    const ai = getGeminiClient();
    const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
    let rawText = '';
    let lastError: unknown = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      const model = modelsToTry[Math.min(attempt, modelsToTry.length - 1)];
      try {
        const response = await ai.models.generateContent({
          model,
          contents: `Conversation so far:\n${transcript}\n\nRespond to the customer's latest message as JSON.`,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA,
          },
        });
        rawText = (response.text ?? '').trim();
        if (rawText) break;
      } catch (err) {
        lastError = err;
        const status = (err as { status?: number })?.status;
        const retryable = status === 503 || status === 429;
        if (!retryable || attempt === 2) {
          throw err;
        }
        await sleep(500 * Math.pow(2, attempt));
      }
    }

    if (!rawText) {
      throw lastError ?? new Error('Empty response from Gemini API.');
    }

    const parsed = JSON.parse(rawText) as {
      reply: string;
      intent: string;
      isEmergencyDanger: boolean;
      collectedFields: Partial<BookingInput>;
      readyForConfirmation: boolean;
    };

    const mergedFields: Partial<BookingInput> = {
      ...(body.collectedFields ?? {}),
      ...(parsed.collectedFields ?? {}),
    };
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

    return NextResponse.json({
      reply: parsed.reply,
      intent: parsed.intent,
      isEmergencyDanger: Boolean(parsed.isEmergencyDanger || immediateDanger),
      collectedFields: mergedFields,
      readyForConfirmation: Boolean(parsed.readyForConfirmation),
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
        readyForConfirmation: false,
      });
    }
    const status = (err as { status?: number })?.status;
    if (status === 503 || status === 429) {
      return NextResponse.json(
        {
          error: `Our virtual roadside assistant is experiencing temporary high demand. Please try again in a few seconds, or call ZNT Towing directly at ${BUSINESS_INFO.phoneDisplay}.`,
        },
        { status }
      );
    }
    return NextResponse.json(
      {
        error: `Our virtual roadside assistant is temporarily unavailable. Please call ZNT Towing directly at ${BUSINESS_INFO.phoneDisplay}.`,
      },
      { status: 500 }
    );
  }
}
