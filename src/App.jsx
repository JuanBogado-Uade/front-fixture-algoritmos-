import React, { useEffect, useState } from "react";

const API_BASE = "http://127.0.0.1:8000"; // adjust if your backend runs elsewhere

function useApi(path, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const call = async (method = "GET", body = null) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_BASE + "/api" + path + (options.queryString || ""), {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : null,
      });
      const text = await res.text();
      let payload = null;
      try { payload = text ? JSON.parse(text) : null; } catch(e) { payload = text; }
      if (!res.ok) throw new Error((payload && payload.detail) ? JSON.stringify(payload.detail) : res.statusText);
      setData(payload);
      return payload;
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, call, setData };
}

export default function App() {
  return (
    <div style={styles.app}>
      <Header />
      <div style={styles.container}>
        <div style={styles.column}>
          <TeamsPanel />
          <FixturePanel />
        </div>
        <div style={styles.column}>
          <StandingsPanel />
        </div>
      </div>
      <Footer />
    </div>
  );
}

function Header() {
  const api = useApi(`/`);
  useEffect(() => { api.call().catch(()=>{}); }, []);
  return (
    <header style={styles.header}>
      <div>
        <h1 style={{margin:0}}>Fixture & Tabla - Proyecto</h1>
        <p style={{margin:0, fontSize:14, color:'#ddd'}}>{api.data ? api.data.titulo_proyecto : 'Cargando...'}</p>
      </div>
      <div style={{textAlign:'right'}}>
        <small>Backend: FastAPI • Frontend: React (Vite)</small>
      </div>
    </header>
  );
}

function TeamsPanel(){
  const listApi = useApi(`/teams`);
  const createApi = useApi(`/teams`);
  const deleteApi = useApi(`/teams`);
  const generateApi = useApi(`/fixture/generate`);

  useEffect(() => { listApi.call().catch(()=>{}); }, []);

  const handleCreate = async (team) => {
    try{
      await createApi.call('POST', team);
      await listApi.call();
    }catch(e){ /* handled in hook */ }
  };

  const handleDelete = async (id) => {
    if(!confirm('¿Eliminar equipo?')) return;
    try{
      await deleteApi.call('DELETE', null, `${id}`);
    }catch(e){}
    // delete route is /teams/{team_id}
    // call fetch directly
    try{
      const res = await fetch(API_BASE + '/api/teams/' + id, {method:'DELETE'});
      if(!res.ok) throw new Error('Error eliminando');
      await listApi.call();
    }catch(e){ alert('Error: '+ e.message); }
  };

  const handleGenerate = async () => {
    try{
      await generateApi.call('POST');
      alert('Fixture generado');
    }catch(e){ alert('Error al generar fixture: '+ generateApi.error); }
  };

  return (
    <div style={styles.card}>
      <h2>Equipos</h2>
      <CreateTeamForm onCreate={handleCreate} submitting={createApi.loading} />
      <div style={{marginTop:12}}>
        {listApi.loading ? <p>Cargando equipos...</p> : (
          <ul style={styles.list}>
            {(listApi.data || []).map(t => (
              <li key={t.id} style={styles.listItem}>
                <div>
                  <strong>{t.name}</strong>
                  <div style={{fontSize:12, color:'#666'}}>{(t.titulares||[]).length} titulares • {(t.suplentes||[]).length} suplentes</div>
                </div>
                <div>
                  <button onClick={()=>handleDelete(t.id)} style={styles.smallBtn}>Borrar</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div style={{marginTop:10}}>
        <button onClick={handleGenerate} style={styles.btn}>Generar Fixture</button>
      </div>
    </div>
  );
}

function CreateTeamForm({onCreate, submitting}){
  const [name, setName] = useState('');
  const [titularesText, setTitularesText] = useState('');
  const [suplentesText, setSuplentesText] = useState('');

  const submit = (e) =>{
    e.preventDefault();
    const titulares = titularesText.split(',').map(s=>s.trim()).filter(Boolean);
    const suplentes = suplentesText.split(',').map(s=>s.trim()).filter(Boolean);
    onCreate({name, titulares, suplentes});
    setName(''); setTitularesText(''); setSuplentesText('');
  };

  return (
    <form onSubmit={submit} style={styles.form}>
      <input placeholder="Nombre del equipo" value={name} onChange={e=>setName(e.target.value)} style={styles.input} required />
      <textarea placeholder="Titulares (separados por coma)" value={titularesText} onChange={e=>setTitularesText(e.target.value)} style={styles.textarea} />
      <input placeholder="Suplentes (coma)" value={suplentesText} onChange={e=>setSuplentesText(e.target.value)} style={styles.input} />
      <button type="submit" disabled={submitting} style={styles.btn}>{submitting ? 'Creando...' : 'Crear Equipo'}</button>
    </form>
  );
}

function FixturePanel(){
  const fixtureApi = useApi(`/fixture`);
  const postResultApi = useApi(`/matches/`); // we'll call endpoint directly
  useEffect(()=>{ fixtureApi.call().catch(()=>{}); }, []);

  const handleRegister = async (match) => {
    const team_id = prompt('Ingrese team_id (home o away id) that scored (exact id):');
    const scoreStr = prompt('Ingrese goles para el equipo (número entero):');
    const score = Number(scoreStr);
    if(!team_id || isNaN(score)) return alert('Entrada inválida');

    try{
      // POST /matches/{match_id}/result?team_id=...&score=...
      const url = `${API_BASE}/matches/${match.id}/result?team_id=${encodeURIComponent(team_id)}&score=${score}`;
      const res = await fetch(url, {method:'POST'});
      if(!res.ok){ const txt = await res.text(); throw new Error(txt); }
      const updated = await res.json();
      alert('Resultado registrado');
      await fixtureApi.call();
    }catch(e){ alert('Error: '+e.message); }
  };

  return (
    <div style={styles.card}>
      <h2>Fixture</h2>
      {fixtureApi.loading ? <p>Cargando fixture...</p> : (
        <div>
          {(fixtureApi.data || []).length === 0 && <p>No hay partidos generados.</p>}
          <ul style={styles.list}>
            {(fixtureApi.data || []).map(m => (
              <li key={m.id} style={styles.matchItem}>
                <div>
                  <div style={{fontWeight:600}}>{m.home_name} <small>({m.home})</small> vs {m.away_name} <small>({m.away})</small></div>
                  <div style={{fontSize:13, color:'#666'}}>Ronda {m.round} • {m.played ? `Resultado: ${m.home_goals}-${m.away_goals}` : 'Sin jugar'}</div>
                </div>
                <div>
                  <button onClick={()=>handleRegister(m)} style={styles.smallBtn}>Registrar resultado</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function StandingsPanel(){
  const standingsApi = useApi(`/standings`);
  useEffect(()=>{ standingsApi.call().catch(()=>{}); }, []);

  return (
    <div style={styles.card}>
      <h2>Tabla de Posiciones</h2>
      {standingsApi.loading ? <p>Cargando tabla...</p> : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th>#</th>
              <th>Equipo</th>
              <th>Pts</th>
              <th>PJ</th>
              <th>PG</th>
              <th>PE</th>
              <th>PP</th>
              <th>GF</th>
              <th>GC</th>
              <th>GD</th>
            </tr>
          </thead>
          <tbody>
            {(standingsApi.data || []).map((row, idx) => (
              <tr key={row.team_id}>
                <td>{idx+1}</td>
                <td>{row.team_name}</td>
                <td>{row.PTS}</td>
                <td>{row.PJ}</td>
                <td>{row.PG}</td>
                <td>{row.PE}</td>
                <td>{row.PP}</td>
                <td>{row.GF}</td>
                <td>{row.GC}</td>
                <td>{row.GD}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function Footer(){
  return (
    <footer style={styles.footer}>
      <small>Proyecto - Fixture y Tabla • Hecho con React + Vite</small>
    </footer>
  );
}

const styles = {
  app: { fontFamily: 'Inter, system-ui, sans-serif', minHeight: '100vh', background:'#f6f8fa', color:'#222' },
  header: { display:'flex', justifyContent:'space-between', padding:20, borderBottom:'1px solid #eee', background:'#0b5cff', color:'white' },
  container: { display:'flex', gap:16, padding:20, alignItems:'flex-start' },
  column: { flex:1, minWidth:320 },
  card: { background:'white', padding:16, borderRadius:8, boxShadow:'0 6px 18px rgba(17,24,39,0.06)' },
  form: { display:'flex', flexDirection:'column', gap:8 },
  input: { padding:8, borderRadius:6, border:'1px solid #ddd' },
  textarea: { padding:8, borderRadius:6, border:'1px solid #ddd', minHeight:60 },
  btn: { background:'#0b5cff', color:'white', padding:'8px 12px', borderRadius:6, border:'none', cursor:'pointer' },
  smallBtn: { background:'#eee', border:'none', padding:'6px 8px', borderRadius:6, cursor:'pointer' },
  list: { listStyle:'none', padding:0, margin:0, display:'grid', gap:8 },
  listItem: { display:'flex', justifyContent:'space-between', alignItems:'center', padding:8, borderRadius:6, border:'1px solid #f0f0f0' },
  matchItem: { display:'flex', justifyContent:'space-between', alignItems:'center', padding:8, borderRadius:6, border:'1px solid #f0f0f0' },
  table: { width:'100%', borderCollapse:'collapse' },
  footer: { padding:12, textAlign:'center', color:'#666' }
};
