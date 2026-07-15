import { Nav } from '@/components/Nav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-vklar-bg text-vklar-text">
      <Nav />
      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-6xl animate-fade-in px-6 py-8 md:px-10">{children}</div>
      </main>
    </div>
  );
}
