import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getUser } from '@/lib/auth';
import { AuthShell, safeNext } from '../../auth-shell';
import { LoginForm } from '../../auth-forms';

export const metadata: Metadata = { title: 'Account login' };

export default async function Login({ searchParams }: PageProps<'/account/login'>) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getUser()) redirect(next);
  return (
    <AuthShell title="Account login" sub="Log in with your mobile number (or email) and password." crumb="Login">
      <LoginForm next={next} reset={sp.reset === '1'} />
    </AuthShell>
  );
}
