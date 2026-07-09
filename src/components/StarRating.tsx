'use client';

import { Star } from 'lucide-react';
import { useState } from 'react';

export default function StarRating({ value, onChange, size = 24, readOnly = false }: { value: number; onChange?: (v: number) => void; size?: number; readOnly?: boolean }) {
  const [hover, setHover] = useState(0);
  const display = hover || value;

  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = display >= star;
        const half = !filled && display >= star - 0.5;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            className="relative focus:outline-none"
            onMouseEnter={() => !readOnly && setHover(star)}
            onClick={() => !readOnly && onChange?.(star)}
          >
            <Star size={size} className="text-slate-700" />
            {(filled || half) && (
              <div className="absolute inset-0 overflow-hidden" style={{ width: half ? '50%' : '100%' }}>
                <Star size={size} className="fill-amber-400 text-amber-400" />
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
