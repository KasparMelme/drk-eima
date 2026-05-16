import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

const funktionOptions = [
  { value: 'helfer', label: 'Helfer' },
  { value: 'sanitaeter', label: 'Sanitäter' },
  { value: 'rettungssanitaeter', label: 'Rettungssanitäter' },
  { value: 'rettungsassistent', label: 'Rettungsassistent' },
  { value: 'notfallsanitaeter', label: 'Notfallsanitäter' },
  { value: 'einsatzleiter', label: 'Einsatzleiter' },
  { value: 'fahrer', label: 'Fahrer' },
];

export default function HelferForm({ open, onClose, onSubmit, initial }) {
  const [form, setForm] = useState(initial || {
    name: '',
    funktion: 'helfer',
    status: 'verfuegbar',
    telefon: '',
    email: '',
    ortsverein: '',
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
          <DialogTitle>{initial ? 'Helfer bearbeiten' : 'Neuer Helfer'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Name *</Label>
            <Input value={form.name} onChange={e => update('name', e.target.value)} required />
          </div>
          <div>
            <Label>Funktion</Label>
            <Select value={form.funktion} onValueChange={v => update('funktion', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {funktionOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Telefon</Label>
              <Input value={form.telefon} onChange={e => update('telefon', e.target.value)} />
            </div>
            <div>
              <Label>E-Mail</Label>
              <Input type="email" value={form.email} onChange={e => update('email', e.target.value)} />
            </div>
          </div>
          <div>
            <Label>Ortsverein</Label>
            <Input value={form.ortsverein} onChange={e => update('ortsverein', e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Abbrechen</Button>
            <Button type="submit" disabled={saving || !form.name}>{saving ? 'Speichern...' : 'Speichern'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}