/**
 * FILE: web/src/pages/NotFound.tsx
 * WHAT: 404 not-found page.
 */
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="container-x flex min-h-[60vh] items-center justify-center py-16">
      <div className="text-center">
        <p className="display text-[120px] font-semibold leading-none text-line">404</p>
        <h1 className="display -mt-4 text-3xl font-semibold">This page moved on.</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
          The listing may have been removed from the source marketplace, or the link is not valid.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link to="/" className="btn-primary">
            <ArrowLeft size={15} /> Back home
          </Link>
          <Link to="/search" className="btn-outline">
            <Compass size={15} /> Explore listings
          </Link>
        </div>
      </div>
    </div>
  );
}
