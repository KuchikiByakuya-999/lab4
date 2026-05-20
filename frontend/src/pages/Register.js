import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) {
      toast.error('Fill in all fields');
      return;
    }
    try {
      await register(form.username, form.email, form.password);
      toast.success('Registered! Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2>Register</h2>
        <form onSubmit={handleSubmit}>
          <input style={styles.input} name="username" placeholder="Username"
            value={form.username} onChange={handleChange} />
          <input style={styles.input} name="email" type="email" placeholder="Email"
            value={form.email} onChange={handleChange} />
          <input style={styles.input} name="password" type="password" placeholder="Password"
            value={form.password} onChange={handleChange} />
          <button style={styles.btn} type="submit">Register</button>
        </form>
        <p>Have account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

const styles = {
  container: { display:'flex', justifyContent:'center', alignItems:'center', height:'100vh', background:'#f0f2f5' },
  card: { background:'#fff', padding:'2rem', borderRadius:'8px', boxShadow:'0 2px 8px rgba(0,0,0,0.1)', width:'360px' },
  input: { display:'block', width:'100%', marginBottom:'1rem', padding:'0.6rem', borderRadius:'4px', border:'1px solid #ccc', boxSizing:'border-box' },
  btn: { width:'100%', padding:'0.7rem', background:'#52c41a', color:'#fff', border:'none', borderRadius:'4px', cursor:'pointer', fontSize:'1rem' },
};