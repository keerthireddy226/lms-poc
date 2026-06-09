import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const typeColors = {
  PDF: 'bg-red-100 text-red-700',
  PPT: 'bg-orange-100 text-orange-700',
  DOC: 'bg-blue-100 text-blue-700',
  XLS: 'bg-green-100 text-green-700',
  ZIP: 'bg-purple-100 text-purple-700',
};

export default function FileTypeBadge({ type }) {
  return (
    <Badge variant="secondary" className={cn('text-xs font-mono', typeColors[type] || '')}>
      {type}
    </Badge>
  );
}
