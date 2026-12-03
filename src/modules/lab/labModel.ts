import { findScheduleConflict, overlaps } from '../scheduling/availability';

export const labPeople = [
  { id: 'pac-a', label: 'Paciente A', initials: 'PA' },
  { id: 'pac-b', label: 'Paciente B', initials: 'PB' },
  { id: 'pac-c', label: 'Paciente C', initials: 'PC' },
] as const;
export const labTeam = [{ id: 'equipe-a', label: 'Profissional A' },{ id: 'equipe-b', label: 'Profissional B' }] as const;
export const labRooms = [{ id: 'cadeira-1', label: 'Cadeira 1' },{ id: 'cadeira-2', label: 'Cadeira 2' }] as const;
export const labSlots = [540,570,600,630,660,690,840,870,900,930] as const;
export const labNoteOptions = ['Acolhimento registrado', 'Orientações de retorno anotadas'] as const;
export type BookingInput = { patientId: string; professionalId: string; resourceId: string; start: number };
export type LabStatus = 'confirmed' | 'checked_in' | 'completed' | 'cancelled';
export type LabBooking = BookingInput & { id: string; end: number; status: LabStatus };
export type LabNote = { bookingId: string; patientId: string; label: typeof labNoteOptions[number] };
export const labStatuses = { confirmed: 'Confirmado', checked_in: 'Chegou', completed: 'Concluído', cancelled: 'Cancelado' } as const;
export const labSeed: LabBooking[] = [
  { id: 'lab-1', patientId: 'pac-a', professionalId: 'equipe-a', resourceId: 'cadeira-1', start: 540, end: 570, status: 'confirmed' },
  { id: 'lab-2', patientId: 'pac-b', professionalId: 'equipe-b', resourceId: 'cadeira-2', start: 600, end: 630, status: 'checked_in' },
];

export function createLabBooking(input: BookingInput, rows: readonly LabBooking[]): { booking: LabBooking } | { error: string } {
  if (!labPeople.some(x=>x.id===input.patientId) || !labTeam.some(x=>x.id===input.professionalId) || !labRooms.some(x=>x.id===input.resourceId) || !labSlots.some(x=>x===input.start)) return {error:'Escolha um paciente, uma pessoa da equipe, uma cadeira e um horário fictícios.'};
  const candidate = { ...input, end: input.start + 30 };
  const conflict = findScheduleConflict(candidate, [...rows]);
  if (conflict) return {error:conflict === 'professional' ? 'Já existe um horário para esse profissional.' : 'Já existe um horário nessa cadeira.'};
  if (rows.some(row=>row.status!=='cancelled' && row.patientId===input.patientId && overlaps(candidate,row))) return {error:'Já existe um horário para esse paciente.'};
  return {booking:{...candidate,id:'lab-'+(rows.length+1),status:'confirmed'}};
}
export function nextLabStatus(status: LabStatus, action: 'advance' | 'cancel'): LabStatus {
  if (status==='cancelled'||status==='completed') return status;
  if(action==='cancel') return 'cancelled';
  return status==='confirmed'?'checked_in':'completed';
}
export function addLabNote(booking: LabBooking, label: string, notes: readonly LabNote[]): LabNote | null {
  const item = labNoteOptions.find(option=>option===label);
  if (booking.status!=='completed'||!item||notes.some(note=>note.bookingId===booking.id)) return null;
  return {bookingId:booking.id,patientId:booking.patientId,label:item};
}
export const labHour=(minutes:number)=>String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
