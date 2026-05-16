import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Plus, Search, MapPin, Clock, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import EinsatzForm from '../components/einsaetze/EinsatzForm';

const statusColors = {
  geplant: 'bg-blue-100 text-blue-700',
  aktiv: 'bg-primary/10 text-primary font-semibold',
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

export default function Einsaetze() {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('alle');
  const queryClient = useQueryClient();

  const { data: einsaetze = [], isLoading } = useQuery({
    queryKey: ['einsaetze'],
    queryFn: () => base44.entities.Einsatz.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Einsatz.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['einsaetze'] });
      setShowForm(false);
    },
  });

  const filtered = einsaetze.filter(e => {
    const matchSearch = !search || e.titel?.toLowerCase().includes(search.toLowerCase()) || e.ort?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'alle' || e.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusTabs = ['alle', 'aktiv', 'geplant', 'abgeschlossen', 'abgebrochen'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Einsätze</h1>
          <p className="text-sm text-muted-foreground mt-1">{einsaetze.length} Einsätze insgesamt</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Neuer Einsatz
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Einsätze suchen..."
            className="pl-9"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {statusTabs.map(s => (
            <Button
              key={s}
              variant={statusFilter === s ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(s)}
              className="capitalize whitespace-nowrap text-xs"
            >
              {s}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-3">
          {[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <AlertTriangleIcon />
          <p className="text-muted-foreground mt-2">Keine Einsätze gefunden</p>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map(e => (
            <Link key={e.id} to={`/einsaetze/${e.id}`}>
              <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-sm">{e.titel}</h3>
                      <Badge variant="secondary" className={`text-[11px] ${statusColors[e.status]}`}>
                        {e.status}
                      </Badge>
                      {e.prioritaet && (
                        <Badge variant="secondary" className={`text-[11px] ${prioritaetColors[e.prioritaet]}`}>
                          {e.prioritaet}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{typLabels[e.typ] || e.typ}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                      {e.ort && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{e.ort}</span>}
                      {e.einsatzleiter && <span className="flex items-center gap-1"><User className="w-3 h-3" />{e.einsatzleiter}</span>}
                      {e.beginn && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{format(new Date(e.beginn), 'dd.MM.yy HH:mm', { locale: de })}</span>}
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <EinsatzForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={data => createMutation.mutate(data)}
      />
    </div>
  );
}

function AlertTriangleIcon() {
  return (
    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto">
      <Search className="w-5 h-5 text-muted-foreground" />
    </div>
  );
}