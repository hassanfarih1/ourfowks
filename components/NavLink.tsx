'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

interface NavLinkProps {
  href: string;
  label: string;
  icon: ReactNode;
}

export function NavLink({ href, label, icon }: NavLinkProps) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
        active
          ? 'bg-vklar-accent/20 text-vklar-text'
          : 'text-vklar-muted hover:bg-vklar-surface2/60 hover:text-vklar-text'
      }`}
    >
      <span className={active ? 'text-vklar-accent2' : 'text-vklar-faint group-hover:text-vklar-muted'}>
        {icon}
      </span>
      {label}
      {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-vklar-accent2" />}
    </Link>
  );
}
