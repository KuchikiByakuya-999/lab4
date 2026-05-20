import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['new', 'in_review', 'verified', 'suspicious', 'debunked'];

export default function PublicationDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pub, setPub] = useState(null);

  useEffect(() => {
    api.get(`/publications/${id}`)
      .then((res) => setPub(res.data))
      .catch(() => { toast.error('Not found'); navigate('/publications'); });
  }, [id]);

  const changeStatus = async (status) => {
    try {
      await api.patch(`/publications/${id}/status`, { status });
      setPub({ ...pub, status });
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (!pub) return <div style={{ padding:'2rem' }}>Loading...</div>;

  return (
    <div style={styles.page}>
      <button onClick={() => navigate('/publications')} style={styles.back}>← Back</button>
      <h2>{pub.title}</h2>
      <p><b>Status:</b> {pub.status}</p>
      <p><b>URL:</b> <a href={pub.url} target="_blank" rel="noreferrer">{pub.url}</a></p>
      <p><b>Source ID:</b> {pub.source_id}</p>
      <p><b>Added:</b> {new Date(pub.created_at).toLocaleString()}</p>
      <hr />
      <p>{pub.content}</p>

      {['verifier','admin'].includes(user?.role) && (
        <div style={{ marginTop:'1rem' }}>
          <b>Change status:</b>
          <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.5rem' }}>
            {STATUSES.map((s) => (
              <button key={s} onClick={() => changeStatus(s)}
                style={{ ...styles.statusBtn, background: s === pub.status ? '#1677ff' : '#f0f0f0',
                  color: s === pub.status ? '#fff' : '#000' }}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { padding:'2rem', fontFamily:'sans-serif', maxWidth:'800px', margin:'0 auto' },
  back: { background:'none', border:'1px solid #ccc', padding:'0.4rem 1rem', borderRadius:'4px', cursor:'pointer', marginBottom:'1rem' },
  statusBtn: { padding:'0.4rem 0.8rem', border:'1px solid #ccc', borderRadius:'4px', cursor:'pointer' },
};