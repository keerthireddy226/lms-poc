import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const planColors = {
  Bronze: 'bg-amber-100 text-amber-800 border-amber-200',
  Silver: 'bg-gray-100 text-gray-700 border-gray-200',
  Gold:   'bg-yellow-100 text-yellow-800 border-yellow-200',
  NoPlan: 'bg-gray-50 text-gray-500 border-gray-200',
};

export default function PlanBadge({ plan }) {
  return (
    <Badge variant="outline" className={cn('font-medium', planColors[plan] || '')}>
      {plan}
    </Badge>
  );
}
