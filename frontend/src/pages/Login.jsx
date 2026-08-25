import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  GraduationCap, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User, 
  Building2, 
  Phone, 
  IdCard,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Chrome,
  Github,
  BookOpen,
  Users,
  BarChart3,
  LockKeyhole,
  Fingerprint
} from 'lucide-react'

/* ─── PARTICLE BACKGROUND (LIGHT MODE) ─── */
const ParticleBackground = () => {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animationId
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight }
    resize()
    window.addEventListener('resize', resize)
    
    const particles = Array.from({ length: 65 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 2 + 0.8,
      dx: (Math.random() - 0.5) * 0.3,
      dy: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.4 + 0.15,
    }))
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Soft radial gradient ambient glows for light theme
      const g1 = ctx.createRadialGradient(canvas.width * 0.2, canvas.height * 0.3, 0, canvas.width * 0.2, canvas.height * 0.3, 600)
      g1.addColorStop(0, 'rgba(59, 130, 246, 0.07)')
      g1.addColorStop(1, 'rgba(248, 250, 252, 0)')
      ctx.fillStyle = g1; ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      const g2 = ctx.createRadialGradient(canvas.width * 0.8, canvas.height * 0.7, 0, canvas.width * 0.8, canvas.height * 0.7, 500)
      g2.addColorStop(0, 'rgba(139, 92, 246, 0.05)')
      g2.addColorStop(1, 'rgba(248, 250, 252, 0)')
      ctx.fillStyle = g2; ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      particles.forEach(p => {
        p.x += p.dx; p.y += p.dy
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(99, 102, 241, ${p.opacity})`
        ctx.fill()
      })
      animationId = requestAnimationFrame(animate)
    }
    animate()
    return () => { window.removeEventListener('resize', resize); cancelAnimationFrame(animationId) }
  }, [])
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />
}

/* ─── PASSWORD STRENGTH ─── */
const PasswordStrength = ({ password }) => {
  const checks = [
    { label: '8+ characters', valid: password.length >= 8 },
    { label: 'Uppercase (A-Z)', valid: /[A-Z]/.test(password) },
    { label: 'Lowercase (a-z)', valid: /[a-z]/.test(password) },
    { label: 'Number (0-9)', valid: /[0-9]/.test(password) },
    { label: 'Special char (!@#...)', valid: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
  ]
  const strength = checks.filter(c => c.valid).length
  const colors = ['bg-slate-200', 'bg-red-500', 'bg-orange-500', 'bg-amber-400', 'bg-emerald-500', 'bg-emerald-600']
  const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong']
  
  return (
    <div className="mt-2.5 space-y-2 rounded-xl bg-slate-50 border border-slate-200/80 p-3">
      <div className="flex gap-1">
        {[1,2,3,4,5].map(i => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= strength ? colors[strength] : 'bg-slate-200'}`} />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-slate-600 font-medium">{labels[strength]}</span>
        <span className="text-[11px] text-slate-500 font-mono">{strength}/5</span>
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-1 pt-1">
        {checks.map(check => (
          <div key={check.label} className="flex items-center gap-1.5">
            {check.valid ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> : <XCircle className="h-3.5 w-3.5 text-slate-300 shrink-0" />}
            <span className={`text-[11px] ${check.valid ? 'text-emerald-700 font-medium' : 'text-slate-500'}`}>{check.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── MENTOR CARD VISUAL ─── */
const MentorVisual = () => (
  <div className="relative h-40 w-40 mx-auto">
    {/* Outer rings */}
    <motion.div 
      animate={{ rotate: 360 }}
      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-0 rounded-full border border-dashed border-blue-400/40"
    />
    <motion.div 
      animate={{ rotate: -360 }}
      transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-2 rounded-full border border-blue-300/30"
    />
    {/* Floating books */}
    <motion.div
      animate={{ y: [-5, 5, -5], rotate: [-5, 5, -5] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -top-2 left-2 z-10"
    >
      <BookOpen className="h-6 w-6 text-blue-500/80 drop-shadow-sm" />
    </motion.div>
    <motion.div
      animate={{ y: [5, -5, 5], rotate: [5, -5, 5] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
      className="absolute top-4 -right-2 z-10"
    >
      <BookOpen className="h-5 w-5 text-indigo-400/70 drop-shadow-sm" />
    </motion.div>
    {/* Central glass orb */}
    <div className="absolute inset-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100/70 backdrop-blur-md border border-blue-200/80 flex items-center justify-center shadow-lg shadow-blue-500/10">
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <GraduationCap className="h-14 w-14 text-blue-600 drop-shadow-sm" />
      </motion.div>
    </div>
    {/* Orbiting student dots */}
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-0"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-blue-500 shadow-md shadow-blue-500/40" />
    </motion.div>
    <motion.div
      animate={{ rotate: -360 }}
      transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-3"
    >
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-cyan-500 shadow-md shadow-cyan-400/40" />
    </motion.div>
    {/* Bottom label */}
    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
      <span className="text-[10px] uppercase tracking-[0.2em] text-blue-600/80 font-bold">Student Success</span>
    </div>
  </div>
)

/* ─── ADMIN CARD VISUAL ─── */
const AdminVisual = () => (
  <div className="relative h-40 w-40 mx-auto">
    {/* Outer ring */}
    <motion.div 
      animate={{ rotate: 360 }}
      transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-0 rounded-3xl border border-dashed border-purple-400/40 rotate-45"
    />
    <motion.div 
      animate={{ rotate: -360 }}
      transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-3 rounded-2xl border border-purple-300/30 rotate-12"
    />
    {/* Floating icons */}
    <motion.div
      animate={{ y: [-4, 4, -4] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -top-1 right-4 z-10"
    >
      <BarChart3 className="h-6 w-6 text-purple-500/80 drop-shadow-sm" />
    </motion.div>
    <motion.div
      animate={{ y: [4, -4, 4] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      className="absolute top-6 -left-3 z-10"
    >
      <Users className="h-5 w-5 text-indigo-400/70 drop-shadow-sm" />
    </motion.div>
    {/* Central shield orb */}
    <div className="absolute inset-4 rounded-2xl bg-gradient-to-br from-purple-50 to-pink-100/70 backdrop-blur-md border border-purple-200/80 flex items-center justify-center shadow-lg shadow-purple-500/10">
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="relative"
      >
        <ShieldCheck className="h-14 w-14 text-purple-600 drop-shadow-sm" />
      </motion.div>
    </div>
    {/* Orbiting data points */}
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-0"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-purple-500 shadow-md shadow-purple-500/40" />
    </motion.div>
    <motion.div
      animate={{ rotate: -360 }}
      transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-3"
    >
      <div className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-pink-500 shadow-md shadow-pink-400/40" />
    </motion.div>
    {/* Grid pattern overlay */}
    <div className="absolute inset-0 rounded-full opacity-20" 
      style={{ backgroundImage: 'radial-gradient(circle, rgba(139,92,246,0.3) 1px, transparent 1px)', backgroundSize: '8px 8px' }} 
    />
    {/* Bottom label */}
    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
      <span className="text-[10px] uppercase tracking-[0.2em] text-purple-600/80 font-bold">Institution Control</span>
    </div>
  </div>
)

/* ─── MAIN LOGIN PAGE ─── */
const Login = () => {
  const [stage, setStage] = useState('role') // 'role' | 'auth'
  const [selectedRole, setSelectedRole] = useState(null)
  const [mode, setMode] = useState('signin')
  
  // Form fields
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [department, setDepartment] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [phone, setPhone] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focusedField, setFocusedField] = useState(null)
  
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  
  const validatePassword = (pw) => 
    pw.length >= 8 && /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /[0-9]/.test(pw) && /[!@#$%^&*(),.?":{}|<>]/.test(pw)

  const handleRoleSelect = (role) => {
    setSelectedRole(role)
    setTimeout(() => setStage('auth'), 250)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!validateEmail(email)) {
      setError('Please enter a valid email address')
      return
    }
    
    if (mode === 'signin') {
      if (!password) {
        setError('Please enter your password')
        return
      }
    } else {
      if (!validatePassword(password)) {
        setError('Password does not meet security requirements')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match')
        return
      }
      if (!fullName.trim() || fullName.length < 3) {
        setError('Full name must be at least 3 characters')
        return
      }
      if (!department) {
        setError('Please select your department')
        return
      }
      if (!employeeId.trim()) {
        setError('Employee ID is required')
        return
      }
      if (!phone.trim() || phone.replace(/\D/g,'').length < 10) {
        setError('Please enter a valid 10-digit phone number')
        return
      }
      if (!agreed) {
        setError('You must agree to the terms and conditions')
        return
      }
    }
    
    setLoading(true)
    
    try {
      let success
      if (mode === 'signup') {
        success = await register({
          email,
          password,
          full_name: fullName,
          role: selectedRole,
        })
      } else {
        success = await login(email, password)
      }
      
      if (success) {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      console.error('Auth error:', err)
      const msg = err.response?.data?.detail 
        || (err.response?.status === 401 ? 'Invalid email or password' : 'Authentication failed. Please try again.')
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const inputClasses = (fieldName) => `
    w-full rounded-xl border bg-white px-4 py-3 pl-11
    text-sm text-slate-900 placeholder:text-slate-400
    outline-none transition-all duration-200 shadow-xs
    ${focusedField === fieldName 
      ? 'border-blue-500 ring-4 ring-blue-500/10 shadow-sm' 
      : 'border-slate-200 hover:border-slate-300'}
  `

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 text-slate-900">
      <ParticleBackground />
      
      {/* Ambient floating light shapes */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <motion.div 
          animate={{ y: [0, -30, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-10 left-[10%] h-72 w-72 rounded-full bg-blue-200/30 blur-3xl"
        />
        <motion.div 
          animate={{ y: [0, 30, 0], rotate: [0, -5, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-10 right-[10%] h-80 w-80 rounded-full bg-purple-200/30 blur-3xl"
        />
        <motion.div 
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-indigo-100/40 blur-3xl"
        />
      </div>

      <div className="relative z-10 w-full max-w-6xl px-4 py-8">
        <AnimatePresence mode="wait">
          
          {/* ─── STAGE 1: ROLE SELECTION ─── */}
          {stage === 'role' && (
            <motion.div
              key="role"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30, scale: 0.95 }}
              transition={{ duration: 0.5 }}
              className="mx-auto max-w-4xl"
            >
              <div className="text-center mb-16">
                <motion.div 
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                  className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-xl shadow-blue-500/25 text-white"
                >
                  <Fingerprint className="h-10 w-10 text-white" />
                </motion.div>
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight"
                >
                  Welcome to{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 animate-gradient">
                    Dropout Predictor
                  </span>
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-slate-600 text-lg max-w-lg mx-auto"
                >
                  AI-powered student retention platform. Select your portal to continue.
                </motion.p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* MENTOR CARD */}
                <motion.button
                  whileHover={{ scale: 1.02, y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRoleSelect('mentor')}
                  className="group relative overflow-hidden rounded-[2rem] border border-slate-200/90 bg-white/80 backdrop-blur-xl p-10 text-center transition-all shadow-xl shadow-slate-200/60 hover:border-blue-400 hover:shadow-2xl hover:shadow-blue-500/15"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-50/60 via-transparent to-cyan-50/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative flex flex-col items-center">
                    <MentorVisual />
                    <div className="mt-12">
                      <h3 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">Mentor Portal</h3>
                      <p className="text-slate-600 leading-relaxed text-sm max-w-xs mx-auto">
                        Access student risk dashboards, manage interventions, and guide at-risk students through AI-assisted mentorship.
                      </p>
                      <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200 px-5 py-2 text-sm font-semibold text-blue-600 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all duration-300 shadow-xs">
                        Enter Portal <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>
                </motion.button>

                {/* ADMIN CARD */}
                <motion.button
                  whileHover={{ scale: 1.02, y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRoleSelect('admin')}
                  className="group relative overflow-hidden rounded-[2rem] border border-slate-200/90 bg-white/80 backdrop-blur-xl p-10 text-center transition-all shadow-xl shadow-slate-200/60 hover:border-purple-400 hover:shadow-2xl hover:shadow-purple-500/15"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-50/60 via-transparent to-pink-50/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative flex flex-col items-center">
                    <AdminVisual />
                    <div className="mt-12">
                      <h3 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-purple-600 transition-colors">Admin Console</h3>
                      <p className="text-slate-600 leading-relaxed text-sm max-w-xs mx-auto">
                        Institution-wide oversight, department analytics, bulk data management, and system configuration.
                      </p>
                      <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-purple-50 border border-purple-200 px-5 py-2 text-sm font-semibold text-purple-600 group-hover:bg-purple-600 group-hover:text-white group-hover:border-purple-600 transition-all duration-300 shadow-xs">
                        Enter Console <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* ─── STAGE 2: AUTH FORM ─── */}
          {stage === 'auth' && (
            <motion.div
              key="auth"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, type: 'spring', stiffness: 100 }}
              className="mx-auto max-w-5xl"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                
                {/* LEFT: Visual & Feature Details */}
                <div className="hidden lg:flex flex-col items-center">
                  <motion.div
                    animate={{ y: [0, -12, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    {selectedRole === 'mentor' ? <MentorVisual /> : <AdminVisual />}
                  </motion.div>
                  
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-16 text-center"
                  >
                    <h2 className="text-3xl font-bold text-slate-900 mb-3">
                      {selectedRole === 'mentor' ? 'Mentor Portal' : 'Admin Console'}
                    </h2>
                    <p className="text-slate-600 max-w-sm leading-relaxed">
                      {selectedRole === 'mentor' 
                        ? 'Empowering educators to prevent student dropout through AI-driven insights and early intervention.' 
                        : 'Institution-wide oversight and data management for comprehensive student success analytics.'}
                    </p>
                    
                    {/* Feature bullets */}
                    <div className="mt-8 space-y-3 text-left max-w-xs mx-auto">
                      {(selectedRole === 'mentor' 
                        ? ['Real-time risk dashboards', 'AI-powered student chat', 'Intervention tracking']
                        : ['Department-wise analytics', 'Bulk CSV uploads', 'System-wide reports']
                      ).map((item, i) => (
                        <motion.div 
                          key={item}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4 + i * 0.1 }}
                          className="flex items-center gap-3 text-sm text-slate-700 font-medium"
                        >
                          <div className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 ${selectedRole === 'mentor' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                            <CheckCircle2 className="h-4 w-4" />
                          </div>
                          {item}
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </div>

                {/* RIGHT: Light Glass Auth Card */}
                <div className="relative">
                  <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-r from-blue-200/40 via-indigo-200/40 to-purple-200/40 blur-2xl opacity-70" />
                  
                  <div className="relative rounded-[2rem] border border-slate-200/90 bg-white/90 backdrop-blur-2xl p-8 shadow-2xl shadow-slate-300/50">
                    <button
                      onClick={() => setStage('role')}
                      className="mb-6 flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors group font-medium"
                    >
                      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> 
                      Change Portal
                    </button>

                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 shadow-xs">
                      {selectedRole === 'mentor' ? (
                        <><GraduationCap className="h-4 w-4 text-blue-600" /><span className="text-sm text-blue-700 font-semibold capitalize">{selectedRole} Access</span></>
                      ) : (
                        <><ShieldCheck className="h-4 w-4 text-purple-600" /><span className="text-sm text-purple-700 font-semibold capitalize">{selectedRole} Access</span></>
                      )}
                    </div>

                    <h3 className="text-2xl font-bold text-slate-900 mb-1">
                      {mode === 'signin' ? 'Welcome Back' : 'Join the Platform'}
                    </h3>
                    <p className="text-slate-500 text-sm mb-8">
                      {mode === 'signin' ? 'Sign in to continue your session' : 'Create your verified institutional account'}
                    </p>

                    {/* Social Login */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                      <button
                        type="button"
                        onClick={() => alert('Google OAuth: Configure client_id in production')}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-xs"
                      >
                        <Chrome className="h-4 w-4 text-red-500" />
                        Google
                      </button>
                      <button
                        type="button"
                        onClick={() => alert('GitHub OAuth: Configure client_id in production')}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-xs"
                      >
                        <Github className="h-4 w-4 text-slate-800" />
                        GitHub
                      </button>
                    </div>

                    <div className="relative mb-6">
                      <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
                      <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-3 text-slate-400 font-medium">Or use email</span></div>
                    </div>

                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700 flex items-start gap-2 shadow-xs"
                        >
                          <XCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
                          {error}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      {/* FULL NAME */}
                      <AnimatePresence>
                        {mode === 'signup' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Full Name</label>
                            <div className="relative">
                              <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                              <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} onFocus={() => setFocusedField('name')} onBlur={() => setFocusedField(null)} className={inputClasses('name')} placeholder="Dr. Rajesh Kumar" required={mode === 'signup'} />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* EMAIL */}
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">Email Address</label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input type="email" value={email} onChange={e => setEmail(e.target.value)} onFocus={() => setFocusedField('email')} onBlur={() => setFocusedField(null)} className={inputClasses('email')} placeholder="you@institution.edu" required />
                        </div>
                      </div>

                      {/* DEPT + EMP ID */}
                      <AnimatePresence>
                        {mode === 'signup' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="mb-1.5 block text-sm font-semibold text-slate-700">Department</label>
                              <div className="relative">
                                <Building2 className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <select value={department} onChange={e => setDepartment(e.target.value)} onFocus={() => setFocusedField('dept')} onBlur={() => setFocusedField(null)} className={`${inputClasses('dept')} appearance-none`} required={mode === 'signup'}>
                                  <option value="" className="bg-white text-slate-400">Select</option>
                                  <option value="CSE" className="bg-white text-slate-900">Computer Science</option>
                                  <option value="IT" className="bg-white text-slate-900">Information Tech</option>
                                  <option value="Mechanical" className="bg-white text-slate-900">Mechanical</option>
                                  <option value="Civil" className="bg-white text-slate-900">Civil</option>
                                  <option value="Electrical" className="bg-white text-slate-900">Electrical</option>
                                </select>
                              </div>
                            </div>
                            <div>
                              <label className="mb-1.5 block text-sm font-semibold text-slate-700">Employee ID</label>
                              <div className="relative">
                                <IdCard className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input type="text" value={employeeId} onChange={e => setEmployeeId(e.target.value)} onFocus={() => setFocusedField('empid')} onBlur={() => setFocusedField(null)} className={inputClasses('empid')} placeholder="EMP-2026-001" required={mode === 'signup'} />
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* PHONE */}
                      <AnimatePresence>
                        {mode === 'signup' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Phone Number</label>
                            <div className="relative">
                              <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} onFocus={() => setFocusedField('phone')} onBlur={() => setFocusedField(null)} className={inputClasses('phone')} placeholder="+91 98765 43210" required={mode === 'signup'} />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* PASSWORD */}
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">Password</label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} onFocus={() => setFocusedField('password')} onBlur={() => setFocusedField(null)} className={`${inputClasses('password')} pr-10`} placeholder="••••••••" required />
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                        {mode === 'signup' && <PasswordStrength password={password} />}
                      </div>

                      {/* CONFIRM PASSWORD */}
                      <AnimatePresence>
                        {mode === 'signup' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Confirm Password</label>
                            <div className="relative">
                              <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                              <input type={showConfirm ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} onFocus={() => setFocusedField('confirm')} onBlur={() => setFocusedField(null)} className={`${inputClasses('confirm')} pr-10`} placeholder="••••••••" required={mode === 'signup'} />
                              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                            {confirmPassword && password !== confirmPassword && (
                              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1"><XCircle className="h-3.5 w-3.5" /> Passwords do not match</p>
                            )}
                            {confirmPassword && password === confirmPassword && (
                              <p className="mt-1.5 text-xs text-emerald-600 flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Passwords match</p>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* TERMS */}
                      <AnimatePresence>
                        {mode === 'signup' && (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-start gap-3">
                            <input type="checkbox" id="terms" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                            <label htmlFor="terms" className="text-xs text-slate-600 leading-relaxed">
                              I agree to the <span className="text-blue-600 font-medium hover:underline cursor-pointer">Terms of Service</span> and <span className="text-blue-600 font-medium hover:underline cursor-pointer">Privacy Policy</span>. I confirm that I am a verified {selectedRole} at this institution.
                            </label>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* SUBMIT BUTTON */}
                      <button type="submit" disabled={loading} className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:from-blue-700 hover:to-indigo-700 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/35 disabled:opacity-50">
                        <span className="relative z-10 flex items-center justify-center gap-2">
                          {loading ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white" />
                          ) : (
                            <>{mode === 'signin' ? 'Sign In' : 'Create Account'}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></>
                          )}
                        </span>
                      </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-slate-500">
                      {mode === 'signin' ? "Don't have an account?" : "Already registered?"}{' '}
                      <button onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); }} className="font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                        {mode === 'signin' ? 'Register Now' : 'Sign In'}
                      </button>
                    </p>

                    {/* Demo Credentials Box */}
                    <div className="mt-6 rounded-xl bg-slate-50 border border-slate-200/80 p-4 shadow-xs">
                      <p className="text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wider flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        Demo Credentials
                      </p>
                      <div className="space-y-1.5 text-xs font-mono">
                        <div className="flex items-center justify-between text-slate-600">
                          <span>Mentor:</span>
                          <span className="text-blue-600 font-medium">mentor@ldrphackathon.com</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-600">
                          <span>Admin:</span>
                          <span className="text-purple-600 font-medium">admin@ldrphackathon.com</span>
                        </div>
                        <div className="text-slate-400 pt-1.5 border-t border-slate-200 mt-1.5 text-[11px]">Password for both: hackathon2026</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Login
