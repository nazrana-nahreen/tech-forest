import { T } from '@/components/lang';
import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="rings mx-auto size-40" />
      <h1 className="mt-6 text-5xl font-bold text-forest"><T>Lost in the forest</T></h1>
      <p className="mt-2 text-muted"><T>That page doesn’t exist (or has moved).</T></p>
      <Link href="/" className="btn btn-ember mt-6"><T>Back home</T></Link>
    </div>
  );
}
