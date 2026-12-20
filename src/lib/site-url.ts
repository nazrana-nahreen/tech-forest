/** Public address of the site. On Vercel it is known without any setting, until a custom domain is set. */
export const publicUrl = () => {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:3000')).replace(/\/$/, '');
};
