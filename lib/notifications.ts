import { BUSINESS_INFO, formatBusinessDateTime } from './business';
import { ValidatedBookingInput } from './validation';

export interface NotificationDispatchResult {
  sent: boolean;
  provider: string;
  reason: string;
}

export async function dispatchOwnerBookingNotification(params: {
  bookingId: string;
  booking: ValidatedBookingInput;
  isDemo: boolean;
}): Promise<NotificationDispatchResult> {
  if (params.isDemo) {
    return {
      sent: false,
      provider: 'disabled_in_demo_mode',
      reason: 'DEMO_MODE is active; real owner dispatch notifications are suppressed.',
    };
  }

  const resendKey = process.env.RESEND_API_KEY;
  const ownerEmail = process.env.OWNER_NOTIFICATION_EMAIL;
  const fromEmail = process.env.EMAIL_FROM_ADDRESS;

  if (!resendKey || !ownerEmail || !fromEmail) {
    return {
      sent: false,
      provider: 'unconfigured',
      reason:
        'Email provider is not configured yet (RESEND_API_KEY, OWNER_NOTIFICATION_EMAIL, EMAIL_FROM_ADDRESS).',
    };
  }

  try {
    const subject = `[ZNT Towing] New Pending Request ${params.bookingId} — ${params.booking.service}`;
    const bodyText = [
      `New towing / roadside assistance request received (${formatBusinessDateTime(new Date())})`,
      '',
      `Reference: ${params.bookingId}`,
      `Status: PENDING (requires owner confirmation)`,
      `Customer: ${params.booking.customerName}`,
      `Phone: ${params.booking.phone}`,
      `Service: ${params.booking.service}`,
      `Vehicle: ${params.booking.vehicleYear} ${params.booking.vehicleMake} ${params.booking.vehicleModel} (${params.booking.vehicleType})`,
      `Pickup: ${params.booking.pickupAddress}`,
      `Destination: ${params.booking.destination || 'N/A (Roadside)'}`,
      `Preferred: ${params.booking.preferredDate} at ${params.booking.preferredTime}`,
      `Issue: ${params.booking.problemDescription}`,
      '',
      `Business phone: ${BUSINESS_INFO.phoneDisplay}`,
    ].join('\n');

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [ownerEmail],
        subject,
        text: bodyText,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return {
        sent: false,
        provider: 'resend',
        reason: `Email provider returned ${res.status}: ${errText.slice(0, 200)}`,
      };
    }

    return {
      sent: true,
      provider: 'resend',
      reason: 'Notification sent to configured owner email.',
    };
  } catch (err) {
    return {
      sent: false,
      provider: 'resend',
      reason: err instanceof Error ? err.message : 'Unknown email dispatch error',
    };
  }
}
