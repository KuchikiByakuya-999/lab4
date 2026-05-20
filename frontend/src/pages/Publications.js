import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = {
  new: '#1677ff', in_review: '#faad14', verified: '#52c41a',
  suspicious: '#fa8c16', debunked: '#ff4d4f',
};

export default function Publications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pubs, setPubs] = useState([]);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchPubs = () => {
    const params = new URLSearchParams({ page, limit: 10 });
    if (statusFilter) params.append('status', statusFilter);
    api.get(`/publications?${params}`)
      .then((res) => setPubs(res.data || []))
      .catch(() => toast.error('Failed to load publications'));
  };

  useEffect(() => { fetchPubs(); }, [page, statusFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this publication?')) return;
    try {
      await api.delete(`/publications/${id}`);
      toast.success('Deleted');
      fetchPubs();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h2>Publications</h2>
        <div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={styles.select}>
            <option value="">All statuses</option>
            {['new','in_review','verified','suspicious','debunked'].map(s =>
              <option key={s} value={s}>{s}</option>)}
          </select>
          {['editor','admin'].includes(user?.role) && (
            <button onClick={() => navigate('/publications/new')} style={styles.addBtn}>+ Add</button>
          )}
        </div>
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            <th>Title</th><th>Status</th><th>Source</th><th>Date</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pubs.map((p) => (
            <tr key={p.id}>
              <td><Link to={`/publications/${p.id}`}>{p.title}</Link></td>
              <td>
                <span style={{ ...styles.badge, background: STATUS_COLORS[p.status] || '#ccc' }}>
                  {p.status}
                </span>
              </td>
              <td>{p.source_id}</td>
              <td>{new Date(p.created_at).toLocaleDateString()}</td>
              <td>
                {user?.role === 'admin' && (
                  <button onClick={() => handleDelete(p.id)} style={styles.delBtn}>Delete</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={styles.pagination}>
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>←</button>
        <span style={{ margin: '0 1rem' }}>Page {page}</span>
        <button onClick={() => setPage(p => p + 1)} disabled={pubs.length < 10}>→</button>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '2rem', fontFamily: 'sans-serif' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' },
  select: { marginRight:'1rem', padding:'0.4rem', borderRadius:'4px', border:'1px solid #ccc' },
  addBtn: { padding:'0.4rem 1rem', background:'#52c41a', color:'#fff', border:'none', borderRadius:'4px', cursor:'pointer' },
  table: { width:'100%', borderCollapse:'collapse', background:'#fff' },
  badge: { padding:'2px 8px', borderRadius:'12px', color:'#fff', fontSize:'0.8rem' },
  delBtn: { background:'#ff4d4f', color:'#fff', border:'none', borderRadius:'4px', padding:'2px 8px', cursor:'pointer' },
  pagination: { marginTop:'1rem', textAlign:'center' },
};