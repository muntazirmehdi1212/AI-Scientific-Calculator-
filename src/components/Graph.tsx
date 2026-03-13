import React, { useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { evaluate } from 'mathjs';

interface GraphProps {
  expression: string;
}

export const Graph: React.FC<GraphProps> = ({ expression }) => {
  const data = useMemo(() => {
    if (!expression) return [];
    
    const points = [];
    try {
      // Basic check to see if it's a function of x
      const expr = expression.includes('x') ? expression : `y = ${expression}`;
      const cleanExpr = expr.includes('=') ? expr.split('=')[1] : expr;

      for (let x = -10; x <= 10; x += 0.5) {
        try {
          const y = evaluate(cleanExpr, { x });
          if (typeof y === 'number' && isFinite(y)) {
            points.push({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
          }
        } catch (e) {
          // Skip points that can't be evaluated
        }
      }
    } catch (e) {
      return [];
    }
    return points;
  }, [expression]);

  if (data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-neutral-500 font-mono text-sm">
        Enter a function like "sin(x)" or "x^2" to graph
      </div>
    );
  }

  return (
    <div className="w-full h-full p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
          <XAxis 
            dataKey="x" 
            stroke="#666" 
            fontSize={12}
            tick={{ fill: '#666' }}
          />
          <YAxis 
            stroke="#666" 
            fontSize={12}
            tick={{ fill: '#666' }}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1a1b1e', border: '1px solid #333', borderRadius: '8px' }}
            itemStyle={{ color: '#4dabf7' }}
          />
          <Line 
            type="monotone" 
            dataKey="y" 
            stroke="#4dabf7" 
            strokeWidth={2} 
            dot={false}
            animationDuration={500}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
