import { Notification } from '../models/Notification.model.js';

// Schedule a reminder (e.g. run in cron or backend job)
export const createAppointmentReminder = async (appointment) => {
  await Notification.create({
    patient: appointment.patient,
    doctor: appointment.doctor,
    type: 'appointment-reminder',
    message: `Reminder: You have an appointment with your doctor at ${appointment.datetime}.`
  });
};

// Send notification (dummy logic, replace with real email/SMS/push)
export const sendNotifications = async () => {
  const unsent = await Notification.find({ sent: false });
  for (const notif of unsent) {
    // Place to integrate with real notification service
    console.log(`Notifying patient ${notif.patient}: ${notif.message}`);
    notif.sent = true;
    await notif.save();
  }
};