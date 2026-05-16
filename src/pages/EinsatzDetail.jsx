import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, MapPin, Clock, User, Send, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import EinsatzForm from '../components/einsaetze/EinsatzForm';

const statusColors = {
  geplant: 'bg-blue-100 text-blue-700',
  aktiv: 'bg-primary/10 text-primary',
  abgeschlossen: 'bg-green-100 text-green-700',
  abgebrochen: 'bg-muted text-muted-foreground',
};

const kategorieLabels = {
  lage: 'Lage',
  massnahme: 'Maßnahme',
  meldung: 'Meldung',
  anweisung: 'Anweisung',
  sonstiges: 'Sonstiges',
};

export default function EinsatzDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showEdit, setShowEdit] = useState(false);
  const [newLog, setNewLog] = useState('');
  const [logKategorie, setLogKategorie] = useState('meldung');

  const { data: einsatz, isLoading } = useQuery({
    queryKey: ['einsatz', id],
    queryFn: async () => {
      const all = await base44.entities.Einsatz.list();
      return all.find(e => e.id === id);
    },
  });

  const { data: protokoll = [] } = useQuery({
    queryKey: ['protokoll', id],
    queryFn: () => base44.entities.Protokolleintrag.filter({ einsatz_id: id }, '-created_date'),
  });

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Einsatz.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['einsatz', id] });
      queryClient.invalidateQueries({ queryKey: ['einsaetze'] });
      setShowEdit(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => base44.entities.Einsatz.delete(id),
    onSuccess: () => navigate('/einsaetze'),
  });

  const addLogMutation = useMutation({
    mutationFn: (data) => base44.entities.Protokolleintrag.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['protokoll', id] });
      setNewLog('');
    },
  });

  const handleStatusChange = (newStatus) => {
    updateMutation.mutate({ status: newStatus });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  if (!einsatz) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Einsatz nicht gefunden</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/einsaetze')}>
          Zurück zur Übersicht
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/einsaetze')}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold">{einsatz.titel}</h1>
            <Badge variant="secondary" className={statusColors[einsatz.status]}>{einsatz.status}</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}>Bearbeiten</Button>
          <Button variant="destructive" size="sm" onClick={() => deleteMutation.mutate()}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {einsatz.beschreibung && <p className="text-muted-foreground">{einsatz.beschreibung}</p>}
              <div className="grid grid-cols-2 gap-3">
                {einsatz.ort && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{einsatz.ort}</span>
                  </div>
                )}
                {einsatz.einsatzleiter && (
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>{einsatz.einsatzleiter}</span>
                  </div>
                )}
                {einsatz.beginn && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>{format(new Date(einsatz.beginn), 'dd.MM.yyyy HH:mm', { locale: de })}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Einsatzprotokoll</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-4">
                <Input
                  placeholder="Neuen Eintrag hinzufügen..."
                  value={newLog}
                  onChange={e => setNewLog(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && newLog.trim()) {
                      addLogMutation.mutate({
                        einsatz_id: id,
                        nachricht: newLog,
                        kategorie: logKategorie,
                        zeitstempel: new Date().toISOString(),
                      });
                    }
                  }}
                />
                <Select value={logKategorie} onValueChange={setLogKategorie}>
                  <SelectTrigger className="w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(kategorieLabels).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  size="icon"
                  disabled={!newLog.trim()}
                  onClick={() => addLogMutation.mutate({
                    einsatz_id: id,
                    nachricht: newLog,
                    kategorie: logKategorie,
                    zeitstempel: new Date().toISOString(),
                  })}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-3">
                {protokoll.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">Noch keine Einträge</p>
                )}
                {protokoll.map(p => (
                  <div key={p.id} className="border-l-2 border-border pl-3 py-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-[10px]">{kategorieLabels[p.kategorie] || p.kategorie}</Badge>
                      {p.zeitstempel && (
                        <span>{format(new Date(p.zeitstempel), 'dd.MM.yy HH:mm', { locale: de })}</span>
                      )}
                    </div>
                    <p className="text-sm mt-1">{p.nachricht}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Status ändern</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              {['geplant', 'aktiv', 'abgeschlossen', 'abgebrochen'].map(s => (
                <Button
                  key={s}
                  variant={einsatz.status === s ? 'default' : 'outline'}
                  size="sm"
                  className="capitalize text-xs"
                  onClick={() => handleStatusChange(s)}
                >
                  {s}
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {showEdit && (
        <EinsatzForm
          open={showEdit}
          onClose={() => setShowEdit(false)}
          onSubmit={data => updateMutation.mutate(data)}
          initial={einsatz}
        />
      )}
    </div>
  );
}