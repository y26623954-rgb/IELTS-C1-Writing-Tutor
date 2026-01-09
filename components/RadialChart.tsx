import React from 'react';
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from 'recharts';
import { ScoreBreakdown } from '../types';

interface Props {
  breakdown: ScoreBreakdown;
}

const RadialChart: React.FC<Props> = ({ breakdown }) => {
  const data = [
    { subject: 'Task Response', A: breakdown.taskResponse, fullMark: 9 },
    { subject: 'Cohesion', A: breakdown.coherenceCohesion, fullMark: 9 },
    { subject: 'Grammar', A: breakdown.grammaticalRange, fullMark: 9 },
    { subject: 'Vocabulary', A: breakdown.lexicalResource, fullMark: 9 },
  ];

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }} />
          <PolarRadiusAxis angle={30} domain={[0, 9]} tick={false} axisLine={false} />
          <Radar
            name="Score"
            dataKey="A"
            stroke="#4f46e5"
            strokeWidth={3}
            fill="#6366f1"
            fillOpacity={0.4}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadialChart;