import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { addLabNote, createLabBooking, labHour, labNoteOptions, labPeople, labRooms, labSeed, labSlots, labStatuses, labTeam, nextLabStatus, type BookingInput, type LabNote } from './labModel';
import './workflowLab.css';

type View = 'Inicio' | 'Agenda' | 'Pacientes' | 'Prontuário';
const views: View[] = ['Inicio','Agenda','Pacientes','Prontuário'];
const initialForm: BookingInput = {patientId:'pac-c',professionalId:'equipe-a',resourceId:'cadeira-1',start:570};
const who = (id: string) => labPeople.find(p=>p.id===id)?.label ?? 'Paciente fictício';
const professional = (id: string) => labTeam.find(p=>p.id===id)?.label ?? '';
const room = (id: string) => labRooms.find(p=>p.id===id)?.label ?? '';

export function WorkflowLab() {
  const [started,setStarted]=useState(false);
  const [view,setView]=useState<View>('Inicio');
  const [form,setForm]=useState(initialForm);
  const [rows,setRows]=useState(labSeed);
  const [notes,setNotes]=useState<LabNote[]>([]);
  const [patient,setPatient]=useState<string>('pac-a');
  const [query,setQuery]=useState('');
  const [note,setNote]=useState<string>(labNoteOptions[0]);
  const [notice,setNotice]=useState('');
  const [error,setError]=useState('');
  const [resetConfirm,setResetConfirm]=useState(false);
  const appointments=rows.filter(row=>row.patientId===patient).sort((a,b)=>a.start-b.start);
  const recordChoices=appointments.filter(row=>row.status==='completed'&&!notes.some(n=>n.bookingId===row.id));
  const [chosenBooking,setChosenBooking]=useState('');
  const recorded = notes.filter(n=>n.patientId===patient);
  const visiblePeople=labPeople.filter(p=>p.label.toLowerCase().includes(query.trim().toLowerCase()));
  const counts={appointments:rows.filter(row=>row.status!=='cancelled').length,arrived:rows.filter(row=>row.status==='checked_in').length,completed:rows.filter(row=>row.status==='completed').length};
  const go=(next:View)=>{setView(next);setError('');setNotice('');};
  const openRecord=(id:string)=>{setPatient(id);setChosenBooking('');go('Prontuário');};
  function book(e:FormEvent) {
    e.preventDefault();setNotice('');setError('');
    const next=createLabBooking(form,rows);
    if('error' in next){setError(next.error);return;}
    setRows(previous=>[...previous,next.booking]);setNotice('Horário fictício reservado às '+labHour(next.booking.start)+'.');
  }
  function update(id:string,action:'advance'|'cancel') {
    const current=rows.find(row=>row.id===id);if(!current)return;
    const status=nextLabStatus(current.status,action);
    setRows(previous=>previous.map(row=>row.id===id?{...row,status}:row));setError('');setNotice(who(current.patientId)+': '+labStatuses[status]+'.');
  }
  function saveNote(e:FormEvent) {
    e.preventDefault();const booking=recordChoices.find(x=>x.id===chosenBooking)??recordChoices[0];if(!booking)return;
    const next=addLabNote(booking,note,notes);if(!next)return;
    setNotes(previous=>[...previous,next]);setChosenBooking('');setNotice('Registro de exemplo adicionado ao histórico fictício.');
  }
  function reset() {
    setStarted(false);setRows(labSeed);setNotes([]);setForm(initialForm);setPatient('pac-a');setChosenBooking('');setQuery('');setNote(labNoteOptions[0]);setResetConfirm(false);go('Inicio');
  }
  return <main className="of-lab">
    <header className="of-lab-top"><Link to="/"><strong>O</strong> OdontoFlow</Link><span>AMBIENTE DE TREINO</span><Link to="/login">Área da equipe</Link></header>
    <aside className="of-lab-disclaimer" aria-label="Dados demonstrativos"><b>Somente dados fictícios.</b> Nada é enviado nem salvo. As mudanças somem ao recarregar a página.</aside>
    {!started ? <section className="of-lab-welcome" aria-labelledby="lab-intro">
      <span>GUIA INTERATIVO / CLÍNICA DEMONSTRAÇÃO</span>
      <h1 id="lab-intro">Treine a rotina<br/> da clínica.</h1>
      <p>Reserve um horário, acompanhe a chegada e registre um exemplo no prontuário. Nenhuma conta é necessária.</p>
      <ol><li><b>01</b> Agende um paciente fictício</li><li><b>02</b> Marque a chegada e a conclusão</li><li><b>03</b> Consulte o histórico e registre um exemplo</li></ol>
      <button className="of-lab-primary" type="button" onClick={()=>{setStarted(true);go('Inicio');}}>Começar treinamento</button>
    </section> : <>
      <nav className="of-lab-nav" aria-label="Seções do treinamento">
        {views.map(item=><button type="button" key={item} aria-current={view===item?'page':undefined} onClick={()=>go(item)}>{item==='Inicio'?'Início':item}</button>)}
        <button type="button" className="of-lab-reset" aria-expanded={resetConfirm} onClick={()=>setResetConfirm(value=>!value)}>Reiniciar treino</button>
      </nav>
      {resetConfirm&&<div className="of-lab-resetbox"><p>Apagar o progresso fictício desta sessão?</p><button type="button" onClick={reset}>Sim, reiniciar</button><button type="button" onClick={()=>setResetConfirm(false)}>Continuar treino</button></div>}
      <section className="of-lab-main" aria-labelledby="lab-heading">
        <span>CLÍNICA DEMONSTRAÇÃO / {view==='Inicio'?'VISÃO DO DIA':view.toUpperCase()}</span>
        <h1 id="lab-heading">{view==='Inicio'?'Hoje na clínica':view}</h1>
        {error&&<p className="of-lab-error" role="alert">{error}</p>}
        {notice&&<p className="of-lab-notice" role="status">{notice}</p>}
        {view==='Inicio'&&<>
          <div className="of-lab-stats"><div><b>{counts.appointments}</b><span>Horários ativos</span></div><div><b>{counts.arrived}</b><span>Chegaram</span></div><div><b>{counts.completed}</b><span>Concluídos</span></div></div>
          <div className="of-lab-card"><h2>Seu primeiro atendimento</h2><p>Reserve um horário livre e acompanhe o atendimento até o registro no histórico.</p><button className="of-lab-primary" type="button" onClick={()=>go('Agenda')}>Abrir agenda</button></div>
        </>}
        {view==='Agenda'&&<div className="of-lab-grid">
          <section className="of-lab-card"><h2>Horários do dia</h2><ul className="of-lab-list">{[...rows].sort((a,b)=>a.start-b.start).map(row=><li key={row.id}>
            <div><b>{labHour(row.start)} · {who(row.patientId)}</b><small>{professional(row.professionalId)} · {room(row.resourceId)}</small><span>{labStatuses[row.status]}</span></div>
            <div className="of-lab-actions">
              {row.status==='confirmed'||row.status==='checked_in'?<><button type="button" onClick={()=>update(row.id,'advance')}>{row.status==='confirmed'?'Marcar chegada':'Concluir atendimento'}</button><button type="button" onClick={()=>update(row.id,'cancel')}>Cancelar horário</button></>:null}
              {row.status!=='cancelled'&&<button type="button" onClick={()=>openRecord(row.patientId)}>Ver prontuário</button>}
            </div>
          </li>)}</ul></section>
          <section className="of-lab-card"><h2>Reservar horário</h2><p>Selecione opções fictícias. Experimente também um horário ocupado.</p>
            <form className="of-lab-form" onSubmit={book}>
              <label>Paciente<select value={form.patientId} onChange={e=>setForm({...form,patientId:e.target.value})}>{labPeople.map(o=><option value={o.id} key={o.id}>{o.label}</option>)}</select></label>
              <label>Profissional<select value={form.professionalId} onChange={e=>setForm({...form,professionalId:e.target.value})}>{labTeam.map(o=><option value={o.id} key={o.id}>{o.label}</option>)}</select></label>
              <label>Cadeira<select value={form.resourceId} onChange={e=>setForm({...form,resourceId:e.target.value})}>{labRooms.map(o=><option value={o.id} key={o.id}>{o.label}</option>)}</select></label>
              <label>Horário<select value={form.start} onChange={e=>setForm({...form,start:Number(e.target.value)})}>{labSlots.map(o=><option value={o} key={o}>{labHour(o)}</option>)}</select></label>
              <button className="of-lab-primary" type="submit">Reservar horário fictício</button>
            </form>
          </section>
        </div>}
        {view==='Pacientes'&&<section className="of-lab-card of-lab-form">
          <label>Buscar pacientes fictícios<input value={query} maxLength={34} onChange={e=>setQuery(e.target.value)} placeholder="Ex.: Paciente A" autoComplete="off" /></label>
          <p role="status">{visiblePeople.length} {visiblePeople.length===1?'resultado':'resultados'}</p>
          {!visiblePeople.length?<p>Nenhum dos exemplos corresponde à busca.</p>:<ul className="of-lab-list">{visiblePeople.map(item=><li key={item.id}><b>{item.label}</b><button type="button" onClick={()=>openRecord(item.id)}>Ver prontuário de {item.label}</button></li>)}</ul>}
        </section>}
        {view==='Prontuário'&&<div className="of-lab-grid">
          <section className="of-lab-card"><div className="of-lab-form"><label>Paciente fictício<select value={patient} onChange={e=>openRecord(e.target.value)}>{labPeople.map(item=><option value={item.id} key={item.id}>{item.label}</option>)}</select></label></div><h2>Histórico de {who(patient)}</h2>
            {!appointments.length?<p>Sem horários fictícios para este paciente.</p>:<ul className="of-lab-list">{appointments.map(row=><li key={row.id}><b>{labHour(row.start)} · {labStatuses[row.status]}</b><small>{professional(row.professionalId)} · {room(row.resourceId)}</small></li>)}</ul>}
            <h3>Registros de exemplo</h3>{recorded.length?<ul>{recorded.map(item=><li key={item.bookingId}>{item.label}</li>)}</ul>:<p>Nenhum registro de exemplo neste histórico.</p>}
          </section>
          <section className="of-lab-card"><h2>Registrar exemplo</h2>
            {!recordChoices.length?<><p>Conclua um atendimento fictício antes de adicionar um registro. Cada atendimento aceita um registro neste treino.</p><button type="button" onClick={()=>go('Agenda')}>Voltar à agenda</button></>:<form className="of-lab-form" onSubmit={saveNote}>
              <label>Atendimento concluído<select value={recordChoices.some(x=>x.id===chosenBooking)?chosenBooking:recordChoices[0].id} onChange={e=>setChosenBooking(e.target.value)}>{recordChoices.map(row=><option value={row.id} key={row.id}>{labHour(row.start)} · {professional(row.professionalId)}</option>)}</select></label>
              <label>Registro fictício<select value={note} onChange={e=>setNote(e.target.value)}>{labNoteOptions.map(option=><option key={option}>{option}</option>)}</select></label>
              <button className="of-lab-primary" type="submit">Adicionar registro de exemplo</button>
            </form>}
          </section>
        </div>}
      </section>
    </>}
  </main>;
}
