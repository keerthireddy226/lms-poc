'use client';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

export default function SearchInput({ value, onChange, placeholder = 'Search...', debounce = 400 }) {
  const [internal, setInternal] = useState(value || '');

  useEffect(() => {
    const timer = setTimeout(() => onChange(internal), debounce);
    return () => clearTimeout(timer);
  }, [internal, debounce]);

  useEffect(() => { setInternal(value || ''); }, [value]);

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      <Input
        value={internal}
        onChange={(e) => setInternal(e.target.value)}
        placeholder={placeholder}
        className="pl-9 pr-9"
      />
      {internal && (
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 hover:bg-gray-300 transition-colors"
          onClick={() => { setInternal(''); onChange(''); }}
        >
          <X className="w-3 h-3 text-gray-600" />
        </button>
      )}
    </div>
  );
}
