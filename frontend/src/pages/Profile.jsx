import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { motion } from 'framer-motion'
import { 
  User, Mail, Building2, Phone, Shield, Bell, Moon, 
  Globe, Save, Camera, CheckCircle2, Lock, LogOut
} from 'lucide-react'

const Profile = () => {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [saved, setSaved] = useState(false)
  
  // Form states
  const [fullName, setFullName] = useState(user?.full_name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState('+91 98765 43210')
  const [department, setDepartment] = useState('Computer Science')
  const [bio, setBio] = useState('Senior faculty member specializing in student retention and academic counselling.')
  const [notifications, setNotifications] = useState({ email: true, push: true, sms: false })
  const [darkMode, setDarkMode] = useState(true)
  
  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'preferences', label: 'Preferences', icon: Globe },
  ]

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Profile & Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your account and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="rounded-card bg-white shadow-card p-4 space-y-1 border border-slate-200">
            {tabs.map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                    activeTab === tab.id 
                      ? 'bg-accent-blue text-white shadow-md' 
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              )
            })}
            <div className="pt-2 mt-2 border-t border-slate-100">
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-risk-red hover:bg-risk-red-bg transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="rounded-card bg-white shadow-card border border-slate-200 overflow-hidden">
            
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="p-8">
                <div className="flex items-center gap-6 mb-8">
                  <div className="relative">
                    <div className="h-24 w-24 rounded-full bg-gradient-to-br from-accent-blue to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-xl">
                      {user?.full_name?.charAt(0) || 'U'}
                    </div>
                    <button className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-accent-blue hover:border-accent-blue transition-colors shadow-sm">
                      <Camera className="h-4 w-4" />
                    </button>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{user?.full_name}</h3>
                    <p className="text-sm text-slate-500 capitalize">{user?.role} • {department}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-0.5 text-xs font-medium border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" /> Verified Account
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full rounded-lg border border-slate-200 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-200 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-200 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Department</label>
                    <div className="relative">
                      <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <select value={department} onChange={e => setDepartment(e.target.value)} className="w-full rounded-lg border border-slate-200 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 appearance-none bg-white">
                        <option>Computer Science</option>
                        <option>Information Technology</option>
                        <option>Mechanical</option>
                        <option>Civil</option>
                        <option>Electrical</option>
                      </select>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Bio</label>
                    <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 resize-none" />
                  </div>
                </div>

                <div className="mt-8 flex items-center justify-between">
                  <p className="text-xs text-slate-500">Last updated: {new Date().toLocaleDateString()}</p>
                  <button 
                    onClick={handleSave}
                    className="flex items-center gap-2 rounded-lg bg-accent-blue px-6 py-2.5 text-sm font-semibold text-white hover:bg-accent-blue-hover transition-colors"
                  >
                    {saved ? <><CheckCircle2 className="h-4 w-4" /> Saved</> : <><Save className="h-4 w-4" /> Save Changes</>}
                  </button>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="p-8 space-y-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Security Settings</h3>
                
                <div className="rounded-xl border border-slate-200 p-5">
                  <h4 className="font-medium text-slate-900 mb-1">Change Password</h4>
                  <p className="text-sm text-slate-500 mb-4">Update your password to keep your account secure</p>
                  <div className="space-y-3 max-w-md">
                    <input type="password" placeholder="Current password" className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-accent-blue" />
                    <input type="password" placeholder="New password" className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-accent-blue" />
                    <input type="password" placeholder="Confirm new password" className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-accent-blue" />
                    <button className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 transition-colors">Update Password</button>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-5">
                  <h4 className="font-medium text-slate-900 mb-1">Two-Factor Authentication</h4>
                  <p className="text-sm text-slate-500 mb-4">Add an extra layer of security to your account</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-slate-400" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">Authenticator App</p>
                        <p className="text-xs text-slate-500">Not configured</p>
                      </div>
                    </div>
                    <button className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">Enable</button>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="p-8">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Notification Preferences</h3>
                <div className="space-y-4">
                  {[
                    { id: 'email', label: 'Email Notifications', desc: 'Receive daily digest and alerts via email', checked: notifications.email },
                    { id: 'push', label: 'Push Notifications', desc: 'Browser push notifications for high-risk alerts', checked: notifications.push },
                    { id: 'sms', label: 'SMS Alerts', desc: 'Text messages for critical escalations only', checked: notifications.sms },
                  ].map(item => (
                    <div key={item.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors">
                      <div>
                        <p className="font-medium text-slate-900">{item.label}</p>
                        <p className="text-sm text-slate-500">{item.desc}</p>
                      </div>
                      <button 
                        onClick={() => setNotifications(prev => ({...prev, [item.id]: !prev[item.id]}))}
                        className={`relative h-6 w-11 rounded-full transition-colors ${item.checked ? 'bg-accent-blue' : 'bg-slate-200'}`}
                      >
                        <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${item.checked ? 'translate-x-5' : ''}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <div className="p-8">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">System Preferences</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-3">
                      <Moon className="h-5 w-5 text-slate-400" />
                      <div>
                        <p className="font-medium text-slate-900">Dark Mode</p>
                        <p className="text-sm text-slate-500">Toggle between light and dark themes</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setDarkMode(!darkMode)}
                      className={`relative h-6 w-11 rounded-full transition-colors ${darkMode ? 'bg-accent-blue' : 'bg-slate-200'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${darkMode ? 'translate-x-5' : ''}`} />
                    </button>
                  </div>
                  
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="font-medium text-slate-900 mb-1">Language</p>
                    <p className="text-sm text-slate-500 mb-3">Select your preferred language</p>
                    <select className="rounded-lg border border-slate-200 px-4 py-2 text-sm outline-none focus:border-accent-blue">
                      <option>English (US)</option>
                      <option>Hindi</option>
                      <option>Gujarati</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
