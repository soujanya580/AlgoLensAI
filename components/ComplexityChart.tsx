
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ComplexityChartProps {
  data: { x: number; y: number }[];
  label: string;
}

const ComplexityChart: React.FC<ComplexityChartProps> = ({ data, label }) => {
  const isTime = label === 'Time';
  const color = isTime ? '#3b82f6' : '#10b981';

  return (
    <div className="h-48 w-full mt-4 bg-slate-950/40 rounded-2xl p-4 border border-slate-800/50 relative overflow-hidden group">
      <div className="text-[9px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">
        {label} Scaling
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`gradient-${label}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" opacity={0.3} />
          <XAxis dataKey="x" hide />
          <YAxis hide domain={['auto', 'auto']} />
          <Tooltip 
            cursor={{ stroke: '#334155', strokeWidth: 1 }}
            contentStyle={{ 
              backgroundColor: '#0f172a', 
              border: '1px solid #1e293b', 
              borderRadius: '12px', 
              color: '#fff',
              fontSize: '12px',
              fontWeight: 'bold',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.4)'
            }}
            itemStyle={{ color: color }}
            labelStyle={{ display: 'none' }}
          />
          <Area 
            type="monotone" 
            dataKey="y" 
            stroke={color} 
            strokeWidth={4} 
            fillOpacity={1} 
            fill={`url(#gradient-${label})`}
            animationDuration={2500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ComplexityChart;
