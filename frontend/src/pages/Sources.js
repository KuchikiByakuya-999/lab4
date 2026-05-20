import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';

export default function Sources() {
  const [sources, setSources] = useState([]);
  const [form, setForm] = useState({ name:'', url:'', trust_level:'neutral' });

  const fetchSources = () =>
    api.get('/sources').then((res) => setSources(res.data || []));

  useEffect(() => { fetchSources(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sources', form);
      toast.success('Source added');
      setForm({ name:'', url:'', trust_level:'neutral' });
      fetchSources();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    try {
      await api.delete(`/sources/${id}`);
      fetchSources();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div style={styles.page}>
      <h2>Media Sources</h2>
      <form onSubmit={handleCreate} style={styles.form}>
        <input style={styles.input} placeholder="Name" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input style={styles.input} placeholder="URL" value={form.url}
          onChange={(e) => setForm({ ...form, url: e.target.value })} />
        <select style={styles.input} value={form.trust_level}
          onChange={(e) => setForm({ ...form, trust_level: e.target.value })}>
          <option value="trusted">Trusted</option>
          <option value="neutral">Neutral</option>
          <option value="suspicious">Suspicious</option>
        </select>
        <button style={styles.btn} type="submit">Add Source</button>
      </form>

      <table style={styles.table}>
        <thead><tr><th>Name</th><th>URL</th><th>Trust</th><th>Actions</th></tr></thead>
        <tbody>
          {sources.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td><a href={s.url} target="_blank" rel="noreferrer">{s.url}</a></td>
              <td>{s.trust_level}</td>
              <td><button onClick={() => handleDelete(s.id)} style={styles.delBtn}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  page: { padding:'2rem', fontFamily:'sans-serif' },
  form: { display:'flex', gap:'0.5rem', marginBottom:'1.5rem', flexWrap:'wrap' },
  input: { padding:'0.5rem', border:'1px solid #ccc', borderRadius:'4px' },
  btn: { padding:'0.5rem 1rem', background:'#1677ff', color:'#fff', border:'none', borderRadius:'4px', cursor:'pointer' },
  table: { width:'100%', borderCollapse:'collapse', background:'#fff' },
  delBtn: { background:'#ff4d4f', color:'#fff', border:'none', borderRadius:'4px', padding:'2px 8px', cursor:'pointer' },
};