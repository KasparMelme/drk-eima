import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';

const statusConfig = {
  verfuegbar: { label: 'Verfügbar', color: 'bg-green-500' },
  im_einsatz: { label: 'Im Einsatz', color: 'bg-primary' },
  bereitschaft: { label: 'Bereitschaft', color: 'bg-yellow-500' },
  nicht_verfuegbar: { label: 'Nicht verfügbar', color: 'bg-muted-foreground' },
};

export default function PersonalUebersicht({ helfer }) {
  const counts = {};
  helfer.forEach(h => {
    counts[h.status] = (counts[h.status] || 0) + 1;
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base font-semibold">Personalübersicht</CardTitle>
        <Link to="/personal" className="text-sm text-primary hover:underline font-medium">
          Details →
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Object.entries(statusConfig).map(([key, cfg]) => (
            <div key={key} className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-2.5 h-2.5 rounded-full ${cfg.color}`} />
                <span className="text-sm">{cfg.label}</span>
              </div>
              <span className="text-sm font-semibold">{counts[key] || 0}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
          <span className="text-sm font-medium">Gesamt</span>
          <span className="text-sm font-bold">{helfer.length}</span>
        </div>
      </CardContent>
    </Card>
  );
}