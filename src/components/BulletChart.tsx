import React from 'react';
import { cn } from '@/lib/utils';

interface BulletChartProps {
  key?: React.Key;
  actual: number;
  evo: number;
  crystal: number;
  max: number;
  label?: string;
  className?: string;
  heightClass?: string;
  showLabels?: boolean;
  showInsights?: boolean;
}

export function BulletChart({
  actual,
  evo,
  crystal,
  max,
  label,
  className,
  heightClass = 'h-4',
  showLabels = false,
  showInsights = true,
}: BulletChartProps) {
  // 10% buffer for the max value
  const safeMax = max * 1.1;
  
  const actualPct = (actual / safeMax) * 100;
  const evoPct = (evo / safeMax) * 100;
  const crystalPct = (crystal / safeMax) * 100;

  const formatNum = (num: number) => new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: 'USD', 
    notation: "compact", 
    compactDisplay: "short",
    maximumFractionDigits: 1
  }).format(num);

  const deltaEvo = actual - evo;
  const deltaCrystal = actual - crystal;
  const varianceEvo = evo === 0 ? 0 : (deltaEvo / evo) * 100;
  const varianceCrystal = crystal === 0 ? 0 : (deltaCrystal / crystal) * 100;

  const formatDelta = (num: number) => {
    if (num === 0) return '$0';
    return new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: 'USD', 
      notation: 'compact', 
      signDisplay: 'always',
      maximumFractionDigits: 1
    }).format(num);
  };

  const formatPct = (num: number) => {
    if (num === 0) return '0.0%';
    return `${num > 0 ? '+' : ''}${num.toFixed(1)}%`;
  };

  const getColorClass = (variance: number) => {
    if (variance > 0) return 'text-[#10b981]';
    if (variance < 0) return 'text-[#ef4444]';
    return 'text-gray-400';
  };

  return (
    <div className={cn("flex items-end gap-4 w-full group", className)}>
      <div className="flex-1 flex flex-col gap-1 min-w-0">
        {label && (
          <div className="flex justify-between items-end text-xs mb-1">
            <span className="font-medium text-gray-200 truncate">{label}</span>
            {showLabels && (
              <span className="text-gray-400 text-[11px] whitespace-nowrap ml-2">
                Act: {formatNum(actual)} | Evo: {formatNum(evo)} | Cry: {formatNum(crystal)}
              </span>
            )}
          </div>
        )}
        <div className={cn("relative w-full bg-gray-800/50 rounded-sm overflow-visible", heightClass)}>
          {/* Tooltip */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 bg-[#16161a] border border-[#27272a] rounded-md shadow-xl p-3 text-xs whitespace-nowrap pointer-events-none">
            <div className="font-semibold text-white mb-1">{label || 'Details'}</div>
            <div className="text-gray-300">Nom Actual: <span className="text-blue-400 font-medium">{formatNum(actual)}</span></div>
            <div className="text-gray-300">Evo Target: <span className="text-[#10b981] font-medium">{formatNum(evo)}</span> (Δ: {formatDelta(deltaEvo)} | {formatPct(varianceEvo)})</div>
            <div className="text-gray-300">Crystal Target: <span className="text-[#ef4444] font-medium">{formatNum(crystal)}</span> (Δ: {formatDelta(deltaCrystal)} | {formatPct(varianceCrystal)})</div>
          </div>

          {/* Actual Bar */}
          <div 
            className="absolute top-0 left-0 h-full bg-[#3b82f6] rounded-sm transition-all duration-500"
            style={{ width: `${actualPct}%` }}
          />
          
          {/* Evo Marker (Green) */}
          <div 
            className="absolute top-[-2px] bottom-[-2px] w-[2px] bg-[#10b981] z-10 shadow-[0_0_6px_rgba(16,185,129,0.8)] transition-all duration-500"
            style={{ left: `calc(${evoPct}% - 1px)` }}
          />
          
          {/* Crystal Marker (Red) */}
          <div 
            className="absolute top-[-2px] bottom-[-2px] w-[2px] bg-[#ef4444] z-10 shadow-[0_0_6px_rgba(239,68,68,0.8)] transition-all duration-500"
            style={{ left: `calc(${crystalPct}% - 1px)` }}
          />
        </div>
      </div>
      
      {showInsights && (
        <div className="flex flex-col justify-end gap-0.5 w-[130px] shrink-0 pb-0.5">
          <div className={cn("text-[12px] font-bold tracking-tight whitespace-nowrap", getColorClass(varianceEvo))}>
            Δ Evo: {formatDelta(deltaEvo)} ({formatPct(varianceEvo)})
          </div>
          <div className={cn("text-[12px] font-bold tracking-tight whitespace-nowrap", getColorClass(varianceCrystal))}>
            Δ Cry: {formatDelta(deltaCrystal)} ({formatPct(varianceCrystal)})
          </div>
        </div>
      )}
    </div>
  );
}

export function ChartXAxis({ max, hasInsights = true }: { max: number, hasInsights?: boolean }) {
  const safeMax = max * 1.1;
  const ticks = [0, safeMax * 0.25, safeMax * 0.5, safeMax * 0.75, safeMax];
  
  const formatNum = (num: number) => new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: 'USD', 
    notation: "compact", 
    compactDisplay: "short",
    maximumFractionDigits: 1
  }).format(num);

  return (
    <div className={cn("flex gap-4 w-full mt-2")}>
      <div className="flex-1 relative h-6 border-t border-[#27272a]">
        {ticks.map((tick, i) => (
          <div 
            key={i} 
            className="absolute top-0 flex flex-col items-center -translate-x-1/2"
            style={{ left: `${(tick / safeMax) * 100}%` }}
          >
            <div className="w-[1px] h-1.5 bg-[#27272a]" />
            <span className="text-[10px] text-gray-500 mt-0.5">{formatNum(tick)}</span>
          </div>
        ))}
      </div>
      {hasInsights && <div className="w-[130px] shrink-0" />}
    </div>
  );
}

export function ChartLegend() {
  return (
    <div className="flex items-center justify-center gap-6 text-xs text-gray-400">
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 bg-[#3b82f6] rounded-sm" />
        <span>Nom Actual</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-[2px] h-3 bg-[#10b981] shadow-[0_0_4px_rgba(16,185,129,0.8)]" />
        <span>Evo Forecast</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-[2px] h-3 bg-[#ef4444] shadow-[0_0_4px_rgba(239,68,68,0.8)]" />
        <span>Crystal Forecast</span>
      </div>
    </div>
  );
}
