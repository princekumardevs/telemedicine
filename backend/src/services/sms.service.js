import twilio from 'twilio';
import 'dotenv/config'

const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

export async function sendSMS(to, body) {
  try {
    await client.messages.create({
      body,
      from: process.env.TWILIO_FROM,
      to
    });
    return true;
  } catch (error) {
    console.error('Twilio SMS error:', error);
    throw new Error('Failed to send SMS');
  }
}