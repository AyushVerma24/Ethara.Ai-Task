import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div style={{ textAlign: 'center', marginTop: 80 }}>
      <h2>404 - Page Not Found</h2>
      <Link to="/dashboard">← Back to Dashboard</Link>
    </div>
  );
}