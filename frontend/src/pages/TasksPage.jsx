import { useState, useEffect } from 'react'
import { tasksAPI } from '../services/api'

const EMPTY_FORM = { title: '', description: '', status: 'pending', priority: 'medium' }

function TaskModal({ task, onClose, onSave }) {
    const [form, setForm] = useState(task ? { title: task.title, description: task.description || '', status: task.status, priority: task.priority } : EMPTY_FORM)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSave = async () => {
        setError('')
        setSaving(true)
        try {
            if (task) await tasksAPI.update(task.id, form)
            else await tasksAPI.create(form)
            onSave()
        } catch (err) {
            const errs = err.response?.data?.errors
            if (errs?.length) setError(errs.map((e) => e.message).join(' • '))
            else setError(err.response?.data?.message || 'Failed to save task.')
        } finally { setSaving(false) }
    }

    return (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal">
                <h3>{task ? 'Edit Task' : 'Create Task'}</h3>
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-stack">
                    <div className="form-group">
                        <label>Title *</label>
                        <input className="form-control" name="title" value={form.title} onChange={onChange} placeholder="Task title" />
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea className="form-control" name="description" value={form.description} onChange={onChange} rows={3} placeholder="Optional description" style={{ resize: 'vertical' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div className="form-group">
                            <label>Status</label>
                            <select className="form-control" name="status" value={form.status} onChange={onChange}>
                                <option value="pending">Pending</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Priority</label>
                            <select className="form-control" name="priority" value={form.priority} onChange={onChange}>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save Task'}</button>
                </div>
            </div>
        </div>
    )
}

export default function TasksPage() {
    const [tasks, setTasks] = useState([])
    const [meta, setMeta] = useState({})
    const [loading, setLoading] = useState(true)
    const [modal, setModal] = useState(null)
    const [filters, setFilters] = useState({ status: '', priority: '', page: 1 })
    const [success, setSuccess] = useState('')
    const [error, setError] = useState('')

    const fetchTasks = async () => {
        setLoading(true)
        try {
            const params = { page: filters.page, limit: 10 }
            if (filters.status) params.status = filters.status
            if (filters.priority) params.priority = filters.priority
            const res = await tasksAPI.getAll(params)
            setTasks(res.data.data.tasks)
            setMeta(res.data.meta)
        } catch { setError('Failed to load tasks.') }
        finally { setLoading(false) }
    }

    useEffect(() => { fetchTasks() }, [filters])

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this task?')) return
        try {
            await tasksAPI.remove(id)
            showSuccess('Task deleted.')
            fetchTasks()
        } catch { setError('Failed to delete task.') }
    }

    const showSuccess = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000) }

    return (
        <div className="page">
            {modal && (
                <TaskModal
                    task={modal === 'create' ? null : modal}
                    onClose={() => setModal(null)}
                    onSave={() => { setModal(null); showSuccess(modal === 'create' ? 'Task created!' : 'Task updated!'); fetchTasks() }}
                />
            )}

            <div className="page-header">
                <h1>Tasks</h1>
                <button className="btn btn-primary" onClick={() => setModal('create')}>+ New Task</button>
            </div>

            {success && <div className="alert alert-success">{success}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
                <select className="form-control" style={{ width: 'auto' }} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>
                <select className="form-control" style={{ width: 'auto' }} value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}>
                    <option value="">All Priorities</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
                <button className="btn btn-ghost" onClick={() => setFilters({ status: '', priority: '', page: 1 })}>Clear</button>
                <span style={{ marginLeft: 'auto', color: '#94a3b8', fontSize: 13, alignSelf: 'center' }}>{meta?.total ?? '–'} tasks</span>
            </div>

            <div className="card" style={{ padding: 0 }}>
                {loading ? (
                    <div className="empty">Loading…</div>
                ) : tasks.length === 0 ? (
                    <div className="empty">No tasks found. Create one!</div>
                ) : (
                    <table className="task-table">
                        <thead>
                            <tr>
                                <th>Title</th><th>Status</th><th>Priority</th><th>Created</th><th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks.map((t) => (
                                <tr key={t.id}>
                                    <td>
                                        <strong>{t.title}</strong>
                                        {t.description && <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 2 }}>{t.description.slice(0, 60)}{t.description.length > 60 ? '…' : ''}</div>}
                                    </td>
                                    <td><span className={`badge badge-${t.status}`}>{t.status.replace('_', ' ')}</span></td>
                                    <td><span className={`badge badge-${t.priority}`}>{t.priority}</span></td>
                                    <td style={{ color: '#94a3b8', fontSize: 12 }}>{new Date(t.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <div className="task-actions">
                                            <button className="btn btn-ghost" style={{ padding: '5px 12px', fontSize: 13 }} onClick={() => setModal(t)}>Edit</button>
                                            <button className="btn btn-danger" style={{ padding: '5px 12px', fontSize: 13 }} onClick={() => handleDelete(t.id)}>Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {meta?.totalPages > 1 && (
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 20 }}>
                    <button className="btn btn-ghost" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>← Prev</button>
                    <span style={{ padding: '9px 16px', fontSize: 14, color: '#94a3b8' }}>Page {filters.page} / {meta.totalPages}</span>
                    <button className="btn btn-ghost" disabled={filters.page >= meta.totalPages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next →</button>
                </div>
            )}
        </div>
    )
}