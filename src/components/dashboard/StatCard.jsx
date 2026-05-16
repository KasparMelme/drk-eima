import React from 'react';
import { Card } from '@/components/ui/card';

export default function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <Card className="p-5 flex items-start gap-4">
      <div className={`p-2.5 rounded-xl ${accent || 'bg-accent'}`}>
        <Icon className="w-5 h-5 text-accent-foreground" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground font-medium">{label}</p>
        <p className="text-2xl font-bold mt-0.5">{value}</p>
      </div>
    </Card>
  );
}