import axios from 'src/lib/axios';

// In-app notifications are read from core's /notifications API by the
// built-in bell (@repo/ui DropdownNotification). wms-service only keeps the
// FCM token endpoint for push notifications.
export async function sendFCMToken(token: string) {
  console.log('SMILE: Sending FCM token to server:', token);
  const response = await axios.patch(`/fcm-token/${token}`);
  console.log('token has been sent');
  return response;
}
