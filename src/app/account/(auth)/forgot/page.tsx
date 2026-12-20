import type { Metadata } from 'next';
import { AuthShell } from '../../auth-shell';
import { ForgotForm } from '../../auth-forms';

export const metadata: Metadata = { title: 'Forgotten password' };

export default function Forgot() {
  return (
    <AuthShell title="Forgotten password?" sub="We’ll text a code to your mobile number so you can set a new password." crumb="Forgotten password">
      <ForgotForm />
    </AuthShell>
  );
}
