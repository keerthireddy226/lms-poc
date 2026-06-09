'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, BookOpen, FolderOpen, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/learner/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/learner/courses', label: 'My Courses', icon: BookOpen },
  { href: '/learner/resources', label: 'My Resources', icon: FolderOpen },
];

export default function LearnerSidebar({ collapsed }) {
  const pathname = usePathname();

  return (
    <aside className={cn(
      'flex flex-col h-full bg-gray-900 text-white transition-all duration-300',
      collapsed ? 'w-16' : 'w-64'
    )}>
      <div className={cn(
        'flex items-center gap-3 px-4 py-5 border-b border-gray-700',
        collapsed && 'justify-center px-2'
      )}>
        <div className="flex-shrink-0 w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
          <GraduationCap className="w-5 h-5" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-sm">LMS Platform</p>
            <p className="text-xs text-gray-400">Learner Portal</p>
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 space-y-1 px-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'bg-emerald-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white',
                collapsed && 'justify-center px-2'
              )}
              title={collapsed ? label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
