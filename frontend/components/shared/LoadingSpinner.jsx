import { cn } from '@/lib/utils';

export default function LoadingSpinner({ className, size = 'md' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' };
  return (
    <div className={cn('flex items-center justify-center py-12', className)}>
      <div className={cn('animate-spin rounded-full border-2 border-gray-200 border-t-indigo-600', sizes[size])} />
    </div>
  );
}
