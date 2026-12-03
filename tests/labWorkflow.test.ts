import { describe, expect, it } from 'vitest';
import { addLabNote, createLabBooking, labSeed, nextLabStatus } from '../src/modules/lab/labModel';
import { clinicLoginTarget, friendlyAuthError, safeLoginTarget } from '../src/modules/auth/loginPresentation';

describe('treinamento isolado',()=>{
  const free={patientId:'pac-c',professionalId:'equipe-a',resourceId:'cadeira-1',start:570};
  it('reserva uma janela livre e impede duplicata sem alterar as fixtures',()=>{
    const result=createLabBooking(free,labSeed);
    expect(result).toEqual({booking:{...free,id:'lab-3',end:600,status:'confirmed'}});
    if(!('booking' in result))throw Error('fixture inválida');
    expect(createLabBooking(free,[...labSeed,result.booking])).toEqual({error:'Já existe um horário para esse profissional.'});
    expect(labSeed).toHaveLength(2);
  });
  it('impede sobreposição de cadeira ou paciente em outra equipe',()=>{
    expect(createLabBooking({...free,start:540,professionalId:'equipe-b'},labSeed)).toEqual({error:'Já existe um horário nessa cadeira.'});
    expect(createLabBooking({...free,start:540,professionalId:'equipe-b',resourceId:'cadeira-2',patientId:'pac-a'},labSeed)).toEqual({error:'Já existe um horário para esse paciente.'});
  });
  it('ignora horários cancelados e rejeita valores fora do conjunto fictício',()=>{
    expect(createLabBooking({...free,start:540},labSeed.map(row=>({...row,status:'cancelled'})))).toHaveProperty('booking');
    expect(createLabBooking({...free,patientId:'real',start:0},labSeed)).toHaveProperty('error');
  });
  it('registra somente opção fictícia em atendimento concluído, uma vez',()=>{
    const seed=labSeed[0];
    expect(nextLabStatus(seed.status,'advance')).toBe('checked_in');
    expect(nextLabStatus('checked_in','advance')).toBe('completed');
    expect(nextLabStatus('completed','cancel')).toBe('completed');
    expect(nextLabStatus('cancelled','advance')).toBe('cancelled');
    expect(addLabNote(seed,'Acolhimento registrado',[])).toBeNull();
    const completed={...seed,status:'completed'} as const;
    expect(addLabNote(completed,'Texto arbitrário',[])).toBeNull();
    const note=addLabNote(completed,'Acolhimento registrado',[]);
    expect(note).toEqual({bookingId:seed.id,patientId:seed.patientId,label:'Acolhimento registrado'});
    expect(addLabNote(completed,'Acolhimento registrado',[note!])).toBeNull();
  });
});

describe('apresentação do login',()=>{
  it('preserva rotas internas e descarta caminhos externos ou ambíguos',()=>{
    expect(safeLoginTarget('/clinica-1/app/agenda')).toBe('/clinica-1/app/agenda');
    for(const path of ['/login','//exemplo.com','/\\exemplo.com','https://exemplo.com','/%2Fexemplo.com','/app?destino=x',null]) expect(safeLoginTarget(path)).toBeNull();
    expect(safeLoginTarget('/platform')).toBe('/platform');
    expect(clinicLoginTarget(' Clínica')).toBeNull();
    expect(clinicLoginTarget(' clinica-azul ')).toBe('/clinica-azul/app');
    expect(clinicLoginTarget('//clinica-azul')).toBeNull();
  });
  it('não distingue conta inexistente de senha incorreta e dá um erro útil de rede',()=>{
    expect(friendlyAuthError({code:'auth/user-not-found'})).toBe(friendlyAuthError({code:'auth/wrong-password'}));
    expect(friendlyAuthError({code:'auth/network-request-failed'})).toContain('conexão');
  });
});
