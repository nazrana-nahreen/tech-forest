import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { BN } from './i18n-bn';
import { LANG_COOKIE, translate, type Lang } from './i18n';

/** The visitor's language, from the cookie the header toggle sets. */
export const getLang = cache(async (): Promise<Lang> => ((await cookies()).get(LANG_COOKIE)?.value === 'bn' ? 'bn' : 'en'));

/** Translator for server components (attributes and option text; use <T> for plain text). */
export const getT = cache(async () => {
  const dict = (await getLang()) === 'bn' ? BN : null;
  return (s: string) => translate(dict, s);
});
