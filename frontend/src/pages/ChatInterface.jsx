import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Send, Sparkles, ShieldAlert, Clock,
  BookOpen, Calendar, Wallet, UserCheck, MoreVertical,
  Phone, Video, Paperclip, Smile, Bot, AlertCircle,
  Search, Filter, GraduationCap, RefreshCw, Zap,
  TrendingUp, BarChart3, ChevronRight, User, CheckCircle2
} from 'lucide-react';
import MessageBubble from '../components/Chat/MessageBubble';
import EscalationBanner from '../components/Chat/EscalationBanner';
import QuickReply from '../components/Chat/QuickReply';

// Default mock students list for student selection panel
const MOCK_STUDENTS_LIST = [
  {
    id: '1',
    name: 'Rahul Sharma',
    roll_number: '2024-CS-104',
    department: 'Computer Science',
    latest_risk: { dp_score: 78, risk_tier: 'red', explanation: 'Low attendance (54%) and 3 consecutive backlogs in Data Structures & Discrete Math.' },
    attendance: { current_pct: 54 },
    academic: { semester_gpa: 5.2, backlog_count: 3 },
    socio_economic: { fee_delay_streak: 2 }
  },
  {
    id: '2',
    name: 'Ananya Patel',
    roll_number: '2024-EC-088',
    department: 'Electronics',
    latest_risk: { dp_score: 48, risk_tier: 'amber', explanation: 'Sudden dip in mid-term scores and pending lab assignments.' },
    attendance: { current_pct: 72 },
    academic: { semester_gpa: 6.8, backlog_count: 1 },
    socio_economic: { fee_delay_streak: 0 }
  },
  {
    id: '3',
    name: 'Priya Singh',
    roll_number: '2024-IT-142',
    department: 'Information Tech',
    latest_risk: { dp_score: 18, risk_tier: 'green', explanation: 'Consistently high attendance and strong academic performance.' },
    attendance: { current_pct: 91 },
    academic: { semester_gpa: 8.9, backlog_count: 0 },
    socio_economic: { fee_delay_streak: 0 }
  },
  {
    id: '4',
    name: 'Vikram Verma',
    roll_number: '2024-ME-052',
    department: 'Mechanical',
    latest_risk: { dp_score: 82, risk_tier: 'red', explanation: 'Critical fee delay streak (4 months) combined with low lab attendance.' },
    attendance: { current_pct: 48 },
    academic: { semester_gpa: 4.9, backlog_count: 4 },
    socio_economic: { fee_delay_streak: 4 }
  }
];

// Pre-populated demo conversation history for demo experience
const DEMO_CHATS_BY_STUDENT = {
  'general': [
    {
      id: 'gen-1',
      sender: 'ai',
      message: "Hello! I am **Eva**, your EduPredict AI Academic Mentor & Assistant. 🎓\nHow can I help you today? You can ask me to analyze student dropout risks, draft intervention plans, or recommend personalized study strategies.",
      created_at: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'gen-2',
      sender: 'user',
      message: "What strategies work best for students flagged as High Risk due to low attendance?",
      created_at: new Date(Date.now() - 1800000).toISOString()
    },
    {
      id: 'gen-3',
      sender: 'ai',
      message: "For students flagged with **High Attendance Risk**, the most effective 4-step intervention strategy includes:\n\n• **Immediate 1-on-1 Check-in**: Identify root causes (health, financial, or commute issues).\n• **Peer Study Buddy Assignment**: Pair with a high-performing student in the same cohort.\n• **Bi-Weekly Attendance Contract**: Set achievable milestones (e.g. reach 75% in 3 weeks).\n• **Counselor & Guardian Sync**: Ensure transparent support from faculty and family.\n\nWould you like me to generate a personalized template for a specific student?",
      created_at: new Date(Date.now() - 900000).toISOString()
    }
  ],
  '1': [
    {
      id: 'st-1-1',
      sender: 'ai',
      message: "Greetings! I've analyzed **Rahul Sharma's** profile. Rahul is currently flagged in the **High Risk (78% Dropout Probability)** tier due to critical attendance (54%) and 3 backlogs.\n\nRecommended priority action: Schedule an urgent academic counseling session.",
      created_at: new Date(Date.now() - 7200000).toISOString()
    },
    {
      id: 'st-1-2',
      sender: 'user',
      message: "Can you recommend a target recovery plan for Data Structures?",
      created_at: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'st-1-3',
      sender: 'ai',
      message: "Here is a **Customized 3-Week Remedial Plan** for Rahul in Data Structures:\n\n• **Week 1 (Fundamentals)**: Focus on Arrays, Linked Lists, & Complexity analysis (1 hr daily).\n• **Week 2 (Core Concepts)**: Stacks, Queues, & Binary Search Trees practice sets.\n• **Week 3 (Past Exam Papers)**: Solve previous 3 years' backlog question papers.\n• **Mentor Tracking**: Weekly quiz check-in every Friday at 4 PM.\n\nShall I log this as an active intervention in the system?",
      created_at: new Date(Date.now() - 1800000).toISOString()
    }
  ]
};

// Suggested quick prompts
const QUICK_PROMPTS = [
  { label: '📊 Analyze Risk Factors', icon: BarChart3 },
  { label: '📚 Recommend Study Plan', icon: BookOpen },
  { label: '⏰ Attendance Recovery', icon: Clock },
  { label: '💰 Financial Aid Check', icon: Wallet },
  { label: '🤝 Schedule 1-on-1 Session', icon: Calendar },
];

/**
 * Smart AI Reply Generator when backend API is in demo mode or offline
 */
const generateSmartAIReply = (query, studentName = 'the student') => {
  const q = query.toLowerCase();

  if (q.includes('attendance') || q.includes('absent') || q.includes('leave')) {
    return `Regarding **attendance recovery for ${studentName}**:\n\n• **Current Status**: Attendance needs immediate monitoring to cross the mandatory 75% threshold.\n• **Recommended Step 1**: Issue a supportive attendance warning with automated weekly SMS reminders.\n• **Recommended Step 2**: Offer flexible makeup lab slots on Friday afternoons.\n• **Expected Outcome**: Attendance growth of +15% over the next 4 weeks.\n\nWould you like me to draft an email notification for ${studentName}?`;
  }

  if (q.includes('risk') || q.includes('analyze') || q.includes('score') || q.includes('why')) {
    return `**Risk Factor Analysis for ${studentName}**:\n\n• **Primary Risk Driver**: Academic backlogs and attendance drop.\n• **Secondary Factor**: Late submission of internal continuous assessments.\n• **Confidence Score**: 89% AI Engine accuracy based on historical cohort patterns.\n• **Key Takeaway**: Early intervention within 7 days reduces dropout probability by up to 64%.`;
  }

  if (q.includes('study') || q.includes('remedial') || q.includes('plan') || q.includes('exam') || q.includes('backlog')) {
    return `**Personalized Academic Recovery Action Plan** for **${studentName}**:\n\n• **Phase 1 (Week 1-2)**: Daily 45-minute focused revision on high-weightage topics.\n• **Phase 2 (Week 3)**: Mock practice quizzes & peer-to-peer study group participation.\n• **Phase 3 (Week 4)**: Pre-exam review session with subject mentor.\n\nLog this intervention in EduPredict to track progress!`;
  }

  if (q.includes('financial') || q.includes('fee') || q.includes('scholarship') || q.includes('money')) {
    return `**Financial Aid & Support Options**:\n\n• **Institutional Installment Plan**: Split outstanding semester fees into 3 flexible payments.\n• **Emergency Student Support Grant**: Eligible for up to 40% fee waiver based on merit/need.\n• **Work-Study Program**: 5 hours/week campus assistantship available.\n\nWould you like me to alert the Dean of Student Welfare office?`;
  }

  if (q.includes('schedule') || q.includes('meeting') || q.includes('counsel') || q.includes('talk')) {
    return `**1-on-1 Counseling Session Setup**:\n\n• **Suggested Time**: Tomorrow at 2:30 PM (Faculty Office 302).\n• **Agenda**: Academic goals, attendance review, and personal support.\n• **Automated Calendar Invite**: Ready to be dispatched to ${studentName} and assigned mentor.`;
  }

  return `Thank you for your prompt regarding **${studentName}**! 🌟\n\nI have evaluated the academic records and context:\n\n• **Status Update**: Active monitoring enabled.\n• **AI Guidance**: Maintain continuous mentor check-ins and log weekly notes in the Intervention Log.\n• **Next Step**: Select a specific action prompt or ask any detailed question to tailor further recommendations.`;
};

const ChatInterface = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();

  // Selected student state (or null for General Mode)
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentsList, setStudentsList] = useState(MOCK_STUDENTS_LIST);
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [escalated, setEscalated] = useState(false);
  const [showStudentDetails, setShowStudentDetails] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Load students list and handle route params
  useEffect(() => {
    fetchInitialData();
  }, [studentId]);

  // Scroll to bottom on message update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      // 1. Fetch real students list from backend
      const studentsRes = await api.get('/students?limit=100');
      if (studentsRes.data && Array.isArray(studentsRes.data) && studentsRes.data.length > 0) {
        setStudentsList(studentsRes.data);
      }
    } catch (err) {
      console.log('Using mock students fallback list');
    }

    // Determine target student
    let activeStudent = null;
    if (studentId) {
      try {
        const singleRes = await api.get(`/students/${studentId}`);
        activeStudent = singleRes.data;
      } catch (err) {
        activeStudent = MOCK_STUDENTS_LIST.find(s => s.id === studentId) || MOCK_STUDENTS_LIST[0];
      }
    }

    setSelectedStudent(activeStudent);

    // 2. Fetch chat history for selected student
    if (activeStudent) {
      try {
        const historyRes = await api.get(`/chat/${activeStudent.id}`);
        if (historyRes.data && Array.isArray(historyRes.data) && historyRes.data.length > 0) {
          setMessages(historyRes.data);
          setEscalated(historyRes.data.some(m => m.is_escalation));
        } else {
          // Default demo chat for this student
          const demo = DEMO_CHATS_BY_STUDENT[activeStudent.id] || [
            {
              id: 'init-1',
              sender: 'ai',
              message: `Greetings! I am Eva, the AI Academic Mentor. I am currently monitoring **${activeStudent.name}** (${activeStudent.roll_number || 'CS Dept'}).\n\nRisk Level: **${(activeStudent.latest_risk?.risk_tier || 'Medium').toUpperCase()}** (${activeStudent.latest_risk?.dp_score || 45}% probability).\nHow would you like to assist ${activeStudent.name} today?`,
              created_at: new Date().toISOString()
            }
          ];
          setMessages(demo);
          setEscalated(false);
        }
      } catch (err) {
        const demo = DEMO_CHATS_BY_STUDENT[activeStudent.id] || [
          {
            id: 'init-1',
            sender: 'ai',
            message: `Greetings! I am Eva, the AI Academic Mentor. I am currently monitoring **${activeStudent.name}** (${activeStudent.roll_number || 'CS Dept'}).\n\nRisk Level: **${(activeStudent.latest_risk?.risk_tier || 'Medium').toUpperCase()}** (${activeStudent.latest_risk?.dp_score || 45}% probability).\nHow would you like to assist ${activeStudent.name} today?`,
            created_at: new Date().toISOString()
          }
        ];
        setMessages(demo);
        setEscalated(false);
      }
    } else {
      // General Tutor Mode
      setMessages(DEMO_CHATS_BY_STUDENT['general']);
      setEscalated(false);
    }

    setLoading(false);
  };

  // Switch selected student
  const handleSelectStudent = (st) => {
    if (st === null) {
      setSelectedStudent(null);
      navigate('/chat');
    } else {
      setSelectedStudent(st);
      navigate(`/chat/${st.id}`);
    }
  };

  // Send message handler
  const handleSend = async (e) => {
    if (e) e.preventDefault();
    const messageText = input.trim();
    if (!messageText || sending || escalated) return;

    setInput('');
    setSending(true);

    const userMsgObj = {
      id: `user-${Date.now()}`,
      sender: 'user',
      message: messageText,
      created_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsgObj]);

    // Try backend API first
    let apiSuccess = false;
    if (selectedStudent?.id) {
      try {
        const res = await api.post('/chat/message', {
          student_id: selectedStudent.id,
          message: messageText,
          sender: 'student'
        });

        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          const historyRes = await api.get(`/chat/${selectedStudent.id}`);
          if (historyRes.data && Array.isArray(historyRes.data)) {
            setMessages(historyRes.data);
            apiSuccess = true;
          }
        }
      } catch (err) {
        console.log('Backend chat API offline/demo fallback activated');
      }
    }

    // Fallback AI reply generator if API didn't handle it
    if (!apiSuccess) {
      setTimeout(() => {
        const aiReplyText = generateSmartAIReply(messageText, selectedStudent?.name || 'General Student');
        const aiMsgObj = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          message: aiReplyText,
          created_at: new Date().toISOString()
        };
        setMessages(prev => [...prev, aiMsgObj]);
        setSending(false);
      }, 700);
    } else {
      setSending(false);
    }
  };

  const handleQuickPromptSelect = (promptText) => {
    setInput(promptText);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  // Filter students
  const filteredStudents = useMemo(() => {
    return studentsList.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (s.roll_number && s.roll_number.toLowerCase().includes(searchQuery.toLowerCase())) ||
                            (s.department && s.department.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesRisk = riskFilter === 'all' || s.latest_risk?.risk_tier === riskFilter;
      return matchesSearch && matchesRisk;
    });
  }, [studentsList, searchQuery, riskFilter]);

  const activeRiskTier = selectedStudent?.latest_risk?.risk_tier || 'green';
  const tierColorClass = activeRiskTier === 'red' ? 'text-rose-700 bg-rose-50 border-rose-200' :
                         activeRiskTier === 'amber' ? 'text-amber-700 bg-amber-50 border-amber-200' :
                         'text-emerald-700 bg-emerald-50 border-emerald-200';

  return (
    <div className="flex h-[calc(100vh-9.5rem)] gap-4 lg:gap-5 animate-fade-in font-sans selection:bg-blue-100">
      
      {/* LEFT PANEL: Student Selector & Context */}
      <div className="hidden lg:flex w-80 flex-col bg-white border border-slate-200/90 rounded-2xl shadow-soft overflow-hidden shrink-0">
        
        {/* Search & Filter Header */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Bot className="w-4 h-4 text-blue-600" />
              <span>AI Tutor Workspace</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-full">
              {filteredStudents.length} Students
            </span>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student or ID..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Risk Filter Buttons */}
          <div className="flex items-center gap-1">
            {['all', 'red', 'amber', 'green'].map(tier => (
              <button
                key={tier}
                onClick={() => setRiskFilter(tier)}
                className={`flex-1 py-1 text-[11px] font-semibold rounded-lg capitalize transition-all ${
                  riskFilter === tier
                    ? tier === 'red' ? 'bg-rose-500 text-white shadow-xs' :
                      tier === 'amber' ? 'bg-amber-500 text-white shadow-xs' :
                      tier === 'green' ? 'bg-emerald-500 text-white shadow-xs' :
                      'bg-slate-800 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {tier === 'all' ? 'All' : tier}
              </button>
            ))}
          </div>
        </div>

        {/* General Assistant Option */}
        <div className="p-2 border-b border-slate-100 bg-white">
          <button
            onClick={() => handleSelectStudent(null)}
            className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all ${
              selectedStudent === null
                ? 'bg-blue-50 border border-blue-200 text-blue-900 font-medium shadow-xs'
                : 'hover:bg-slate-50 text-slate-700'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">General AI Academic Tutor</p>
              <p className="text-[11px] text-slate-500 truncate">Ask general strategy & policy questions</p>
            </div>
            {selectedStudent === null && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />}
          </button>
        </div>

        {/* Student Roster List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 divide-y divide-slate-50">
          {filteredStudents.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">No students match search filter</div>
          ) : (
            filteredStudents.map(st => {
              const isSelected = selectedStudent?.id === st.id;
              const tier = st.latest_risk?.risk_tier || 'green';
              const dotColor = tier === 'red' ? 'bg-rose-500' : tier === 'amber' ? 'bg-amber-500' : 'bg-emerald-500';

              return (
                <button
                  key={st.id}
                  onClick={() => handleSelectStudent(st)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80 border border-blue-200 text-blue-950 font-medium shadow-xs'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="relative shrink-0">
                    <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center border border-slate-200">
                      {st.name?.charAt(0)}
                    </div>
                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${dotColor}`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-900 truncate">{st.name}</p>
                      <span className="text-[10px] font-bold text-slate-500">{st.latest_risk?.dp_score || 0}%</span>
                    </div>
                    <p className="text-[10px] text-slate-400 truncate">{st.roll_number || st.department}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Student Briefing Card Footer */}
        {selectedStudent && (
          <div className="p-3.5 border-t border-slate-200 bg-slate-50/80 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Student Risk Summary</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${tierColorClass}`}>
                {(selectedStudent.latest_risk?.risk_tier || 'green').toUpperCase()}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <span className="text-slate-400 block text-[10px]">Attendance</span>
                <span className="font-bold text-slate-800">{selectedStudent.attendance?.current_pct || 0}%</span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <span className="text-slate-400 block text-[10px]">GPA / Backlogs</span>
                <span className="font-bold text-slate-800">{selectedStudent.academic?.semester_gpa || 0} ({selectedStudent.academic?.backlog_count || 0})</span>
              </div>
            </div>

            <button
              onClick={() => navigate(`/students/${selectedStudent.id}`)}
              className="w-full py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg border border-blue-200/60 transition-colors flex items-center justify-center gap-1"
            >
              <span>View Full Profile</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* RIGHT MAIN PANEL: Chat Box */}
      <div className="flex-1 flex flex-col bg-white border border-slate-200/90 rounded-2xl shadow-soft overflow-hidden">
        
        {/* Chat Header Bar */}
        <div className="px-5 py-3.5 border-b border-slate-200/80 bg-white flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="lg:hidden p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            {selectedStudent ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                  {selectedStudent.name?.charAt(0)}
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-snug flex items-center gap-2">
                    <span>{selectedStudent.name}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${tierColorClass}`}>
                      {(selectedStudent.latest_risk?.risk_tier || 'green').toUpperCase()} RISK
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 flex items-center gap-2">
                    <span>{selectedStudent.roll_number}</span>
                    <span>•</span>
                    <span>{selectedStudent.department}</span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                    EduPredict AI Academic Tutor
                  </h2>
                  <p className="text-xs text-slate-500">
                    Always available for student intervention & pedagogical guidance
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2">
            {selectedStudent && (
              <button
                onClick={() => navigate(`/students/${selectedStudent.id}`)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span>Profile</span>
              </button>
            )}
            <button
              onClick={fetchInitialData}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              title="Refresh conversation"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Escalation Alert Banner */}
        {escalated && (
          <div className="px-5 pt-2">
            <EscalationBanner escalationReason="This thread has been flagged for counselor intervention. Human counselor Dr. Rajesh Sharma has been assigned." />
          </div>
        )}

        {/* Messages Stream Container */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-2 bg-slate-50/40">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
              <p className="text-xs font-medium">Loading AI Tutor thread...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-3 p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700">Start a new conversation with Eva</p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  Ask questions about risk scores, attendance recovery, or personalized remedial plans.
                </p>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg.message}
                sender={msg.sender}
                createdAt={msg.created_at}
                studentName={selectedStudent ? selectedStudent.name : 'Mentor'}
                isEscalation={msg.is_escalation}
              />
            ))
          )}

          {/* Typing Indicator */}
          {sending && (
            <div className="flex items-center gap-3 my-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
                <Sparkles className="w-4 h-4 text-white animate-spin" />
              </div>
              <div className="bg-white border border-slate-200/90 rounded-2xl rounded-tl-xs px-4 py-3 shadow-xs flex items-center gap-2 text-xs text-slate-500 font-medium">
                <span>Eva AI Tutor is typing response...</span>
                <div className="flex items-center gap-1">
                  <motion.div animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 0.8, repeat: Infinity }} className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <motion.div animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <motion.div animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggested Prompt Chips */}
        {!escalated && (
          <div className="px-4 sm:px-6 pt-2 pb-1 border-t border-slate-100 bg-white">
            <QuickReply
              options={QUICK_PROMPTS}
              onSelect={handleQuickPromptSelect}
              disabled={sending}
              title="Suggested Topics:"
            />
          </div>
        )}

        {/* Message Input Box */}
        <form onSubmit={handleSend} className="p-3 sm:p-4 border-t border-slate-200 bg-white">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
            <button
              type="button"
              className="text-slate-400 hover:text-slate-600 transition-colors p-1"
              title="Attach document"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                escalated
                  ? "Thread locked — escalated to human counselor"
                  : selectedStudent
                  ? `Ask Eva about ${selectedStudent.name.split(' ')[0]}...`
                  : "Ask Eva AI Tutor anything about student risk or study plans..."
              }
              disabled={escalated || sending}
              className="flex-1 bg-transparent text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none disabled:cursor-not-allowed"
            />

            <button
              type="button"
              className="text-slate-400 hover:text-slate-600 transition-colors p-1 hidden sm:block"
              title="Insert emoji"
            >
              <Smile className="w-4 h-4" />
            </button>

            <button
              type="submit"
              disabled={!input.trim() || sending || escalated}
              className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all shadow-xs disabled:opacity-40 disabled:hover:bg-blue-600 disabled:cursor-not-allowed shrink-0"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          {escalated && (
            <p className="mt-1 text-center text-[11px] text-rose-600 font-medium flex items-center justify-center gap-1">
              <AlertCircle className="w-3 h-3" /> Thread is locked due to active human counselor escalation.
            </p>
          )}
        </form>

      </div>
    </div>
  );
};

export default ChatInterface;
