import React, { useState } from 'react';

// 1. Line Chart
export const LineChart = ({ data = [], height = 200, color = "#10b981" }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) return <div className="h-48 flex items-center justify-center text-zinc-500 text-xs">No data available</div>;

  const width = 500;
  const padding = 40;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const xValues = data.map((_, idx) => idx);
  const yValues = data.map(d => d.value);

  const minX = 0;
  const maxX = xValues.length - 1 || 1;
  const minY = Math.min(...yValues) * 0.9;
  const maxY = Math.max(...yValues) * 1.1 || 100;

  const points = data.map((d, idx) => {
    const x = padding + (idx / maxX) * chartWidth;
    const y = height - padding - ((d.value - minY) / (maxY - minY)) * chartHeight;
    return { x, y, label: d.label, value: d.value };
  });

  // Build bezier path
  let pathD = "";
  if (points.length > 0) {
    pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const cpX1 = points[i - 1].x + (points[i].x - points[i - 1].x) / 2;
      const cpY1 = points[i - 1].y;
      const cpX2 = points[i - 1].x + (points[i].x - points[i - 1].x) / 2;
      const cpY2 = points[i].y;
      pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${points[i].x} ${points[i].y}`;
    }
  }

  // Build area path (for gradient background)
  const areaD = points.length > 0 
    ? `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
    : "";

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0.00" />
          </linearGradient>
        </defs>

        {/* Gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = padding + ratio * chartHeight;
          const val = Math.round(maxY - ratio * (maxY - minY));
          return (
            <g key={idx}>
              <line 
                x1={padding} 
                y1={y} 
                x2={width - padding} 
                y2={y} 
                className="stroke-zinc-200/40 dark:stroke-zinc-800/60" 
                strokeDasharray="4 4" 
              />
              <text 
                x={padding - 8} 
                y={y + 4} 
                textAnchor="end" 
                className="fill-zinc-400 dark:fill-zinc-500 text-[10px]"
              >
                ₹{val >= 1000 ? (val / 1000).toFixed(0) + "k" : val}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        {areaD && <path d={areaD} fill="url(#chartGradient)" />}

        {/* Line stroke */}
        {pathD && (
          <path 
            d={pathD} 
            fill="none" 
            stroke={color} 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
        )}

        {/* X Axis Labels */}
        {points.map((pt, idx) => {
          if (points.length > 10 && idx % 2 !== 0) return null; // limit dense labels
          return (
            <text 
              key={idx}
              x={pt.x} 
              y={height - padding + 16} 
              textAnchor="middle" 
              className="fill-zinc-400 dark:fill-zinc-500 text-[9px] font-medium"
            >
              {pt.label}
            </text>
          );
        })}

        {/* Interactive hover overlays */}
        {points.map((pt, idx) => (
          <g 
            key={idx}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className="cursor-pointer"
          >
            {/* Expanded hover target line */}
            {hoveredIdx === idx && (
              <line 
                x1={pt.x} 
                y1={padding} 
                x2={pt.x} 
                y2={height - padding} 
                className="stroke-zinc-300 dark:stroke-zinc-700" 
                strokeWidth="1"
              />
            )}
            
            {/* Active circle */}
            <circle 
              cx={pt.x} 
              cy={pt.y} 
              r={hoveredIdx === idx ? 6 : 3.5} 
              fill={hoveredIdx === idx ? color : "#ffffff"} 
              stroke={color}
              strokeWidth={hoveredIdx === idx ? 2 : 1.5}
              className="transition-all duration-150"
            />

            {/* Invisible larger hover trigger area */}
            <rect 
              x={pt.x - 15} 
              y={padding} 
              width={30} 
              height={chartHeight} 
              fill="transparent" 
            />
          </g>
        ))}
      </svg>

      {/* Tooltip Overlay */}
      {hoveredIdx !== null && points[hoveredIdx] && (
        <div 
          className="absolute z-10 p-2 rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 shadow-md text-[11px] backdrop-blur-md transition-all duration-100 pointer-events-none"
          style={{
            left: `${(points[hoveredIdx].x / width) * 100}%`,
            top: `${(points[hoveredIdx].y / height) * 100 - 45}%`,
            transform: 'translateX(-50%)'
          }}
        >
          <span className="font-semibold text-zinc-900 dark:text-white block">{points[hoveredIdx].label}</span>
          <span className="text-emerald-500 font-medium">₹{points[hoveredIdx].value.toLocaleString()}</span>
        </div>
      )}
    </div>
  );
};

// 2. Bar Chart
export const BarChart = ({ data = [], height = 200, color = "#6366f1" }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) return <div className="h-48 flex items-center justify-center text-zinc-500 text-xs">No data available</div>;

  const width = 500;
  const padding = 40;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const yValues = data.map(d => d.value);
  const maxY = Math.max(...yValues) * 1.15 || 100;

  const barCount = data.length;
  const gap = 12;
  const barWidth = (chartWidth - (gap * (barCount - 1))) / barCount;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
        {/* Gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = padding + ratio * chartHeight;
          const val = Math.round(maxY - ratio * maxY);
          return (
            <g key={idx}>
              <line 
                x1={padding} 
                y1={y} 
                x2={width - padding} 
                y2={y} 
                className="stroke-zinc-200/40 dark:stroke-zinc-800/60" 
                strokeDasharray="4 4" 
              />
              <text 
                x={padding - 8} 
                y={y + 4} 
                textAnchor="end" 
                className="fill-zinc-400 dark:fill-zinc-500 text-[10px]"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((pt, idx) => {
          const barHeight = (pt.value / maxY) * chartHeight;
          const x = padding + idx * (barWidth + gap);
          const y = height - padding - barHeight;

          return (
            <g 
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect 
                x={x} 
                y={y} 
                width={barWidth} 
                height={barHeight} 
                rx={Math.min(4, barWidth / 2)}
                fill={hoveredIdx === idx ? color : `${color}cc`} 
                className="transition-all duration-150"
              />
              <text 
                x={x + barWidth / 2} 
                y={height - padding + 16} 
                textAnchor="middle" 
                className="fill-zinc-400 dark:fill-zinc-500 text-[9px] font-medium"
              >
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Tooltip Overlay */}
      {hoveredIdx !== null && data[hoveredIdx] && (
        <div 
          className="absolute z-10 p-2 rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 shadow-md text-[11px] backdrop-blur-md pointer-events-none"
          style={{
            left: `${((padding + hoveredIdx * (barWidth + gap) + barWidth / 2) / width) * 100}%`,
            top: `${((height - padding - (data[hoveredIdx].value / maxY) * chartHeight) / height) * 100 - 45}%`,
            transform: 'translateX(-50%)'
          }}
        >
          <span className="font-semibold text-zinc-900 dark:text-white block text-center">{data[hoveredIdx].label}</span>
          <span className="text-indigo-500 font-medium block text-center">{data[hoveredIdx].value} leads</span>
        </div>
      )}
    </div>
  );
};

// 3. Funnel Chart
export const FunnelChart = ({ data = [] }) => {
  if (!data || data.length === 0) return <div className="h-48 flex items-center justify-center text-zinc-500 text-xs">No data available</div>;

  const total = data[0].value;

  return (
    <div className="space-y-3.5 py-2">
      {data.map((stage, idx) => {
        const percentage = Math.round((stage.value / total) * 100);
        // Diminishing width representing funnel
        const widthPercent = Math.max(30, 100 - idx * 15);
        
        return (
          <div key={idx} className="space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-600"></span>
                {stage.label}
              </span>
              <div className="space-x-2">
                <span className="text-zinc-800 dark:text-zinc-200 font-semibold">{stage.value.toLocaleString()}</span>
                <span className="text-zinc-400 text-[10px]">({percentage}%)</span>
              </div>
            </div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-900/60 rounded-full h-7 overflow-hidden border border-zinc-200/40 dark:border-zinc-800/40 flex items-center px-1.5">
              <div 
                className="h-4 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 dark:from-emerald-600 dark:to-teal-500 transition-all duration-500 flex items-center justify-end pr-2 text-[9px] font-bold text-white shadow-sm"
                style={{ width: `${widthPercent}%` }}
              >
                {percentage}%
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// 4. Gauge Chart (Demo Success Rate)
export const GaugeChart = ({ value = 82 }) => {
  const radius = 60;
  const strokeWidth = 10;
  const circ = 2 * Math.PI * radius;
  const strokeDashoffset = circ - (value / 100) * circ;

  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90">
          <circle 
            cx="72" 
            cy="72" 
            r={radius} 
            className="stroke-zinc-100 dark:stroke-zinc-800/80 fill-none" 
            strokeWidth={strokeWidth} 
          />
          <circle 
            cx="72" 
            cy="72" 
            r={radius} 
            className="stroke-emerald-500 dark:stroke-emerald-500/90 fill-none transition-all duration-700 ease-out" 
            strokeWidth={strokeWidth} 
            strokeDasharray={circ}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">{value}%</span>
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-widest font-bold">Conversion</span>
        </div>
      </div>
    </div>
  );
};

// 5. Heatmap / Location Demand Hotspots
export const HeatmapChart = ({ data = [] }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 py-1">
      {data.map((loc, idx) => {
        let bgClass = "bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200/50 dark:border-zinc-800/40";
        let textClass = "text-zinc-800 dark:text-zinc-200";
        let dotColor = "bg-zinc-300 dark:bg-zinc-700";

        if (loc.value > 80) {
          bgClass = "bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/30";
          textClass = "text-emerald-700 dark:text-emerald-400 font-semibold";
          dotColor = "bg-emerald-500";
        } else if (loc.value > 50) {
          bgClass = "bg-indigo-500/10 dark:bg-indigo-500/15 border-indigo-500/30";
          textClass = "text-indigo-700 dark:text-indigo-400 font-semibold";
          dotColor = "bg-indigo-500";
        }

        return (
          <div 
            key={idx} 
            className={`p-2.5 rounded-lg border flex flex-col justify-between transition-all ${bgClass}`}
          >
            <div className="flex justify-between items-center mb-1">
              <span className="text-[11px] font-medium truncate pr-1 max-w-[100px] text-zinc-500 dark:text-zinc-400">{loc.label}</span>
              <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`}></span>
            </div>
            <span className={`text-sm ${textClass}`}>
              {loc.value} leads
            </span>
          </div>
        );
      })}
    </div>
  );
};
