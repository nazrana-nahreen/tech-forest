import { requireUser } from '@/lib/auth';
import { AccountNav } from './account-nav';

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[260px_1fr] lg:px-6">
      <AccountNav name={user.name} student={user.role === 'student'} admin={user.role === 'admin'} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
