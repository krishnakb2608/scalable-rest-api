import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogout = () => { logout(); navigate('/login') }
    const active = (path) => location.pathname === path ? { color: '#6366f1' } : {}

    return (
        <nav className="navbar">
            <span className="navbar-brand">⚡ TaskAPI</span>
            <div className="navbar-user">
                <Link to="/dashboard" style={active('/dashboard')}>Dashboard</Link>
                <Link to="/tasks" style={active('/tasks')}>Tasks</Link>
                {user?.role === 'admin' && (
                    <Link to="/admin" style={active('/admin')}>Admin</Link>
                )}
                <span style={{ color: '#94a3b8' }}>|</span>
                <span>{user?.name}</span>
                <span className="role-chip">{user?.role}</span>
                <button className="btn btn-ghost" style={{ padding: '6px 14px' }} onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </nav>
    )
}