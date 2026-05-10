import { useEffect, useState } from 'react'
import { authAPI } from '../services/api'

export default function AdminPage() {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const load = async () => {
            try {
                const res = await authAPI.users()
                setUsers(res.data.data.users)
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load users.')
            } finally { setLoading(false) }
        }
        load()
    }, [])

    return (
        <div className="page">
            <div className="page-header">
                <h1>Admin – All Users</h1>
                <span style={{ color: '#94a3b8', fontSize: 14 }}>{users.length} users total</span>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="card" style={{ padding: 0 }}>
                {loading ? (
                    <div className="empty">Loading…</div>
                ) : (
                    <table className="task-table">
                        <thead>
                            <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th></tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u.id}>
                                    <td><strong>{u.name}</strong></td>
                                    <td style={{ color: '#94a3b8' }}>{u.email}</td>
                                    <td><span className="role-chip">{u.role}</span></td>
                                    <td><span className={`badge ${u.isActive ? 'badge-completed' : 'badge-in_progress'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                                    <td style={{ color: '#94a3b8', fontSize: 12 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}