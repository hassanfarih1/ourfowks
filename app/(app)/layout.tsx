import { Nav } from '@/components/Nav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-vklar-bg text-vklar-text">
      <Nav />
      <main className="p-6">{children}</main>
    </div>
  );
}
