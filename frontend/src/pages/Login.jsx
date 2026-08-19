import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { GraduationCap, Eye, EyeOff } from 'lucide-react'

const Login = () => {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState('mentor')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    try {
      let success
      if (isRegister) {
        success = await register({ email, password, full_name: fullName, role })
      } else {
        success = await login(email, password)
      }
      
      if (success) {
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left Panel - Brand */}
      <div className="hidden w-1/2 bg-slate-900 lg:flex lg:flex-col lg:items-center lg:justify-center p-12">
        <div className="relative">
          <div className="absolute -inset-4 rounded-full bg-accent-blue opacity-20 blur-3xl"></div>
          <GraduationCap className="relative h-24 w-24 text-accent-blue" />
        </div>
        <h1 className="mt-8 text-3xl font-bold text-white">Dropout Predictor</h1>
        <p className="mt-2 text-slate-400">AI-Powered Student Success Platform</p>
        <div className="mt-8 grid grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-2 w-12 rounded-full bg-slate-800"></div>
          ))}
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex w-full flex-col justify-center px-8 lg:w-1/2 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden flex items-center gap-3">
            <GraduationCap className="h-10 w-10 text-accent-blue" />
            <div>
              <h1 className="text-xl font-bold text-slate-900">Dropout Predictor</h1>
              <p className="text-xs text-slate-500">Student Success Platform</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {isRegister ? 'Register for mentor/admin access' : 'Sign in to your mentor portal'}
          </p>

          {error && (
            <div className="mt-4 rounded-lg bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-slate-700">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 block w-full rounded-button border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20"
                  placeholder="Dr. Mentor Singh"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 block w-full rounded-button border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20"
                placeholder="mentor@ldrphackathon.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Password</label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-button border border-slate-200 bg-white px-4 py-2.5 pr-10 text-sm outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-slate-700">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1.5 block w-full rounded-button border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20"
                >
                  <option value="mentor">Mentor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-button bg-accent-blue py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => { setIsRegister(!isRegister); setError(''); }}
              className="font-medium text-accent-blue hover:underline"
            >
              {isRegister ? 'Sign In' : 'Register'}
            </button>
          </p>

          {!isRegister && (
            <div className="mt-8 rounded-lg bg-slate-100 p-4 text-xs text-slate-600 border border-slate-200">
              <p className="font-semibold text-slate-800 mb-1">Demo Credentials:</p>
              <p>Mentor: <span className="font-mono text-slate-900">mentor@ldrphackathon.com</span> / <span className="font-mono text-slate-900">hackathon2026</span></p>
              <p>Admin: <span className="font-mono text-slate-900">admin@ldrphackathon.com</span> / <span className="font-mono text-slate-900">hackathon2026</span></p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Login
