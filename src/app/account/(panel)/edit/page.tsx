import type { Metadata } from 'next';
import { requireUser, realEmail } from '@/lib/auth';
import { EditForm } from '../forms';
import { PanelHead } from '../ui';

export const metadata: Metadata = { title: 'Edit account' };

export default async function Edit() {
  const u = await requireUser();
  return (
    <>
      <PanelHead title="Edit account" crumb="Edit account" />
      <EditForm p={{
        name: u.name, email: realEmail(u.email), phone: u.phone ?? '', district: u.district ?? '', student: u.role === 'student',
        institution: u.institution ?? '', level: u.level ?? '', className: u.className ?? '', studentId: u.studentId ?? '',
      }} />
    </>
  );
}
