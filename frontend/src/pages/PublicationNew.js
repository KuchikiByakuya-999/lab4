import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';

export default function PublicationNew() {
  const navigate = useNavigate();
  const [sources, setSources] = useState([]);
  const [form, setForm] = useState({ title:'', content:'', url:'', source_id:'' });

  useEffect(() => {
    api.get('/sources').then((res) => setSources(res.data || []));
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content || !form.url || !form.source_id) {
      toast.error('Fill in all fields');
      return;
    }
    try {
      await api.post('/publications', { ...form, source_id: parseInt(form.source_id) });
      toast.success('Publication created');
      navigate('/publications');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create');
    }
  };

  return (
    <div style={styles.page}>
      <h2>New Publication</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <input style={styles.input} name="title" placeholder="Title"
          value={form.title} onChange={handleChange} />
        <input style={styles.input} name="url" placeholder="URL"
          value={form.url} onChange={handleChange} />
        <select style={styles.input} name="source_id" value={form.source_id} onChange={handleChange}>
          <option value="">Select source</option>
          {sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <textarea style={{ ...styles.input, height:'150px' }} name="content"
          placeholder="Content" value={form.content} onChange={handleChange} />
        <button style={styles.btn} type="submit">Create</button>
      </form>
    </div>
  );
}

const styles = {
  page: { padding:'2rem', maxWidth:'600px', margin:'0 auto', fontFamily:'sans-serif' },
  form: { display:'flex', flexDirection:'column', gap:'1rem' },
  input: { padding:'0.6rem', borderRadius:'4px', border:'1px solid #ccc', fontSize:'1rem' },
  btn: { padding:'0.7rem', background:'#1677ff', color:'#fff', border:'none', borderRadius:'4px', cursor:'pointer', fontSize:'1rem' },
};