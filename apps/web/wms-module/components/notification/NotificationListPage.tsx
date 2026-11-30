'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { Spinner } from '@repo/ui/components/spinner';

// WMS notifications are stored by core together with every other SMILE
// notification, so the WMS notification page is the built-in SMILE
// notification list (/[lang]/v5/notification, same app and session).
export default function NotificationListPage() {
  const router = useRouter();
  const lang = (router.query?.lang as string) || 'id';

  useEffect(() => {
    if (!router.isReady) return;
    router.replace(`/${lang}/v5/notification`);
  }, [router, lang]);

  return (
    <div className="ui:flex ui:justify-center ui:py-16">
      <Spinner className="ui:w-6" />
    </div>
  );
}
