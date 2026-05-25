// TODO: Add authentication before production deployment (e.g., Supabase Auth or NextAuth).
// All admin routes and API endpoints are currently publicly accessible.
import Sidebar from '@/components/admin/Sidebar';

export const metadata = {
  title: 'Admin Panel - Wedding Planner AI',
  description: 'Manage leads, conversations, and analytics',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between pl-10 lg:pl-0">
            <h1 className="text-xl font-bold text-charcoal">Admin Panel</h1>
          </div>
        </header>
        {/* Main content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
