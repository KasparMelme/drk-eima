import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

const typOptions = [
  { value: 'ktw', label: 'KTW' },
  { value: 'rtw', label: 'RTW' },
  { value: 'nef', label: 'NEF' },
  { value: 'gwsan', label: 'GW-San' },
  { value: 'mzf', label: 'MZF' },
  { value: 'kdow', label: 'KdoW' },
  { value: 'anhänger', label: 'Anhänger' },
  { value: 'sonstiges', label: 'Sonstiges' },
];

export default function FahrzeugForm({ open, onClose, onSubmit, initial }) {
  const [form, setForm] = useState(initial || {
    kennzeichen: '',
    typ: 'ktw',
    status: 'einsatzbereit',
    standort: '',
    funkrufname: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSubmit(form);
    setSaving(false);
  };

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{initial ? 'Fahrzeug bearbeiten' : 'Neues Fahrzeug'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Kennzeichen *</Label>
            <Input value={form.kennzeichen} onChange={e => update('kennzeichen', e.target.value)} required />
          </div>
          <div>
            <Label>Typ</Label>
            <Select value={form.typ} onValueChange={v => update('typ', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {typOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Funkrufname</Label>
            <Input value={form.funkrufname} onChange={e => update('funkrufname', e.target.value)} />
          </div>
          <div>
            <Label>Standort</Label>
            <Input value={form.standort} onChange={e => update('standort', e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Abbrechen</Button>
            <Button type="submit" disabled={saving || !form.kennzeichen}>{saving ? 'Speichern...' : 'Speichern'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}