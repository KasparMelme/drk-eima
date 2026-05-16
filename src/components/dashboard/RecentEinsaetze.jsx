import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { MapPin, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const statusColors = {
  geplant: 'bg-blue-100 text-blue-700',
  aktiv: 'bg-primary/10 text-primary',
  abgeschlossen: 'bg-green-100 text-green-700',
  abgebrochen: 'bg-muted text-muted-foreground',
};

const prioritaetColors = {
  niedrig: 'bg-green-100 text-green-700',
  mittel: 'bg-yellow-100 text-yellow-700',
  hoch: 'bg-orange-100 text-orange-700',
  kritisch: 'bg-red-100 text-red-700',
};

const typLabels = {
  sanitaetsdienst: 'Sanitätsdienst',
  katastrophenschutz: 'Katastrophenschutz',
  rettungsdienst: 'Rettungsdienst',
  betreuung: 'Betreuung',
  sucheinsatz: 'Sucheinsatz',
  sonstiges: 'Sonstiges',
};

export default function RecentEinsaetze({ einsaetze }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base font-semibold">Aktuelle Einsätze</CardTitle>
        <Link to="/einsaetze" className="text-sm text-primary hover:underline font-medium">
          Alle anzeigen →
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        {einsaetze.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-6">Keine Einsätze vorhanden</p>
        )}
        {einsaetze.slice(0, 5).map(e => (
          <Link
            key={e.id}
            to={`/einsaetze/${e.id}`}
            className="block p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">{e.titel}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {typLabels[e.typ] || e.typ}
                </p>
              </div>
              <div className="flex gap-1.5 flex-shrink-0">
                <Badge variant="secondary" className={`text-[11px] px-2 py-0.5 ${statusColors[e.status]}`}>
                  {e.status}
                </Badge>
                {e.prioritaet && (
                  <Badge variant="secondary" className={`text-[11px] px-2 py-0.5 ${prioritaetColors[e.prioritaet]}`}>
                    {e.prioritaet}
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              {e.ort && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />{e.ort}
                </span>
              )}
              {e.beginn && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {format(new Date(e.beginn), 'dd.MM.yy HH:mm', { locale: de })}
                </span>
              )}
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}