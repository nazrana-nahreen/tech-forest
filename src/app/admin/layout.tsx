import { requireAdmin } from '@/lib/auth';
import { AdminNav } from './admin-nav';

export const metadata = { title: { default: 'Admin', template: '%s · Admin · Tech Forest' }, robots: { index: false } };

export default async function AdminLayout({ children }: LayoutProps<'/admin'>) {
  const admin = await requireAdmin();
  return (
    <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-8 lg:grid-cols-[220px_1fr] lg:px-6">
      <AdminNav name={admin.name} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
