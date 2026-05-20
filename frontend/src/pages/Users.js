import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';

export default function Users() {
  const [users, setUsers] = useState([]);

  const fetchUsers = () =>
    api.get('/users').then((res) => setUsers(res.data || []));

  useEffect(() => { fetchUsers(); }, []);

  const changeRole = async (id, role) => {
    try {
      await api.put(`/users/${id}`, { role, is_active: true });
      toast.success('Role updated');
      fetchUsers();
    } catch { toast.error('Failed'); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete user?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div style={styles.page}>
      <h2>Users</h2>
      <table style={styles.table}>
        <thead><tr><th>Username</th><th>Email</th><th>Role</th><th>Active</th><th>Actions</th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>
                <select value={u.role} onChange={(e) => changeRole(u.id, e.target.value)}>
                  <option value="editor">editor</option>
                  <option value="verifier">verifier</option>
                  <option value="admin">admin</option>
                </select>
              </td>
              <td>{u.is_active ? '✅' : '❌'}</td>
              <td><button onClick={() => deleteUser(u.id)} style={styles.delBtn}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  page: { padding:'2rem', fontFamily:'sans-serif' },
  table: { width:'100%', borderCollapse:'collapse', background:'#fff' },
  delBtn: { background:'#ff4d4f', color:'#fff', border:'none', borderRadius:'4px', padding:'2px 8px', cursor:'pointer' },
};