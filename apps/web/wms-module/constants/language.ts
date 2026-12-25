import FlagAr from '@/components/icons/FlagAr';
import FlagId from '@/components/icons/FlagId';
import FlagRu from '@/components/icons/FlagRu';
import FlagSw from '@/components/icons/FlagSw';
import FlagEs from '@/components/icons/FlagEs';
import FlagUs from '@/components/icons/FlagUs';
import FlagFr from '@/components/icons/FlagFr';
import FlagJa from '@/components/icons/FlagJa';
import FlagHi from '@/components/icons/FlagHi';
import FlagZh from '@/components/icons/FlagZh';
import type { LanguageCode } from '@repo/ui/utils/locale';

export const LANGUAGE = {
  id: {
    value: 'id',
    label: 'Indonesia',
    icon: FlagId,
  },
  en: {
    value: 'en',
    label: 'English',
    icon: FlagUs,
  },
  ar: {
    value: 'ar',
    label: 'العربية',
    icon: FlagAr,
  },
  ru: {
    value: 'ru',
    label: 'Русский',
    icon: FlagRu,
  },
  zh: {
    value: 'zh',
    label: '简体中文',
    icon: FlagZh,
  },
  ja: {
    value: 'ja',
    label: '日本語',
    icon: FlagJa,
  },
  fr: {
    value: 'fr',
    label: 'Français',
    icon: FlagFr,
  },
  sw: {
    value: 'sw',
    label: 'Kiswahili',
    icon: FlagSw,
  },
  es: {
    value: 'es',
    label: 'Español',
    icon: FlagEs,
  },
  hi: {
    value: 'hi',
    label: 'हिन्दी',
    icon: FlagHi,
  },
} satisfies Record<LanguageCode, unknown>;

export const listLanguage = Object.values(LANGUAGE);

export const DEFAULT_LANGUAGE = LANGUAGE.en;
