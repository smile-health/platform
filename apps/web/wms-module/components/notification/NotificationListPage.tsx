'use client';

import Meta from '@/components/layouts/Meta';
import Container from '@/components/layouts/PageContainer';
import { NotificationInboxContent } from '@/components/layouts/AppLayout/NotificationInbox';
import { useTranslation } from 'react-i18next';

// Notifications come from Novu (triggered by wms-service). The old list backed
// by the backend /notification API was removed together with that API.
export default function NotificationListPage() {
  const { t } = useTranslation(['common', 'notification']);

  return (
    <Container
      title={t('notification:title.notification')}
      hideTabs={false}
      withLayout
    >
      <Meta title="WMS | Notification" />

      <div className="ui:mt-6">
        <NotificationInboxContent />
      </div>
    </Container>
  );
}
