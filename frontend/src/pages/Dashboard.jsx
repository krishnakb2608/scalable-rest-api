import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { tasksAPI } from '../services/api'

const StatCard = ({ label, value, color }) => (
    <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 36, fontWeight: 700, color }}>{value}</div>
        <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 4 }}>{label}</div>
    </div>
)

export default function Dashboard() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, completed: 0 })

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [all, pending, inProgress, completed] = await Promise.all([
                    tasksAPI.getAll({ limit: 1 }),
                    tasksAPI.getAll({ status: 'pending', limit: 1 }),
                    tasksAPI.getAll({ status: 'in_progress', limit: 1 }),
                    tasksAPI.getAll({ status: 'completed', limit: 1 }),
                ])
                setStats({
                    total: all.data.meta?.total || 0,
                    pending: pending.data.meta?.total || 0,
                    in_progress: inProgress.data.meta?.total || 0,
                    completed: completed.data.meta?.total || 0,
                })
            } catch { }
        }
        fetchStats()
    }, [])

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1>Dashboard</h1>
                    <p style={{ color: '#94a3b8', fontSize: 14, marginTop: 4 }}>
                        Welcome back, <strong>{user?.name}</strong>
                        <span className="role-chip" style={{ marginLeft: 8 }}>{user?.role}</span>
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => navigate('/tasks')}>Manage Tasks →</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 32 }}>
                <StatCard label="Total Tasks" value={stats.total} color="#6366f1" />
                <StatCard label="Pending" value={stats.pending} color="#60a5fa" />
                <StatCard label="In Progress" value={stats.in_progress} color="#f59e0b" />
                <StatCard label="Completed" value={stats.completed} color="#22c55e" />
            </div>

            <div className="card">
                <h3 style={{ marginBottom: 16, fontSize: 16 }}>🔗 API Endpoints</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead>
                        <tr>
                            <th style={{ textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid #334155', color: '#94a3b8' }}>Method</th>
                            <th style={{ textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid #334155', color: '#94a3b8' }}>Endpoint</th>
                            <th style={{ textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid #334155', color: '#94a3b8' }}>Access</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[
                            ['POST', '/api/v1/auth/register', 'Public'],
                            ['POST', '/api/v1/auth/login', 'Public'],
                            ['GET', '/api/v1/auth/me', 'User/Admin'],
                            ['GET', '/api/v1/auth/users', 'Admin only'],
                            ['POST', '/api/v1/tasks', 'User/Admin'],
                            ['GET', '/api/v1/tasks', 'User/Admin'],
                            ['GET', '/api/v1/tasks/:id', 'User/Admin'],
                            ['PUT', '/api/v1/tasks/:id', 'User/Admin'],
                            ['DELETE', '/api/v1/tasks/:id', 'User/Admin'],
                        ].map(([method, path, access]) => (
                            <tr key={path + method}>
                                <td style={{ padding: '10px 12px', borderBottom: '1px solid #1e293b' }}>
                                    <span style={{ color: method === 'POST' ? '#22c55e' : method === 'GET' ? '#60a5fa' : method === 'PUT' ? '#f59e0b' : '#ef4444', fontWeight: 600 }}>{method}</span>
                                </td>
                                <td style={{ padding: '10px 12px', borderBottom: '1px solid #1e293b', fontFamily: 'monospace', color: '#c4b5fd' }}>{path}</td>
                                <td style={{ padding: '10px 12px', borderBottom: '1px solid #1e293b', color: '#94a3b8' }}>{access}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div style={{ marginTop: 12, fontSize: 13, color: '#94a3b8' }}>
                    📄 Full docs at <a href="http://localhost:5000/api-docs" target="_blank" style={{ color: '#6366f1' }}>localhost:5000/api-docs</a>
                </div>
            </div>
        </div>
    )
}