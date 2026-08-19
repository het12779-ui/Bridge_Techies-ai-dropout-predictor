import React, { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { MessageBubble, EscalationBanner } from '../components/Chat/MessageBubble'
import { ArrowLeft, Send, BookOpen, Users, Wallet, Calendar } from 'lucide-react'

const quickReplies = [
  { label: 'Offer tutoring', icon: BookOpen },
  { label: 'Check attendance', icon: Users },
  { label: 'Financial aid info', icon: Wallet },
  { label: 'Schedule counsellor', icon: Calendar },
]

const ChatInterface = () => {
  const { studentId } = useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [escalated, setEscalated] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    fetchChatData()
  }, [studentId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const fetchChatData = async () => {
    try {
      let activeStudentId = studentId
      if (!activeStudentId) {
        // If navigating to /chat without studentId, fetch first student
        const listRes = await api.get('/students?limit=1')
        if (listRes.data && listRes.data.length > 0) {
          activeStudentId = listRes.data[0].id
        }
      }

      if (!activeStudentId) {
        setLoading(false)
        return
      }

      const [studentRes, historyRes] = await Promise.all([
        api.get(`/students/${activeStudentId}`),
        api.get(`/chat/${activeStudentId}`)
      ])
      
      setStudent(studentRes.data)
      setMessages(historyRes.data || [])
      setEscalated(historyRes.data?.some(m => m.is_escalation) || false)
      
      if (!historyRes.data || historyRes.data.length === 0) {
        const tier = studentRes.data.latest_risk?.risk_tier === 'green' ? 1 :
                     studentRes.data.latest_risk?.risk_tier === 'amber' ? 2 : 3
        await api.post(`/chat/initiate/${activeStudentId}/${tier}`)
        const newHistory = await api.get(`/chat/${activeStudentId}`)
        setMessages(newHistory.data || [])
      }
    } catch (err) {
      console.error('Chat fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    const activeStudentId = student?.id || studentId
    if (!input.trim() || sending || escalated || !activeStudentId) return

    const userMessage = input.trim()
    setInput('')
    setSending(true)

    try {
      const res = await api.post('/chat/message', {
        student_id: activeStudentId,
        message: userMessage,
        sender: 'student'
      })

      const historyRes = await api.get(`/chat/${activeStudentId}`)
      setMessages(historyRes.data || [])
      
      if (res.data.escalate) {
        setEscalated(true)
      }
    } catch (err) {
      console.error('Send message error:', err)
    } finally {
      setSending(false)
    }
  }

  const handleQuickReply = async (text) => {
    const activeStudentId = student?.id || studentId
    if (escalated || !activeStudentId) return
    setSending(true)
    
    try {
      const res = await api.post('/chat/message', {
        student_id: activeStudentId,
        message: text,
        sender: 'student'
      })

      const historyRes = await api.get(`/chat/${activeStudentId}`)
      setMessages(historyRes.data || [])
      
      if (res.data.escalate) {
        setEscalated(true)
      }
    } catch (err) {
      console.error('Quick reply error:', err)
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading chat session...</div>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-6rem)] flex-col animate-fade-in bg-white rounded-card shadow-card overflow-hidden border border-slate-200 m-6">
      {/* Chat Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(student ? `/students/${student.id}` : '/dashboard')}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h2 className="font-semibold text-slate-900">{student?.name || 'Student Chat'}</h2>
            <p className="text-xs text-slate-500">
              Risk: <span className={`font-medium ${
                student?.latest_risk?.risk_tier === 'red' ? 'text-rose-600' :
                student?.latest_risk?.risk_tier === 'amber' ? 'text-amber-600' : 'text-emerald-600'
              }`}>
                {(student?.latest_risk?.risk_tier || 'green').toUpperCase()}
              </span>
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            setEscalated(true)
            if (student) navigate(`/students/${student.id}`)
          }}
          className="rounded-button bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 transition-colors shadow-sm"
        >
          Escalate to Human
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-slate-50 p-6 space-y-4">
        {escalated && (
          <EscalationBanner mentorName={student?.mentor_name || 'Assigned Mentor'} />
        )}
        
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg.message}
            sender={msg.sender}
            isEscalation={msg.is_escalation}
          />
        ))}
        
        {sending && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-tl-none bg-white border border-slate-200 px-4 py-2.5 shadow-sm">
              <div className="flex gap-1.5 py-1">
                <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Replies */}
      {!escalated && (
        <div className="border-t border-slate-200 bg-white px-6 py-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {quickReplies.map((reply) => {
              const Icon = reply.icon
              return (
                <button
                  key={reply.label}
                  onClick={() => handleQuickReply(reply.label)}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-xs"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {reply.label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Input */}
      <form 
        onSubmit={handleSend}
        className="border-t border-slate-200 bg-white px-6 py-4"
      >
        <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 focus-within:border-accent-blue focus-within:ring-2 focus-within:ring-accent-blue/20">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={escalated ? "Chat locked — escalated to human" : "Type a supportive response..."}
            disabled={escalated}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending || escalated}
            className="rounded-full bg-accent-blue p-2 text-white transition-colors hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  )
}

export default ChatInterface
