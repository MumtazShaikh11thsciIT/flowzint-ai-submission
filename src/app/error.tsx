'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <span className="text-5xl">&#x1F940;</span>
        </div>
        <h1 className="text-3xl font-heading text-charcoal mb-4">
          Something Went Wrong
        </h1>
        <p className="text-charcoal/70 mb-8 text-lg">
          We encountered an unexpected issue. Please try again or return to the
          home page.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={reset}
            className="bg-gold text-white px-8 py-3 rounded-full font-medium hover:bg-gold/90 transition-colors shadow-lg"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="border-2 border-gold text-gold px-8 py-3 rounded-full font-medium hover:bg-gold/10 transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
