import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Search, MapPin, Radio, Trash2 } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import FahrzeugForm from '../components/fahrzeuge/FahrzeugForm';

const statusConfig = {
  einsatzbereit: { label: 'Einsatzbereit', color: 'bg-green-100 text-green-700' },
  im_einsatz: { label: 'Im Einsatz', color: 'bg-primary/10 text-primary' },
  in_wartung: { label: 'In Wartung', color: 'bg-yellow-100 text-yellow-700' },
  ausser_dienst: { label: 'Außer Dienst', color: 'bg-muted text-muted-foreground' },
};

const typLabels = {
  ktw: 'KTW',
  rtw: 'RTW',
  nef: 'NEF',
  gwsan: 'GW-San',
  mzf: 'MZF',
  kdow: 'KdoW',
  'anhänger': 'Anhänger',
  sonstiges: 'Sonstiges',
};

export default function Fahrzeuge() {
  const [showForm, setShowForm] = useState(false);
  const [editFahrzeug, setEditFahrzeug] = useState(null);
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  const { data: fahrzeuge = [], isLoading } = useQuery({
    queryKey: ['fahrzeuge'],
    queryFn: () => base44.entities.Fahrzeug.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Fahrzeug.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fahrzeuge'] });
      setShowForm(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Fahrzeug.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fahrzeuge'] });
      setEditFahrzeug(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Fahrzeug.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fahrzeuge'] }),
  });

  const handleStatusChange = (fzgId, newStatus) => {
    updateMutation.mutate({ id: fzgId, data: { status: newStatus } });
  };

  const filtered = fahrzeuge.filter(f =>
    !search || f.kennzeichen?.toLowerCase().includes(search.toLowerCase()) || f.funkrufname?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Fahrzeuge</h1>
          <p className="text-sm text-muted-foreground mt-1">{fahrzeuge.length} Fahrzeuge registriert</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Neues Fahrzeug
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Fahrzeuge suchen..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(f => (
            <Card key={f.id} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm">{f.kennzeichen}</h3>
                    <Badge variant="outline" className="text-[11px]">{typLabels[f.typ] || f.typ}</Badge>
                  </div>
                  {f.funkrufname && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Radio className="w-3 h-3" />{f.funkrufname}
                    </p>
                  )}
                  {f.standort && (
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />{f.standort}
                    </p>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Badge variant="secondary" className={`cursor-pointer text-[11px] ${statusConfig[f.status]?.color}`}>
                      {statusConfig[f.status]?.label || f.status}
                    </Badge>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {Object.entries(statusConfig).map(([key, cfg]) => (
                      <DropdownMenuItem key={key} onClick={() => handleStatusChange(f.id, key)}>
                        {cfg.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex gap-2 mt-3 pt-3 border-t border-border">
                <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => setEditFahrzeug(f)}>
                  Bearbeiten
                </Button>
                <Button variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={() => deleteMutation.mutate(f.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <FahrzeugForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={data => createMutation.mutate(data)}
      />
      {editFahrzeug && (
        <FahrzeugForm
          open={!!editFahrzeug}
          onClose={() => setEditFahrzeug(null)}
          onSubmit={data => updateMutation.mutate({ id: editFahrzeug.id, data })}
          initial={editFahrzeug}
        />
      )}
    </div>
  );
}