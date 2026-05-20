import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({ publications: 0, sources: 0 });

  useEffect(() => {
    Promise.all([api.get('/publications'), api.get('/sources')]).then(
      ([pubs, srcs]) => setStats({
        publications: pubs.data?.length || 0,
        sources: srcs.data?.length || 0,
      })
    );
  }, []);

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <b>MediaSecurity</b>
        <div>
          <Link to="/publications" style={styles.link}>Publications</Link>
          {user?.role === 'admin' && <Link to="/sources" style={styles.link}>Sources</Link>}
          {user?.role === 'admin' && <Link to="/users" style={styles.link}>Users</Link>}
          <Link to="/profile" style={styles.link}>Profile</Link>
          <button onClick={logout} style={styles.logoutBtn}>Logout</button>
        </div>
      </nav>
      <div style={styles.content}>
        <h2>Welcome, {user?.username}! ({user?.role})</h2>
        <div style={styles.cards}>
          <div style={styles.statCard}>
            <h3>{stats.publications}</h3>
            <p>Publications</p>
          </div>
          <div style={styles.statCard}>
            <h3>{stats.sources}</h3>
            <p>Media Sources</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { fontFamily: 'sans-serif' },
  nav: { display:'flex', justifyContent:'space-between', alignItems:'center', padding:'1rem 2rem', background:'#001529', color:'#fff' },
  link: { color:'#fff', marginRight:'1rem', textDecoration:'none' },
  logoutBtn: { background:'#ff4d4f', color:'#fff', border:'none', padding:'0.4rem 1rem', borderRadius:'4px', cursor:'pointer' },
  content: { padding:'2rem' },
  cards: { display:'flex', gap:'1rem', marginTop:'1rem' },
  statCard: { background:'#fff', padding:'2rem', borderRadius:'8px', boxShadow:'0 2px 8px rgba(0,0,0,0.1)', textAlign:'center', minWidth:'150px' },
};