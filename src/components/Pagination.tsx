import type { PaginationMeta } from '@/types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

export default function Pagination({ meta, onPageChange }: Props) {
  const { page, totalPages, totalItems, hasNextPage, hasPrevPage } = meta;

  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
      <p className="text-sm text-slate-500 order-2 sm:order-1">
        {totalItems} total &bull; Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-1 order-1 sm:order-2">
        <button
          disabled={!hasPrevPage}
          onClick={() => onPageChange(page - 1)}
          className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
        >
          <ChevronLeft size={16} />
        </button>

        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          let p = i + 1;
          if (totalPages > 5 && page > 3) {
            p = page - 2 + i;
            if (p > totalPages) p = totalPages - (4 - i);
          }
          return (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`w-8 h-8 text-sm rounded-lg border transition-colors ${
                p === page
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              {p}
            </button>
          );
        })}

        <button
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
          className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
