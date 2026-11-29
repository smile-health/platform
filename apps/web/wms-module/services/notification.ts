import axios from 'src/lib/axios';

// In-app notifications are delivered through Novu (see
// components/layouts/AppLayout/NotificationInbox.tsx). The backend only keeps
// the FCM token endpoint for push notifications.
export async function sendFCMToken(token: string) {
  console.log('SMILE: Sending FCM token to server:', token);
  const response = await axios.patch(`/fcm-token/${token}`);
  console.log('token has been sent');
  return response;
}
