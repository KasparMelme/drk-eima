import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Users, Truck, Activity } from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';
import RecentEinsaetze from '../components/dashboard/RecentEinsaetze';
import PersonalUebersicht from '../components/dashboard/PersonalUebersicht';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const { data: einsaetze = [], isLoading: loadingE } = useQuery({
    queryKey: ['einsaetze'],
    queryFn: () => base44.entities.Einsatz.list('-created_date', 50),
  });

  const { data: helfer = [], isLoading: loadingH } = useQuery({
    queryKey: ['helfer'],
    queryFn: () => base44.entities.Helfer.list(),
  });

  const { data: fahrzeuge = [], isLoading: loadingF } = useQuery({
    queryKey: ['fahrzeuge'],
    queryFn: () => base44.entities.Fahrzeug.list(),
  });

  const isLoading = loadingE || loadingH || loadingF;
  const aktiveEinsaetze = einsaetze.filter(e => e.status === 'aktiv');
  const verfuegbareHelfer = helfer.filter(h => h.status === 'verfuegbar');
  const einsatzbereite = fahrzeuge.filter(f => f.status === 'einsatzbereit');

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div><Skeleton className="h-8 w-48" /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <Skeleton className="h-64 rounded-xl lg:col-span-2" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Übersicht aller Einsatzressourcen</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Aktive Einsätze" value={aktiveEinsaetze.length} icon={Activity} accent="bg-primary/10" />
        <StatCard label="Geplante Einsätze" value={einsaetze.filter(e => e.status === 'geplant').length} icon={AlertTriangle} accent="bg-blue-100" />
        <StatCard label="Verfügbare Helfer" value={verfuegbareHelfer.length} icon={Users} accent="bg-green-100" />
        <StatCard label="Einsatzbereite Fzg." value={einsatzbereite.length} icon={Truck} accent="bg-yellow-100" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentEinsaetze einsaetze={einsaetze} />
        </div>
        <PersonalUebersicht helfer={helfer} />
      </div>
    </div>
  );
}