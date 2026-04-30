import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', memberEmails: '', status: 'Active' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('All');

  const fetchProjects = async () => {
    const { data } = await api.get('/projects');
    setProjects(data);
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const memberEmails = form.memberEmails.split(',').map(e => e.trim()).filter(Boolean);
      await api.post('/projects', { name: form.name, description: form.description, memberEmails, status: form.status });
      setForm({ name: '', description: '', memberEmails: '', status: 'Active' });
      setShowForm(false);
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project? This cannot be undone.')) return;
    await api.delete(`/projects/${id}`);
    fetchProjects();
  };

  const statusColors = { 'Active': 'badge-green', 'Completed': 'badge-blue', 'On Hold': 'badge-yellow' };
  const filters = ['All', 'Active', 'Completed', 'On Hold'];
  const filtered = filter === 'All' ? projects : projects.filter(p => p.status === filter);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''} total</p>
        </div>
        {user.role === 'Admin' && (
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
            {showForm ? 'Cancel' : '+ New Project'}
          </button>
        )}
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="card" style={{ padding: 24, marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Create New Project</h3>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">Project Name *</label>
                <input className="input" placeholder="e.g. Website Redesign" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option>Active</option><option>On Hold</option><option>Completed</option>
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label className="form-label">Description</label>
                <textarea className="input" placeholder="What is this project about?"
                  value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  style={{ height: 80, resize: 'vertical' }} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label className="form-label">Invite Members (comma-separated emails)</label>
                <input className="input" placeholder="alice@example.com, bob@example.com"
                  value={form.memberEmails} onChange={e => setForm({ ...form, memberEmails: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Project'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              padding: '6px 16px', borderRadius: 99, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
              background: filter === f ? '#6366f1' : '#fff',
              color: filter === f ? '#fff' : '#64748b',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              transition: 'all 0.15s',
            }}>
            {f}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {filtered.map(p => (
          <div key={p._id} className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 16 }}>
                  {p.name.charAt(0)}
                </div>
                <div>
                  <h4 style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', margin: 0 }}>{p.name}</h4>
                  <p style={{ fontSize: 12, color: '#94a3b8', margin: '2px 0 0' }}>by {p.owner.name}</p>
                </div>
              </div>
              <span className={`badge ${statusColors[p.status] || 'badge-gray'}`}>{p.status}</span>
            </div>

            <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, margin: 0 }}>
              {p.description || 'No description provided'}
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94a3b8' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              {p.members.length} member{p.members.length !== 1 ? 's' : ''}
              <span style={{ margin: '0 4px' }}>·</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              {new Date(p.createdAt).toLocaleDateString()}
            </div>

            <div style={{ display: 'flex', gap: 8, paddingTop: 4, borderTop: '1px solid #f1f5f9' }}>
              <Link to={`/projects/${p._id}`} className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '8px', fontSize: 13 }}>
                Open Project
              </Link>
              {(user.role === 'Admin' || p.owner._id === user._id) && (
                <button onClick={() => handleDelete(p._id)} className="btn btn-danger" style={{ padding: '8px 14px', fontSize: 13 }}>
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 24px', color: '#94a3b8' }}>
            <p style={{ fontSize: 16, marginBottom: 8 }}>No {filter !== 'All' ? filter.toLowerCase() : ''} projects found</p>
            {user.role === 'Admin' && <button onClick={() => setShowForm(true)} className="btn btn-primary">Create your first project</button>}
          </div>
        )}
      </div>
    </div>
  );
}