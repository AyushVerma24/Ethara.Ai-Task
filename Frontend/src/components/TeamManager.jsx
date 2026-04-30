import { useState } from 'react';
import api from '../utils/api';

const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899'];
const getColor = (name) => COLORS[name.split('').reduce((h, c) => c.charCodeAt(0) + ((h << 5) - h), 0) % COLORS.length];

export default function TeamManager({ project, currentUser, onUpdate }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const canManage = project.owner._id === currentUser._id || currentUser.role === 'Admin';

  const handleAdd = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      await api.post(`/projects/${project._id}/members`, { email });
      setSuccess(`${email} added to the project`);
      setEmail('');
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (userId, name) => {
    if (!window.confirm(`Remove ${name} from this project?`)) return;
    setError('');
    try {
      await api.delete(`/projects/${project._id}/members/${userId}`);
      onUpdate();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove member');
    }
  };

  const allMembers = [
    { ...project.owner, isOwner: true },
    ...project.members.filter(m => m._id !== project.owner._id).map(m => ({ ...m, isOwner: false })),
  ];

  return (
    <div>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Members List */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>
            Team Members · <span style={{ color: '#94a3b8', fontWeight: 400 }}>{allMembers.length}</span>
          </h3>
        </div>
        <div style={{ padding: '8px 0' }}>
          {allMembers.map((member, i) => (
            <div key={member._id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 20px',
              borderBottom: i < allMembers.length - 1 ? '1px solid #f8fafc' : 'none',
              transition: 'background 0.1s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                  background: getColor(member.name),
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontWeight: 700, fontSize: 15,
                }}>
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 600, color: '#0f172a', margin: 0 }}>
                    {member.name}
                    {member._id === currentUser._id && (
                      <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 400, marginLeft: 6 }}>(you)</span>
                    )}
                  </p>
                  <p style={{ fontSize: 12, color: '#94a3b8', margin: '2px 0 0' }}>{member.email}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  {member.isOwner && <span className="badge badge-purple">Owner</span>}
                  <span className={`badge ${member.role === 'Admin' ? 'badge-blue' : 'badge-gray'}`}>{member.role}</span>
                </div>
                {canManage && !member.isOwner && member._id !== currentUser._id && (
                  <button onClick={() => handleRemove(member._id, member.name)}
                    className="btn btn-danger" style={{ padding: '5px 12px', fontSize: 12 }}>
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Member */}
      {canManage && (
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 6px' }}>Add Team Member</h3>
          <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 16px' }}>
            Invite someone by their registered email address.
          </p>
          <form onSubmit={handleAdd} style={{ display: 'flex', gap: 10 }}>
            <input
              type="email"
              className="input"
              placeholder="colleague@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ whiteSpace: 'nowrap' }}>
              {loading ? 'Adding...' : '+ Add Member'}
            </button>
          </form>
        </div>
      )}

      {!canManage && (
        <div style={{ textAlign: 'center', padding: '24px', color: '#94a3b8', fontSize: 13 }}>
          Only the project owner or an Admin can manage team members.
        </div>
      )}
    </div>
  );
}