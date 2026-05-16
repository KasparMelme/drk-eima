import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Search, Phone, Mail, Trash2 } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import HelferForm from '../components/personal/HelferForm';

const statusConfig = {
  verfuegbar: { label: 'Verfügbar', color: 'bg-green-100 text-green-700' },
  im_einsatz: { label: 'Im Einsatz', color: 'bg-primary/10 text-primary' },
  bereitschaft: { label: 'Bereitschaft', color: 'bg-yellow-100 text-yellow-700' },
  nicht_verfuegbar: { label: 'Nicht verfügbar', color: 'bg-muted text-muted-foreground' },
};

const funktionLabels = {
  helfer: 'Helfer',
  sanitaeter: 'Sanitäter',
  rettungssanitaeter: 'Rettungssanitäter',
  rettungsassistent: 'Rettungsassistent',
  notfallsanitaeter: 'Notfallsanitäter',
  einsatzleiter: 'Einsatzleiter',
  fahrer: 'Fahrer',
};

export default function Personal() {
  const [showForm, setShowForm] = useState(false);
  const [editHelfer, setEditHelfer] = useState(null);
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  const { data: helfer = [], isLoading } = useQuery({
    queryKey: ['helfer'],
    queryFn: () => base44.entities.Helfer.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Helfer.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['helfer'] });
      setShowForm(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Helfer.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['helfer'] });
      setEditHelfer(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Helfer.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['helfer'] }),
  });

  const handleStatusChange = (helferId, newStatus) => {
    updateMutation.mutate({ id: helferId, data: { status: newStatus } });
  };

  const filtered = helfer.filter(h =>
    !search || h.name?.toLowerCase().includes(search.toLowerCase()) || h.ortsverein?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Personal</h1>
          <p className="text-sm text-muted-foreground mt-1">{helfer.length} Helfer registriert</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Neuer Helfer
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Helfer suchen..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-36 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(h => (
            <Card key={h.id} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-sm">{h.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{funktionLabels[h.funktion] || h.funktion}</p>
                  {h.ortsverein && <p className="text-xs text-muted-foreground">{h.ortsverein}</p>}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Badge variant="secondary" className={`cursor-pointer text-[11px] ${statusConfig[h.status]?.color}`}>
                      {statusConfig[h.status]?.label || h.status}
                    </Badge>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {Object.entries(statusConfig).map(([key, cfg]) => (
                      <DropdownMenuItem key={key} onClick={() => handleStatusChange(h.id, key)}>
                        {cfg.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                {h.telefon && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{h.telefon}</span>}
                {h.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{h.email}</span>}
              </div>
              <div className="flex gap-2 mt-3 pt-3 border-t border-border">
                <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => setEditHelfer(h)}>
                  Bearbeiten
                </Button>
                <Button variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={() => deleteMutation.mutate(h.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <HelferForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={data => createMutation.mutate(data)}
      />
      {editHelfer && (
        <HelferForm
          open={!!editHelfer}
          onClose={() => setEditHelfer(null)}
          onSubmit={data => updateMutation.mutate({ id: editHelfer.id, data })}
          initial={editHelfer}
        />
      )}
    </div>
  );
}