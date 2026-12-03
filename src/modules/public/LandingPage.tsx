import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './landing.css';

const appointments = [
  { time: '09:00', room: 'Cadeira 1', person: 'Paciente A', reason: 'Avaliação', status: 'Confirmado' },
  { time: '10:30', room: 'Cadeira 2', person: 'Paciente B', reason: 'Limpeza', status: 'A confirmar' },
  { time: '14:00', room: 'Cadeira 1', person: 'Paciente C', reason: 'Retorno', status: 'Confirmado' },
];
const filters = ['Todos', 'Confirmado', 'A confirmar'] as const;

export function LandingPage() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#tour') document.getElementById('tour')?.scrollIntoView();
  }, [hash]);

  const [view, setView] = useState<'agenda' | 'record'>('agenda');
  const [filter, setFilter] = useState<(typeof filters)[number]>('Todos');
  const visible = appointments.filter((item) => filter === 'Todos' || filter === item.status);

  return <main className="of-landing">
    <header className="of-nav marketing-container">
      <Link className="of-brand" to="/"><span aria-hidden="true">O</span> OdontoFlow</Link>
      <nav aria-label="Navegação principal"><a href="#recursos">Recursos</a><Link to="/precos">Planos</Link></nav>
      <Link className="of-login" to="/platform">Área da equipe →</Link>
    </header>
    <section className="of-hero marketing-container">
      <div>
        <span className="of-kicker"><i /> GESTÃO ODONTOLÓGICA</span>
        <h1>A rotina da clínica, <em>em ordem.</em></h1>
        <p>Organize horários por profissional e cadeira. Na consulta, encontre o histórico do paciente sem procurar em outro lugar.</p>
        <div className="of-actions"><a className="of-cta" href="#tour">Experimentar a demo <span aria-hidden="true">↓</span></a><Link to="/precos">Conhecer os planos →</Link></div>
        <small>Sem cadastro · Dados fictícios</small>
      </div>
      <div className="of-art" aria-hidden="true">
        <svg viewBox="0 0 420 420" fill="none"><circle cx="210" cy="210" r="182"/><circle cx="210" cy="210" r="132"/><circle cx="210" cy="210" r="88"/><path d="M28 210h364M210 28v364"/><path className="of-tooth" d="M208 116c27 0 35-15 63-12 35 4 57 31 53 63-3 28-19 44-25 75-5 32-12 71-29 71-15 0-18-25-23-47-5-23-15-37-29-37s-25 14-30 37c-5 22-8 47-23 47-17 0-24-39-29-71-5-27-20-44-24-71-5-36 17-62 51-66 23-3 35 11 45 11Z"/><path className="of-tooth" d="M173 143c15 1 22 12 43 12 19 0 26-9 40-12"/><circle className="of-pin" cx="342" cy="210" r="5"/><circle className="of-pin" cx="210" cy="78" r="5"/></svg>
        <span>ODONTOFLOW / 01</span><span>AGENDA + PRONTUÁRIO</span>
      </div>
    </section>
    <section id="tour" className="of-tour">
      <div className="marketing-container">
        <div className="of-section-title"><span className="of-kicker">01 / POR DENTRO</span><h2>Experimente uma rotina de consultório.</h2><p>Filtre os horários e veja um exemplo de prontuário. É um tour: nada aqui é enviado ou salvo.</p></div>
        <div className="of-console">
          <div className="of-console-head"><b>CONSULTÓRIO DEMONSTRAÇÃO</b><span>Dados fictícios</span></div>
          <div className="of-switch" role="group" aria-label="Escolher área da demonstração">
            <button type="button" aria-pressed={view === 'agenda'} onClick={() => setView('agenda')}>Agenda</button>
            <button type="button" aria-pressed={view === 'record'} onClick={() => setView('record')}>Prontuário</button>
          </div>
          {view === 'agenda' ? <div className="of-console-body" key="agenda">
            <div className="of-console-title"><div><small>EXEMPLO DE EXPEDIENTE</small><h3>Horários do dia</h3></div><label>Filtrar horários<select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>{filters.map((status) => <option key={status}>{status}</option>)}</select></label></div>
            <p className="of-count" role="status">{visible.length} {visible.length === 1 ? 'horário' : 'horários'}</p>
            <ul className="of-rows">{visible.map((item) => <li key={item.time}><time>{item.time}</time><div><strong>{item.person}</strong><small>{item.reason} · {item.room}</small></div><span className={item.status === 'Confirmado' ? '' : 'of-pending'}>{item.status}</span></li>)}</ul>
          </div> : <div className="of-console-body" key="record"><div className="of-console-title"><div><small>EXEMPLO DE HISTÓRICO</small><h3>Paciente A</h3></div></div><ol className="of-rows"><li><time>09:00</time><div><strong>Registro de avaliação</strong><small>Incluído pela equipe do consultório fictício.</small></div></li><li><time>09:25</time><div><strong>Adendo ao atendimento</strong><small>O complemento aparece abaixo, sem substituir o registro original.</small></div></li></ol></div>}
        </div>
      </div>
    </section>
    <section id="recursos" className="of-resources marketing-container">
      <div className="of-section-title"><span className="of-kicker">02 / DA AGENDA AO ATENDIMENTO</span><h2>O que a equipe precisa em cada etapa.</h2></div>
      <div className="of-cards">
        <article><span>01 / RECEPÇÃO</span><h3>Reserve o horário certo.</h3><p>Organize a agenda por profissional e cadeira. A checagem de conflitos evita reservar o mesmo recurso para duas consultas.</p><Link to="/recursos/agenda">Conhecer a agenda →</Link></article>
        <article><span>02 / CONSULTÓRIO</span><h3>Encontre o histórico.</h3><p>Registre a evolução de cada atendimento. Se precisar corrigir ou complementar, o adendo mantém o original e indica a autoria.</p><a href="#tour" onClick={() => setView('record')}>Ver exemplo de prontuário ↑</a></article>
      </div>
    </section>
    <section className="of-plans marketing-container"><div><span className="of-kicker">03 / PLANOS</span><h2>Do consultório à equipe.</h2><p>Compare os limites de profissionais e veja o que está incluído em cada plano.</p></div><Link className="of-cta" to="/precos">Comparar planos →</Link></section>
    <footer className="of-footer marketing-container"><Link className="of-brand" to="/"><span aria-hidden="true">O</span> OdontoFlow</Link><Link to="/platform">Área da equipe →</Link></footer>
  </main>;
}
