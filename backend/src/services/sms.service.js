import twilio from 'twilio';
import 'dotenv/config';

function getTwilioClient() {
  const sid = process.env.TWILIO_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM;

  if (!sid || !token || !from || !sid.startsWith('AC')) {
    return null;
  }
  return { client: twilio(sid, token), from };
}

export async function sendSMS(to, body) {
  const twilioConfig = getTwilioClient();
  if (!twilioConfig) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SMS service is not configured');
    }
    console.log(`[DEV SMS] To: ${to} | ${body}`);
    return { delivered: false, devMode: true };
  }

  try {
    await twilioConfig.client.messages.create({
      body,
      from: twilioConfig.from,
      to,
    });
    return { delivered: true, devMode: false };
  } catch (error) {
    console.error('Twilio SMS error:', error);
    throw new Error('Failed to send SMS');
  }
}
