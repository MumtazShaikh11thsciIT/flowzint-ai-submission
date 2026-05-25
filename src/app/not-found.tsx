import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <span className="text-6xl font-heading text-gold">404</span>
        </div>
        <h1 className="text-3xl font-heading text-charcoal mb-4">
          Page Not Found
        </h1>
        <p className="text-charcoal/70 mb-8 text-lg">
          The page you&apos;re looking for doesn&apos;t exist. It may have been
          moved or the URL might be incorrect.
        </p>
        <Link
          href="/"
          className="inline-block bg-gold text-white px-8 py-3 rounded-full font-medium hover:bg-gold/90 transition-colors shadow-lg"
        >
          Go Back Home
        </Link>
      </div>
    </div>
  );
}
