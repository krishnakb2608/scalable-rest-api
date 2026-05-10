import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AuthPage() {
    const [tab, setTab] = useState('login')
    const [form, setForm] = useState({ name: '', email: '', password: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const { login, register } = useAuth()
    const navigate = useNavigate()

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async () => {
        setError('')
        setLoading(true)
        try {
            if (tab === 'login') {
                await login(form.email, form.password)
            } else {
                await register(form.name, form.email, form.password)
            }
            navigate('/dashboard')
        } catch (err) {
            const errs = err.response?.data?.errors
            if (errs?.length) setError(errs.map((e) => e.message).join(' • '))
            else setError(err.response?.data?.message || 'Something went wrong.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-wrapper">
            <div className="card auth-card">
                <h2>⚡ TaskAPI</h2>
                <p>Scalable REST API – Demo UI</p>

                <div className="tab-row">
                    <button className={`tab ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setError('') }}>Login</button>
                    <button className={`tab ${tab === 'register' ? 'active' : ''}`} onClick={() => { setTab('register'); setError('') }}>Register</button>
                </div>

                {error && <div className="alert alert-error">{error}</div>}

                <div className="form-stack">
                    {tab === 'register' && (
                        <div className="form-group">
                            <label>Full Name</label>
                            <input className="form-control" name="name" placeholder="John Doe" value={form.name} onChange={onChange} />
                        </div>
                    )}
                    <div className="form-group">
                        <label>Email</label>
                        <input className="form-control" name="email" type="email" placeholder="john@example.com" value={form.email} onChange={onChange} />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input className="form-control" name="password" type="password"
                            placeholder={tab === 'register' ? 'Min 8 chars, 1 uppercase, 1 number' : '••••••••'}
                            value={form.password} onChange={onChange}
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()} />
                    </div>
                    <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleSubmit} disabled={loading}>
                        {loading ? 'Please wait…' : tab === 'login' ? 'Login' : 'Create Account'}
                    </button>
                </div>
            </div>
        </div>
    )
}