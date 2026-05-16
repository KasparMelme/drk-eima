import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

const typOptions = [
  { value: 'sanitaetsdienst', label: 'Sanitätsdienst' },
  { value: 'katastrophenschutz', label: 'Katastrophenschutz' },
  { value: 'rettungsdienst', label: 'Rettungsdienst' },
  { value: 'betreuung', label: 'Betreuung' },
  { value: 'sucheinsatz', label: 'Sucheinsatz' },
  { value: 'sonstiges', label: 'Sonstiges' },
];

const prioritaetOptions = [
  { value: 'niedrig', label: 'Niedrig' },
  { value: 'mittel', label: 'Mittel' },
  { value: 'hoch', label: 'Hoch' },
  { value: 'kritisch', label: 'Kritisch' },
];

export default function EinsatzForm({ open, onClose, onSubmit, initial }) {
  const [form, setForm] = useState(initial || {
    titel: '',
    typ: 'sanitaetsdienst',
    prioritaet: 'mittel',
    ort: '',
    beschreibung: '',
    einsatzleiter: '',
    beginn: '',
    status: 'geplant',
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
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initial ? 'Einsatz bearbeiten' : 'Neuer Einsatz'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Titel *</Label>
            <Input value={form.titel} onChange={e => update('titel', e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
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
              <Label>Priorität</Label>
              <Select value={form.prioritaet} onValueChange={v => update('prioritaet', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {prioritaetOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Einsatzort</Label>
            <Input value={form.ort} onChange={e => update('ort', e.target.value)} />
          </div>
          <div>
            <Label>Einsatzleiter</Label>
            <Input value={form.einsatzleiter} onChange={e => update('einsatzleiter', e.target.value)} />
          </div>
          <div>
            <Label>Beginn</Label>
            <Input type="datetime-local" value={form.beginn} onChange={e => update('beginn', e.target.value)} />
          </div>
          <div>
            <Label>Beschreibung</Label>
            <Textarea value={form.beschreibung} onChange={e => update('beschreibung', e.target.value)} rows={3} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Abbrechen</Button>
            <Button type="submit" disabled={saving || !form.titel}>
              {saving ? 'Speichern...' : 'Speichern'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}