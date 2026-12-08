import mongoose from 'mongoose';
import { Notification } from '../models/Notification.model.js';
import { User } from '../models/User.model.js';
import { sendSMS } from '../services/sms.service.js';

export async function createNotification({
  recipient,
  patient,
  doctor,
  type,
  title,
  message,
  link = '',
}) {
  if (!recipient && !patient) return null;
  try {
    return await Notification.create({
      recipient: recipient || patient,
      patient: patient || undefined,
      doctor: doctor || undefined,
      type,
      title: title || 'Notification',
      message,
      link,
      sent: true,
      read: false,
      timestamp: new Date(),
    });
  } catch (err) {
    console.error('createNotification error:', err);
    return null;
  }
}

export const createAppointmentReminder = async (appointment) => {
  return createNotification({
    recipient: appointment.patient,
    patient: appointment.patient,
    doctor: appointment.doctor,
    type: 'appointment-reminder',
    title: 'Appointment Reminder',
    message: `Reminder: You have an appointment scheduled at ${new Date(
      appointment.datetime
    ).toLocaleString('en-IN')}.`,
    link: `/consult/${appointment._id}`,
  });
};

// Dispatch unsent notifications via SMS (if user has phone)
export const sendNotifications = async () => {
  const unsent = await Notification.find({ sent: false });
  let sentCount = 0;
  for (const notif of unsent) {
    try {
      const targetUserId = notif.recipient || notif.patient;
      if (targetUserId) {
        const user = await User.findById(targetUserId).select('phone');
        if (user?.phone) {
          await sendSMS(user.phone, notif.message);
        }
      }
      notif.sent = true;
      await notif.save();
      sentCount += 1;
    } catch (err) {
      console.error('Failed to dispatch notification:', err);
    }
  }
  return sentCount;
};

// GET /api/notifications
export const listMyNotifications = async (req, res) => {
  try {
    const userId = req.user._id;
    const notifications = await Notification.find({
      $or: [{ recipient: userId }, { patient: userId }],
    })
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = notifications.filter((n) => !n.read).length;
    res.json({ notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load notifications.', details: err.message });
  }
};

// PATCH /api/notifications/:id/read
export const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid notification ID.' });
    }
    const userId = req.user._id;
    const updated = await Notification.findOneAndUpdate(
      { _id: id, $or: [{ recipient: userId }, { patient: userId }] },
      { read: true },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Notification not found.' });
    res.json({ notification: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notification read.', details: err.message });
  }
};

// PATCH /api/notifications/read-all
export const markAllNotificationsRead = async (req, res) => {
  try {
    const userId = req.user._id;
    await Notification.updateMany(
      { $or: [{ recipient: userId }, { patient: userId }], read: false },
      { read: true }
    );
    res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark all read.', details: err.message });
  }
};
