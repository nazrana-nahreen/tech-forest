import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getUser } from '@/lib/auth';
import { AuthShell, safeNext } from '../../auth-shell';
import { RegisterForm } from '../../auth-forms';

export const metadata: Metadata = { title: 'Create your account' };

export default async function Register({ searchParams }: PageProps<'/account/register'>) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getUser()) redirect(next);
  return (
    <AuthShell title="Create your account" sub="We verify your mobile number with a one-time SMS code." crumb="Register">
      <RegisterForm next={next} studentDefault={sp.student === '1'} />
    </AuthShell>
  );
}
