import React from 'react';
import { formatINR, formatNumber } from '../utils/formatters';

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

interface CustomChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  valueType?: 'inr' | 'number';
}

export const CustomChartTooltip: React.FC<CustomChartTooltipProps> = ({
  active,
  payload,
  label,
  valueType = 'inr',
}) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur px-3.5 py-2.5 shadow-sm text-xs space-y-1.5">
      {label && (
        <div className="font-medium text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-1">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const numVal = typeof entry.value === 'number' ? entry.value : Number(entry.value ?? 0);
          const isCount =
            valueType === 'number' ||
            String(entry.dataKey).toLowerCase().includes('orders') ||
            String(entry.dataKey).toLowerCase().includes('qty') ||
            String(entry.dataKey).toLowerCase().includes('sold');

          return (
            <div key={idx} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <span
                  className="w-2 h-2 rounded-xs shrink-0"
                  style={{ backgroundColor: entry.color || '#059669' }}
                />
                <span>{entry.name}</span>
              </span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                {isCount ? formatNumber(numVal) : formatINR(numVal)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
