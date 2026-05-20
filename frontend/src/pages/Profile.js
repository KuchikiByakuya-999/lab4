import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2>My Profile</h2>
        <p><b>Username:</b> {user?.username}</p>
        <p><b>Email:</b> {user?.email}</p>
        <p><b>Role:</b> {user?.role}</p>
        <p><b>Registered:</b> {user?.created_at
          ? new Date(user.created_at).toLocaleDateString() : '—'}</p>
      </div>
    </div>
  );
}

const styles = {
  page: { display:'flex', justifyContent:'center', padding:'2rem', fontFamily:'sans-serif' },
  card: { background:'#fff', padding:'2rem', borderRadius:'8px', boxShadow:'0 2px 8px rgba(0,0,0,0.1)', minWidth:'300px' },
};