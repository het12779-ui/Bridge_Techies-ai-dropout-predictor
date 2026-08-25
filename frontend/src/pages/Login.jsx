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

/* ─── PARTICLE BACKGROUND ─── */
const ParticleBackground = () => {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animationId
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight }
    resize()
    window.addEventListener('resize', resize)
    
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 2 + 0.5,
      dx: (Math.random() - 0.5) * 0.4,
      dy: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.6 + 0.1,
    }))
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      // Gradient orbs
      const g1 = ctx.createRadialGradient(canvas.width*0.2, canvas.height*0.3, 0, canvas.width*0.2, canvas.height*0.3, 500)
      g1.addColorStop(0, 'rgba(59, 130, 246, 0.12)')
      g1.addColorStop(1, 'rgba(15, 23, 42, 0)')
      ctx.fillStyle = g1; ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      const g2 = ctx.createRadialGradient(canvas.width*0.8, canvas.height*0.7, 0, canvas.width*0.8, canvas.height*0.7, 400)
      g2.addColorStop(0, 'rgba(139, 92, 246, 0.08)')
      g2.addColorStop(1, 'rgba(15, 23, 42, 0)')
      ctx.fillStyle = g2; ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      particles.forEach(p => {
        p.x += p.dx; p.y += p.dy
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(147, 197, 253, ${p.opacity})`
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
  const colors = ['bg-slate-700', 'bg-red-500', 'bg-orange-500', 'bg-yellow-400', 'bg-emerald-400', 'bg-emerald-500']
  const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong']
  
  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-1">
        {[1,2,3,4,5].map(i => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= strength ? colors[strength] : 'bg-slate-800'}`} />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-slate-400 font-medium">{labels[strength]}</span>
        <span className="text-[11px] text-slate-600">{strength}/5</span>
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-1">
        {checks.map(check => (
          <div key={check.label} className="flex items-center gap-1">
            {check.valid ? <CheckCircle2 className="h-3 w-3 text-emerald-500" /> : <XCircle className="h-3 w-3 text-slate-700" />}
            <span className={`text-[11px] ${check.valid ? 'text-emerald-400' : 'text-slate-600'}`}>{check.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── MENTOR CARD VISUAL ─── */
const MentorVisual = () => (
  <div className="relative h-40 w-40 mx-auto">
    {/* Outer glow rings */}
    <motion.div 
      animate={{ rotate: 360 }}
      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-0 rounded-full border border-dashed border-blue-500/20"
    />
    <motion.div 
      animate={{ rotate: -360 }}
      transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-2 rounded-full border border-blue-400/10"
    />
    {/* Floating books */}
    <motion.div
      animate={{ y: [-5, 5, -5], rotate: [-5, 5, -5] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -top-2 left-2"
    >
      <BookOpen className="h-6 w-6 text-blue-400/60" />
    </motion.div>
    <motion.div
      animate={{ y: [5, -5, 5], rotate: [5, -5, 5] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
      className="absolute top-4 -right-2"
    >
      <BookOpen className="h-5 w-5 text-blue-300/40" />
    </motion.div>
    {/* Central glass orb */}
    <div className="absolute inset-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/10 backdrop-blur-md border border-blue-400/20 flex items-center justify-center shadow-[0_0_40px_rgba(59,130,246,0.15)]">
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <GraduationCap className="h-14 w-14 text-blue-300 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
      </motion.div>
    </div>
    {/* Orbiting student dots */}
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-0"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
    </motion.div>
    <motion.div
      animate={{ rotate: -360 }}
      transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-3"
    >
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
    </motion.div>
    {/* Bottom label */}
    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
      <span className="text-[10px] uppercase tracking-[0.2em] text-blue-400/60 font-semibold">Student Success</span>
    </div>
  </div>
)

/* ─── ADMIN CARD VISUAL ─── */
const AdminVisual = () => (
  <div className="relative h-40 w-40 mx-auto">
    {/* Outer hexagon-ish ring */}
    <motion.div 
      animate={{ rotate: 360 }}
      transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-0 rounded-3xl border border-dashed border-purple-500/20 rotate-45"
    />
    <motion.div 
      animate={{ rotate: -360 }}
      transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-3 rounded-2xl border border-purple-400/10 rotate-12"
    />
    {/* Floating chart elements */}
    <motion.div
      animate={{ y: [-4, 4, -4] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -top-1 right-4"
    >
      <BarChart3 className="h-6 w-6 text-purple-400/50" />
    </motion.div>
    <motion.div
      animate={{ y: [4, -4, 4] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      className="absolute top-6 -left-3"
    >
      <Users className="h-5 w-5 text-purple-300/40" />
    </motion.div>
    {/* Central shield orb */}
    <div className="absolute inset-4 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/10 backdrop-blur-md border border-purple-400/20 flex items-center justify-center shadow-[0_0_40px_rgba(139,92,246,0.15)]">
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="relative"
      >
        <ShieldCheck className="h-14 w-14 text-purple-300 drop-shadow-[0_0_15px_rgba(139,92,246,0.5)]" />
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 rounded-full bg-purple-400/20 blur-xl"
        />
      </motion.div>
    </div>
    {/* Orbiting data points */}
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-0"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-purple-400 shadow-[0_0_10px_rgba(139,92,246,0.8)]" />
    </motion.div>
    <motion.div
      animate={{ rotate: -360 }}
      transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-3"
    >
      <div className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-pink-300 shadow-[0_0_8px_rgba(244,114,182,0.8)]" />
    </motion.div>
    {/* Grid pattern overlay */}
    <div className="absolute inset-0 rounded-full opacity-10" 
      style={{ backgroundImage: 'radial-gradient(circle, rgba(139,92,246,0.3) 1px, transparent 1px)', backgroundSize: '8px 8px' }} 
    />
    {/* Bottom label */}
    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
      <span className="text-[10px] uppercase tracking-[0.2em] text-purple-400/60 font-semibold">Institution Control</span>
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
      // Sign In validation - just check password not empty
      if (!password) {
        setError('Please enter your password')
        return
      }
    } else {
      // Sign Up validation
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
          role: selectedRole, // This passes 'mentor' or 'admin' from role selection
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
    w-full rounded-xl border bg-slate-800/50 backdrop-blur-sm px-4 py-3 pl-11
    text-sm text-white placeholder:text-slate-500
    outline-none transition-all duration-200
    ${focusedField === fieldName 
      ? 'border-accent-blue ring-2 ring-accent-blue/20' 
      : 'border-slate-700 hover:border-slate-600'}
  `

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950">
      <ParticleBackground />
      
      {/* Ambient floating shapes */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div 
          animate={{ y: [0, -30, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-20 left-[10%] h-24 w-24 rounded-3xl bg-blue-500/5 border border-blue-500/10 backdrop-blur-sm"
        />
        <motion.div 
          animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-32 right-[15%] h-20 w-20 rounded-2xl bg-purple-500/5 border border-purple-500/10 backdrop-blur-sm"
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
                  className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-accent-blue to-blue-600 shadow-2xl shadow-blue-500/25"
                >
                  <Fingerprint className="h-10 w-10 text-white" />
                </motion.div>
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight"
                >
                  Welcome to{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 animate-gradient">
                    Dropout Predictor
                  </span>
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-slate-400 text-lg"
                >
                  AI-powered student retention platform. Select your portal to continue.
                </motion.p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* MENTOR CARD */}
                <motion.button
                  whileHover={{ scale: 1.03, y: -5 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleRoleSelect('mentor')}
                  className="group relative overflow-hidden rounded-[2rem] border border-blue-500/20 bg-slate-900/40 backdrop-blur-xl p-10 text-center transition-all hover:border-blue-500/40 hover:shadow-[0_0_60px_rgba(59,130,246,0.15)]"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative flex flex-col items-center">
                    <MentorVisual />
                    <div className="mt-12">
                      <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-blue-300 transition-colors">Mentor Portal</h3>
                      <p className="text-slate-400 leading-relaxed text-sm max-w-xs mx-auto">
                        Access student risk dashboards, manage interventions, and guide at-risk students through AI-assisted mentorship.
                      </p>
                      <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue-500/10 border border-blue-500/20 px-5 py-2 text-sm font-medium text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
                        Enter Portal <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>
                </motion.button>

                {/* ADMIN CARD */}
                <motion.button
                  whileHover={{ scale: 1.03, y: -5 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleRoleSelect('admin')}
                  className="group relative overflow-hidden rounded-[2rem] border border-purple-500/20 bg-slate-900/40 backdrop-blur-xl p-10 text-center transition-all hover:border-purple-500/40 hover:shadow-[0_0_60px_rgba(139,92,246,0.15)]"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative flex flex-col items-center">
                    <AdminVisual />
                    <div className="mt-12">
                      <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-purple-300 transition-colors">Admin Console</h3>
                      <p className="text-slate-400 leading-relaxed text-sm max-w-xs mx-auto">
                        Institution-wide oversight, department analytics, bulk data management, and system configuration.
                      </p>
                      <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-purple-500/10 border border-purple-500/20 px-5 py-2 text-sm font-medium text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-all duration-300">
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
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4, type: 'spring', stiffness: 100 }}
              className="mx-auto max-w-5xl"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                
                {/* LEFT: Visual */}
                <div className="hidden lg:flex flex-col items-center">
                  <motion.div
                    animate={{ y: [0, -15, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    {selectedRole === 'mentor' ? <MentorVisual /> : <AdminVisual />}
                  </motion.div>
                  
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-16 text-center"
                  >
                    <h2 className="text-3xl font-bold text-white mb-3">
                      {selectedRole === 'mentor' ? 'Mentor Portal' : 'Admin Console'}
                    </h2>
                    <p className="text-slate-400 max-w-sm">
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
                          transition={{ delay: 0.7 + i * 0.1 }}
                          className="flex items-center gap-3 text-sm text-slate-400"
                        >
                          <div className={`h-6 w-6 rounded-full flex items-center justify-center ${selectedRole === 'mentor' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'}`}>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </div>
                          {item}
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </div>

                {/* RIGHT: Glass Auth Card */}
                <div className="relative">
                  <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-blue-500/20 blur-xl opacity-50" />
                  
                  <div className="relative rounded-[2rem] border border-white/10 bg-slate-900/80 backdrop-blur-2xl p-8 shadow-2xl">
                    <button
                      onClick={() => setStage('role')}
                      className="mb-6 flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors group"
                    >
                      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> 
                      Change Portal
                    </button>

                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5">
                      {selectedRole === 'mentor' ? (
                        <><GraduationCap className="h-4 w-4 text-blue-400" /><span className="text-sm text-blue-400 font-medium capitalize">{selectedRole} Access</span></>
                      ) : (
                        <><ShieldCheck className="h-4 w-4 text-purple-400" /><span className="text-sm text-purple-400 font-medium capitalize">{selectedRole} Access</span></>
                      )}
                    </div>

                    <h3 className="text-2xl font-bold text-white mb-1">
                      {mode === 'signin' ? 'Welcome Back' : 'Join the Platform'}
                    </h3>
                    <p className="text-slate-400 text-sm mb-8">
                      {mode === 'signin' ? 'Sign in to continue your session' : 'Create your verified institutional account'}
                    </p>

                    {/* Social Login */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                      <button
                        type="button"
                        onClick={() => alert('Google OAuth: Configure client_id in production')}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-all hover:border-slate-600"
                      >
                        <Chrome className="h-4 w-4 text-red-400" />
                        Google
                      </button>
                      <button
                        type="button"
                        onClick={() => alert('GitHub OAuth: Configure client_id in production')}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-all hover:border-slate-600"
                      >
                        <Github className="h-4 w-4" />
                        GitHub
                      </button>
                    </div>

                    <div className="relative mb-6">
                      <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-700/50" /></div>
                      <div className="relative flex justify-center text-xs uppercase"><span className="bg-slate-900 px-3 text-slate-500">Or use email</span></div>
                    </div>

                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400 flex items-start gap-2"
                        >
                          <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
                          {error}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      {/* FULL NAME */}
                      <AnimatePresence>
                        {mode === 'signup' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                            <label className="mb-1.5 block text-sm font-medium text-slate-300">Full Name</label>
                            <div className="relative">
                              <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                              <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} onFocus={() => setFocusedField('name')} onBlur={() => setFocusedField(null)} className={inputClasses('name')} placeholder="Dr. Rajesh Kumar" required={mode === 'signup'} />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* EMAIL */}
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-300">Email Address</label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                          <input type="email" value={email} onChange={e => setEmail(e.target.value)} onFocus={() => setFocusedField('email')} onBlur={() => setFocusedField(null)} className={inputClasses('email')} placeholder="you@institution.edu" required />
                        </div>
                      </div>

                      {/* DEPT + EMP ID */}
                      <AnimatePresence>
                        {mode === 'signup' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="mb-1.5 block text-sm font-medium text-slate-300">Department</label>
                              <div className="relative">
                                <Building2 className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                                <select value={department} onChange={e => setDepartment(e.target.value)} onFocus={() => setFocusedField('dept')} onBlur={() => setFocusedField(null)} className={`${inputClasses('dept')} appearance-none`} required={mode === 'signup'}>
                                  <option value="" className="bg-slate-900 text-slate-400">Select</option>
                                  <option value="CSE" className="bg-slate-900">Computer Science</option>
                                  <option value="IT" className="bg-slate-900">Information Tech</option>
                                  <option value="Mechanical" className="bg-slate-900">Mechanical</option>
                                  <option value="Civil" className="bg-slate-900">Civil</option>
                                  <option value="Electrical" className="bg-slate-900">Electrical</option>
                                </select>
                              </div>
                            </div>
                            <div>
                              <label className="mb-1.5 block text-sm font-medium text-slate-300">Employee ID</label>
                              <div className="relative">
                                <IdCard className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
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
                            <label className="mb-1.5 block text-sm font-medium text-slate-300">Phone Number</label>
                            <div className="relative">
                              <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} onFocus={() => setFocusedField('phone')} onBlur={() => setFocusedField(null)} className={inputClasses('phone')} placeholder="+91 98765 43210" required={mode === 'signup'} />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* PASSWORD */}
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-300">Password</label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                          <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} onFocus={() => setFocusedField('password')} onBlur={() => setFocusedField(null)} className={`${inputClasses('password')} pr-10`} placeholder="••••••••" required />
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                        {mode === 'signup' && <PasswordStrength password={password} />}
                      </div>

                      {/* CONFIRM PASSWORD */}
                      <AnimatePresence>
                        {mode === 'signup' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                            <label className="mb-1.5 block text-sm font-medium text-slate-300">Confirm Password</label>
                            <div className="relative">
                              <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                              <input type={showConfirm ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} onFocus={() => setFocusedField('confirm')} onBlur={() => setFocusedField(null)} className={`${inputClasses('confirm')} pr-10`} placeholder="••••••••" required={mode === 'signup'} />
                              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                            {confirmPassword && password !== confirmPassword && (
                              <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1"><XCircle className="h-3 w-3" /> Passwords do not match</p>
                            )}
                            {confirmPassword && password === confirmPassword && (
                              <p className="mt-1.5 text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Passwords match</p>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* TERMS */}
                      <AnimatePresence>
                        {mode === 'signup' && (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-start gap-3">
                            <input type="checkbox" id="terms" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-800 text-accent-blue focus:ring-accent-blue" />
                            <label htmlFor="terms" className="text-xs text-slate-400 leading-relaxed">
                              I agree to the <span className="text-blue-400 hover:underline cursor-pointer">Terms of Service</span> and <span className="text-blue-400 hover:underline cursor-pointer">Privacy Policy</span>. I confirm that I am a verified {selectedRole} at this institution and all provided information is accurate.
                            </label>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* SUBMIT */}
                      <button type="submit" disabled={loading} className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-accent-blue to-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 disabled:opacity-50">
                        <span className="relative z-10 flex items-center justify-center gap-2">
                          {loading ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white" />
                          ) : (
                            <>{mode === 'signin' ? 'Sign In' : 'Create Account'}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></>
                          )}
                        </span>
                      </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-slate-400">
                      {mode === 'signin' ? "Don't have an account?" : "Already registered?"}{' '}
                      <button onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); }} className="font-semibold text-blue-400 hover:text-blue-300 transition-colors">
                        {mode === 'signin' ? 'Register Now' : 'Sign In'}
                      </button>
                    </p>

                    {/* Demo Credentials Box */}
                    <div className="mt-6 rounded-xl bg-slate-800/50 border border-slate-700/50 p-4">
                      <p className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Demo Credentials
                      </p>
                      <div className="space-y-1.5 text-xs font-mono">
                        <div className="flex items-center justify-between text-slate-400">
                          <span>Mentor:</span>
                          <span className="text-blue-400">mentor@ldrphackathon.com</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-400">
                          <span>Admin:</span>
                          <span className="text-purple-400">admin@ldrphackathon.com</span>
                        </div>
                        <div className="text-slate-500 pt-1 border-t border-slate-700/50 mt-1">Password for both: hackathon2026</div>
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
