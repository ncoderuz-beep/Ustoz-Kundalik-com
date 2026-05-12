import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Plus, 
  Trophy, 
  AlertCircle,
  ChevronRight,
  UserPlus,
  History,
  TrendingUp,
  LayoutDashboard,
  Search,
  Filter,
  LogOut,
  Info,
  BarChart3,
  Download,
  Share2,
  MoreVertical,
  Zap,
  Pencil,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import confetti from 'canvas-confetti';
import { Student, Group, Attendance, HistoryItem, AttendanceStatus } from './types';

// Initial Empty Data
const INITIAL_GROUPS: Group[] = [];
const INITIAL_STUDENTS: Student[] = [];

export default function App() {
  const [view, setView] = useState<'landing' | 'login' | 'register' | 'dashboard'>('landing');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'attendance' | 'stats' | 'groups' | 'history'>('dashboard');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('ustoz_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });
  const [groups, setGroups] = useState<Group[]>(() => {
    const saved = localStorage.getItem('ustoz_groups');
    return saved ? JSON.parse(saved) : INITIAL_GROUPS;
  });
  const [attendance, setAttendance] = useState<Attendance[]>(() => {
    const saved = localStorage.getItem('ustoz_attendance');
    return saved ? JSON.parse(saved) : [];
  });
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('ustoz_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('ustoz_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('ustoz_groups', JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem('ustoz_attendance', JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem('ustoz_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    if (groups.length > 0 && !selectedGroupId) {
      setSelectedGroupId(groups[0].id);
    }
  }, [groups, selectedGroupId]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isRewardModalOpen, setIsRewardModalOpen] = useState(false);
  const [selectedStudentForAction, setSelectedStudentForAction] = useState<Student | null>(null);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentParent, setNewStudentParent] = useState('');
  const [newStudentRemarks, setNewStudentRemarks] = useState('');
  const [selectedStudentDetails, setSelectedStudentDetails] = useState<Student | null>(null);
  const [isStudentDetailsOpen, setIsStudentDetailsOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [isAddGroupOpen, setIsAddGroupOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [isEditGroupOpen, setIsEditGroupOpen] = useState(false);

  const handleCreateGroup = () => {
    if (!newGroupName.trim()) return;
    const newGroup: Group = {
      id: Math.random().toString(36).substr(2, 9),
      name: newGroupName,
      description: newGroupDesc || 'Dars guruhi',
      createdAt: new Date().toISOString()
    };
    setGroups(prev => [...prev, newGroup]);
    setSelectedGroupId(newGroup.id);
    setNewGroupName('');
    setNewGroupDesc('');
    setIsAddGroupOpen(false);
  };

  const handleEditGroup = () => {
    if (!editingGroup || !newGroupName.trim()) return;
    
    setGroups(prev => prev.map(g => 
      g.id === editingGroup.id 
        ? { ...g, name: newGroupName, description: newGroupDesc || 'Dars guruhi' } 
        : g
    ));
    
    setIsEditGroupOpen(false);
    setEditingGroup(null);
    setNewGroupName('');
    setNewGroupDesc('');
  };

  const handleDeleteGroup = (id: string) => {
    if (confirm("Haqiqatan ham bu guruhni va undagi barcha talabalarni o'chirib tashlamoqchimisiz?")) {
      setGroups(prev => prev.filter(g => g.id !== id));
      setStudents(prev => prev.filter(s => s.groupId !== id));
      if (selectedGroupId === id) {
        setSelectedGroupId('');
      }
    }
  };

  const handleAddStudent = () => {
    if (!newStudentName.trim()) return;
    if (!selectedGroupId) return;
    const newStudent: Student = {
      id: Math.random().toString(36).substr(2, 9),
      name: newStudentName,
      points: 0,
      groupId: selectedGroupId,
      createdAt: new Date().toISOString(),
      parentContact: newStudentParent,
      remarks: newStudentRemarks
    };
    setStudents(prev => [...prev, newStudent]);
    setNewStudentName('');
    setNewStudentParent('');
    setNewStudentRemarks('');
    setIsAddStudentOpen(false);
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
    setSelectedStudentDetails(updatedStudent);
  };

  const handleMarkAttendance = (studentId: string, status: AttendanceStatus) => {
    const today = new Date().toISOString().split('T')[0];
    const newEntry: Attendance = {
      id: Math.random().toString(36).substr(2, 9),
      studentId,
      date: today,
      status
    };
    
    setAttendance(prev => {
      const filtered = prev.filter(a => !(a.studentId === studentId && a.date === today));
      return [...filtered, newEntry];
    });
  };

  const handleUpdatePoints = (studentId: string, amount: number, reason: string, type: 'reward' | 'penalty') => {
    setStudents(prev => prev.map(s => 
      s.id === studentId ? { ...s, points: Math.max(0, s.points + (type === 'reward' ? amount : -amount)) } : s
    ));

    if (type === 'reward' && amount >= 10) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2563eb', '#10b981', '#f59e0b']
      });
    }

    const newHistoryItem: HistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      studentId,
      type,
      amount,
      reason,
      date: new Date().toISOString()
    };
    setHistory(prev => [newHistoryItem, ...prev]);
    setIsRewardModalOpen(false);
  };

  const activeGroup = groups.find(g => g.id === selectedGroupId);
  
  const activeGroupAttendance = useMemo(() => {
    const groupStudents = students.filter(s => s.groupId === selectedGroupId);
    if (groupStudents.length === 0) return 0;
    
    const today = new Date().toISOString().split('T')[0];
    const groupAttendance = attendance.filter(a => 
      a.date === today && groupStudents.some(s => s.id === a.studentId)
    );
    
    const presentCount = groupAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
    return Math.round((presentCount / groupStudents.length) * 100);
  }, [students, attendance, selectedGroupId]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => 
      s.groupId === selectedGroupId && 
      s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, selectedGroupId, searchQuery]);

  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-[#FDFCFB] text-[#1a1a1a] selection:bg-blue-100">
        <header className="p-8 max-w-[1400px] mx-auto flex justify-between items-center bg-white/40 backdrop-blur-xl sticky top-0 z-50 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-[18px] flex items-center justify-center text-white shadow-2xl shadow-blue-200 transform rotate-6 hover:rotate-0 transition-transform">
              <Trophy className="w-6 h-6" />
            </div>
            <span className="text-2xl font-black font-display tracking-tight uppercase">Ustoz</span>
          </div>
          <div className="flex items-center gap-8">
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">Xususiyatlar</a>
              <a href="#" className="text-sm font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">Tariflar</a>
            </nav>
            <button 
              onClick={() => setView('login')}
              className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-black transition-all shadow-xl shadow-slate-200"
            >
              Kirish
            </button>
          </div>
        </header>

        <section className="relative pt-40 pb-56 px-8 max-w-[1400px] mx-auto overflow-hidden">
          <div className="absolute top-20 right-0 w-[50vw] h-[50vw] bg-blue-400/10 rounded-full blur-[120px] -z-10" />
          <div className="absolute -bottom-40 -left-20 w-[40vw] h-[40vw] bg-emerald-400/5 rounded-full blur-[100px] -z-10" />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-20 items-center">
            <div className="lg:col-span-7">
               <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
               >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-[0.2em] mb-8">
                  <Zap className="w-3 h-3 fill-current" /> Yangi imkoniyatlar
                </div>
                <h1 className="text-7xl md:text-[120px] font-black font-display leading-[0.85] tracking-[-0.04em] mb-10 uppercase italic">
                  O'qituvchi <br /> uchun <br /> <span className="text-blue-600">mukammal</span> <br /> yordamchi.
                </h1>
                <p className="text-xl md:text-2xl text-slate-500 max-w-xl mb-12 leading-tight font-medium">
                  Davomat, ballar, reyting va tahlillar — hammasi bitta zamonaviy platformada.
                </p>
                <div className="flex flex-col sm:flex-row gap-6">
                  <button 
                    onClick={() => setView('register')}
                    className="px-12 py-6 bg-blue-600 text-white rounded-[24px] font-black text-xl hover:bg-blue-700 transition-all shadow-[0_20px_50px_-10px_rgba(37,99,235,0.4)] hover:scale-105 active:scale-95 uppercase italic tracking-wider"
                  >
                    Hoziroq boshlash
                  </button>
                  <div className="flex items-center gap-4">
                     <div className="flex -space-x-4">
                        {[1,2,3,4].map(i => (
                          <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-slate-200" />
                        ))}
                     </div>
                     <span className="text-sm font-bold text-slate-400">+2,400 usto'zlar tanlovi</span>
                  </div>
                </div>
               </motion.div>
            </div>
            
            <div className="lg:col-span-5 hidden lg:block">
               <motion.div
                 initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
                 animate={{ opacity: 1, scale: 1, rotate: 0 }}
                 transition={{ delay: 0.2, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                 className="relative"
               >
                  <div className="bg-white p-4 rounded-[48px] shadow-2xl border border-slate-100 rotate-3 translate-x-10 translate-y-10 scale-110">
                      <div className="bg-slate-50 p-8 rounded-[40px] space-y-6">
                        <div className="flex items-center justify-between">
                           <div className="w-12 h-12 rounded-2xl bg-blue-600" />
                           <div className="w-24 h-4 bg-slate-200 rounded-full" />
                        </div>
                        <div className="h-64 w-full bg-slate-200/50 rounded-[32px] flex items-end p-4 gap-2">
                           <div className="bg-blue-400 w-full h-[40%] rounded-xl" />
                           <div className="bg-blue-600 w-full h-[80%] rounded-xl" />
                           <div className="bg-blue-300 w-full h-[60%] rounded-xl" />
                        </div>
                      </div>
                  </div>
               </motion.div>
            </div>
          </div>
        </section>

        <section id="features" className="py-32 border-t border-slate-100 bg-white">
          <div className="max-w-[1400px] mx-auto px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
              <FeatureCard 
                num="01" 
                title="Intuitiv interfeys" 
                desc="Hech qanday darsliklarsiz, birinchi foydalanishdanoq hamma narsa tushunarli."
              />
              <FeatureCard 
                num="02" 
                title="Chuqur tahlillar" 
                desc="Har bir talaba va guruh bo'yicha batafsil statistika va o'sish grafiklari."
              />
              <FeatureCard 
                num="03" 
                title="Yashash tizimi" 
                desc="Ma'lumotlar avtomatik saqlanadi va istalgan qurilmada foydalanish mumkin."
              />
            </div>
          </div>
        </section>

        <footer className="py-20 border-t border-slate-100 text-center bg-slate-50">
           <div className="flex items-center justify-center gap-2 mb-8 opacity-50">
             <Trophy className="w-6 h-6" />
             <span className="text-xl font-black uppercase tracking-tight">Ustoz</span>
           </div>
           <p className="text-slate-400 text-sm font-bold uppercase tracking-widest leading-loose">
             © {new Date().getFullYear()} Ustoz Platformasi. <br /> Developed with Passion for Educators.
           </p>
        </footer>
      </div>
    );
  }

  if (view === 'register') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-white">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-white p-8 md:p-12 rounded-[32px] shadow-2xl border border-slate-100"
        >
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-blue-100">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-bold font-display tracking-tight">Ro'yxatdan o'tish</h2>
            <p className="text-slate-400 text-sm mt-3 font-medium">Yangi hisob yaratish uchun ma'lumotlarni kiriting</p>
          </div>

          <form className="space-y-6" onSubmit={(e) => { 
            e.preventDefault(); 
            setStudents([]); 
            setGroups([]); 
            setAttendance([]); 
            setHistory([]); 
            localStorage.clear();
            setView('dashboard'); 
          }}>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Ism-sharif</label>
              <input 
                type="text" 
                required
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:bg-white focus:border-blue-500 transition-all font-medium"
                placeholder="Azizbek Ergashev"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email manzilingiz</label>
              <input 
                type="email" 
                required
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:bg-white focus:border-blue-500 transition-all font-medium"
                placeholder="email@example.com"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Parol</label>
              <input 
                type="password" 
                required
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:bg-white focus:border-blue-500 transition-all font-medium"
                placeholder="••••••••"
              />
            </div>
            
            <button 
              type="submit"
              className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 active:scale-95 transform hover:scale-[1.01]"
            >
              Ro'yxatdan o'tish
            </button>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
              <div className="relative flex justify-center text-[10px] uppercase font-bold text-slate-300">
                <span className="bg-white px-2">Yoki</span>
              </div>
            </div>

            <button 
              type="button"
              onClick={() => setView('dashboard')}
              className="w-full py-4 px-6 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 transition-all flex items-center justify-center gap-3 shadow-sm active:scale-95"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google orqali kirish
            </button>
          </form>

          <p className="text-center mt-8 text-xs text-slate-400 font-medium">
             Hisobingiz bormi? <button onClick={() => setView('login')} className="text-blue-600 font-bold hover:underline">Kirish</button>
          </p>
          
          <button 
            onClick={() => setView('landing')}
            className="mt-6 w-full text-slate-400 text-xs font-bold uppercase tracking-widest hover:text-slate-600 transition-colors"
          >
            ← Orqaga qaytish
          </button>
        </motion.div>
      </div>
    );
  }

  if (view === 'login') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-white">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-white p-8 md:p-12 rounded-[32px] shadow-2xl border border-slate-100"
        >
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-blue-100">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-bold font-display tracking-tight">Tizimga kirish</h2>
            <p className="text-slate-400 text-sm mt-3 font-medium">Ishni davom ettirish uchun login qiling</p>
          </div>

          <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setView('dashboard'); }}>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email manzilingiz</label>
              <input 
                type="email" 
                defaultValue="admin@ustoz.uz"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:bg-white focus:border-blue-500 transition-all font-medium"
                placeholder="email@example.com"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Parol</label>
              <input 
                type="password" 
                defaultValue="password123"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:bg-white focus:border-blue-500 transition-all font-medium"
                placeholder="••••••••"
              />
            </div>
            
            <button 
              type="submit"
              className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 active:scale-95 transform hover:scale-[1.01]"
            >
              Kirish
            </button>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
              <div className="relative flex justify-center text-[10px] uppercase font-bold text-slate-300">
                <span className="bg-white px-2">Yoki</span>
              </div>
            </div>

            <button 
              type="button"
              onClick={() => setView('dashboard')}
              className="w-full py-4 px-6 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 transition-all flex items-center justify-center gap-3 shadow-sm active:scale-95"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google orqali kirish
            </button>
          </form>

          <p className="text-center mt-8 text-xs text-slate-400 font-medium">
             Hisobingiz yo'qmi? <button onClick={() => setView('register')} className="text-blue-600 font-bold hover:underline">Ro'yxatdan o'ting</button>
          </p>
          
          <button 
            onClick={() => setView('landing')}
            className="mt-6 w-full text-slate-400 text-xs font-bold uppercase tracking-widest hover:text-slate-600 transition-colors"
          >
            ← Orqaga qaytish
          </button>
        </motion.div>
      </div>
    );
  }

  // Dashboard logic continues below (as previously implemented)
  return (
    <div className="min-h-screen bg-slate-50 font-sans flex text-slate-900 pb-20 md:pb-0">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col h-screen sticky top-0">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h1 className="text-2xl font-bold font-display text-blue-600 flex items-center gap-2 cursor-pointer" onClick={() => setView('landing')}>
            <Trophy className="w-8 h-8" />
            Ustoz
          </h1>
        </div>
        
        <nav className="flex-1 p-4 flex flex-col gap-1">
          <NavItem 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
            icon={<LayoutDashboard className="w-5 h-5" />}
            label="Asosiy panel"
          />
          <NavItem 
            active={activeTab === 'attendance'} 
            onClick={() => setActiveTab('attendance')}
            icon={<Calendar className="w-5 h-5" />}
            label="Davomat"
          />
          <NavItem 
            active={activeTab === 'stats'} 
            onClick={() => setActiveTab('stats')}
            icon={<BarChart3 className="w-5 h-5" />}
            label="Tahlil"
          />
          <NavItem 
            active={activeTab === 'groups'} 
            onClick={() => setActiveTab('groups')}
            icon={<Users className="w-5 h-5" />}
            label="Guruhlar"
          />
          <NavItem 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')}
            icon={<History className="w-5 h-5" />}
            label="Tarix"
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-2">Statistika</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold">{activeGroupAttendance}%</p>
                <p className="text-[10px] text-slate-400">Guruh davomati</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 sticky top-0 z-10">
          <div className="max-w-6xl mx-auto flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <div className="md:hidden">
                <h1 className="text-xl font-bold font-display text-blue-600 flex items-center gap-2">
                  <Trophy className="w-6 h-6" />
                  Ustoz
                </h1>
              </div>
              <div className="hidden md:block">
                <h2 className="text-xl font-bold font-display">{activeTab === 'dashboard' ? 'Asosiy panel' : activeTab === 'attendance' ? 'Bugungi davomat' : 'Boshqaruv'}</h2>
                <p className="text-slate-400 text-xs mt-1">{new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              <div className="flex gap-2">
                <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
                  <Search className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setIsAddStudentOpen(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-blue-700 transition-all shadow-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  <span className="hidden sm:inline">Yangi talaba</span>
                </button>
              </div>
            </div>
            
            {/* Group Selector Horizontal */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {groups.map(group => (
                <button
                  key={group.id}
                  onClick={() => setSelectedGroupId(group.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedGroupId === group.id 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-400'
                  }`}
                >
                  {group.name}
                </button>
              ))}
              <button 
                onClick={() => setIsAddGroupOpen(true)}
                className="px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap bg-slate-100 text-slate-400 border border-dashed border-slate-300 hover:bg-white hover:text-blue-600 hover:border-blue-300 transition-all flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Guruh
              </button>
            </div>
          </div>
        </header>

        <section className="p-6 max-w-6xl mx-auto w-full flex-1">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
              >
                {groups.length === 0 ? (
                  <div className="lg:col-span-3 py-20 bg-white rounded-[32px] border-2 border-dashed border-slate-200 text-center">
                    <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                      <Users className="w-10 h-10" />
                    </div>
                    <h3 className="text-2xl font-bold font-display mb-2">Hali guruhlar yo'q</h3>
                    <p className="text-slate-400 mb-8 max-w-sm mx-auto">Talabalarni qo'shishdan oldin kamida bitta o'quv guruhini ochishingiz kerak.</p>
                    <button 
                      onClick={() => setIsAddGroupOpen(true)}
                      className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center gap-2 mx-auto"
                    >
                      <Plus className="w-5 h-5" /> Guruh qo'shish
                    </button>
                  </div>
                ) : filteredStudents.length === 0 && searchQuery === '' ? (
                  <div className="lg:col-span-3 py-20 bg-white rounded-[32px] border-2 border-dashed border-slate-200 text-center">
                    <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                      <UserPlus className="w-10 h-10" />
                    </div>
                    <h3 className="text-2xl font-bold font-display mb-2">Guruh bo'sh</h3>
                    <p className="text-slate-400 mb-8 max-w-sm mx-auto">Ushbu guruhda hali talabalar mavjud emas.</p>
                    <button 
                      onClick={() => setIsAddStudentOpen(true)}
                      className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center gap-2 mx-auto"
                    >
                      <Plus className="w-5 h-5" /> Talaba qo'shish
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Students List */}
                    <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold font-display text-lg px-2">Talabalar reytingi</h3>
                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
                      <Search className="w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Qidirish..." 
                        className="bg-transparent text-sm focus:outline-none"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredStudents.sort((a, b) => b.points - a.points).map((student, idx) => (
                      <StudentCard 
                        key={student.id} 
                        student={student} 
                        rank={idx + 1}
                        onAction={() => {
                          setSelectedStudentForAction(student);
                          setIsRewardModalOpen(true);
                        }}
                        onDetails={() => {
                          setSelectedStudentDetails(student);
                          setIsStudentDetailsOpen(true);
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Right Sidebar Stats */}
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold font-display mb-4 flex items-center gap-2">
                       <TrendingUp className="w-4 h-4 text-blue-600" />
                       Eng faol talabalar
                    </h3>
                    <div className="space-y-4">
                      {students.sort((a, b) => b.points - a.points).slice(0, 3).map((s, i) => (
                        <div key={s.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold ${
                              i === 0 ? 'bg-amber-100 text-amber-600' : 
                              i === 1 ? 'bg-slate-100 text-slate-600' : 'bg-orange-100 text-orange-600'
                            }`}>
                              {i + 1}
                            </span>
                            <span className="text-sm font-medium">{s.name}</span>
                          </div>
                          <span className="text-sm font-bold text-slate-900">{s.points} p</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-blue-600 p-6 rounded-2xl text-white shadow-lg overflow-hidden relative group">
                    <Trophy className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 group-hover:scale-110 transition-transform" />
                    <h3 className="text-sm font-semibold opacity-80 uppercase tracking-widest mb-1">Guruh natijasi</h3>
                    <p className="text-3xl font-bold mb-4">{activeGroupAttendance}%</p>
                    <p className="text-xs opacity-70">Bugungi davomat ko'rsatkichi</p>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}

            {activeTab === 'attendance' && (
              <motion.div 
                key="attendance"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Talaba Ismi</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Holat</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Amal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map(student => {
                        const todayEntry = attendance.find(a => 
                          a.studentId === student.id && a.date === new Date().toISOString().split('T')[0]
                        );
                        return (
                          <tr key={student.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <span className="font-medium text-sm">{student.name}</span>
                            </td>
                            <td className="px-6 py-4">
                              <StatusBadge status={todayEntry?.status} />
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex justify-end gap-2">
                                <AttendanceButton 
                                  active={todayEntry?.status === 'present'} 
                                  onClick={() => handleMarkAttendance(student.id, 'present')} 
                                  icon={<CheckCircle2 className="w-4 h-4" />} 
                                  color="success"
                                />
                                <AttendanceButton 
                                  active={todayEntry?.status === 'absent'} 
                                  onClick={() => handleMarkAttendance(student.id, 'absent')} 
                                  icon={<XCircle className="w-4 h-4" />} 
                                  color="danger"
                                />
                                <AttendanceButton 
                                  active={todayEntry?.status === 'late'} 
                                  onClick={() => handleMarkAttendance(student.id, 'late')} 
                                  icon={<Clock className="w-4 h-4" />} 
                                  color="warning"
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'groups' && (
              <motion.div 
                key="groups"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {groups.map(group => {
                  const groupStudents = students.filter(s => s.groupId === group.id);
                  const avgPoints = groupStudents.length > 0 
                    ? Math.round(groupStudents.reduce((acc, s) => acc + s.points, 0) / groupStudents.length)
                    : 0;
                  
                  return (
                    <div 
                      key={group.id} 
                      className={`p-6 bg-white rounded-3xl border-2 transition-all cursor-pointer relative group ${
                        selectedGroupId === group.id ? 'border-blue-600 ring-4 ring-blue-50' : 'border-slate-100 hover:border-blue-200 shadow-sm'
                      }`}
                      onClick={() => {
                        setSelectedGroupId(group.id);
                        setActiveTab('dashboard');
                      }}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                          <Users className="w-6 h-6" />
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{groupStudents.length} talaba</span>
                          <div className="flex gap-2">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingGroup(group);
                                setNewGroupName(group.name);
                                setNewGroupDesc(group.description);
                                setIsEditGroupOpen(true);
                              }}
                              className="p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-amber-100 hover:text-amber-600 transition-all shadow-sm"
                              title="Tahrirlash"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteGroup(group.id);
                              }}
                              className="p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-red-100 hover:text-red-600 transition-all shadow-sm"
                              title="O'chirish"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedGroupId(group.id);
                                setIsAddStudentOpen(true);
                              }}
                              className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                              title="Talaba qo'shish"
                            >
                              <UserPlus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <h3 className="text-xl font-bold font-display mb-1">{group.name}</h3>
                      <p className="text-sm text-slate-500 mb-6 line-clamp-2">{group.description}</p>
                      
                      <div className="bg-slate-50 rounded-2xl p-4 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">O'rtacha ball</p>
                          <p className="text-lg font-bold text-slate-900">{avgPoints} p</p>
                        </div>
                        <div className="w-10 h-10 border-2 border-white bg-blue-600 rounded-full flex items-center justify-center text-white scale-90 group-hover:scale-100 transition-transform">
                          <ChevronRight className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  );
                })}
                <button 
                  onClick={() => setIsAddGroupOpen(true)}
                  className="p-6 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center gap-3 text-slate-400 hover:text-blue-500 hover:border-blue-300 transition-all group min-h-[220px]"
                >
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                    <Plus className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-sm">Yangi guruh ochish</span>
                </button>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div 
                key="history"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4 max-w-2xl mx-auto"
              >
                {history.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
                    <History className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-slate-400 font-medium">Hali hech qanday harakatlar tarixi yo'q</p>
                  </div>
                ) : (
                  history.filter(h => students.find(s => s.id === h.studentId)?.groupId === selectedGroupId || !selectedGroupId).map(item => {
                    const student = students.find(s => s.id === item.studentId);
                    return (
                      <HistoryRow key={item.id} item={item} studentName={student?.name || 'Noma\'lum'} />
                    );
                  })
                )}
              </motion.div>
            )}

            {activeTab === 'stats' && (
              <motion.div 
                key="stats"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                   <StatCard title="Jami guruhlar" value={groups.length} icon={<Users />} color="blue" />
                   <StatCard title="Jami talabalar" value={students.length} icon={<UserPlus />} color="emerald" />
                   <StatCard title="O'rtacha ball" value={students.length ? Math.round(students.reduce((acc, s) => acc + s.points, 0) / students.length) : 0} icon={<Trophy />} color="amber" />
                   <StatCard title="Faollik" value={`${activeGroupAttendance}%`} icon={<Zap />} color="indigo" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-10">
                  <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold font-display mb-6">Top 10 Talaba</h3>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={filteredStudents.sort((a, b) => b.points - a.points).slice(0, 10)}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" hide />
                          <YAxis hide />
                          <Tooltip 
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            cursor={{ fill: '#f8fafc' }}
                          />
                          <Bar dataKey="points" radius={[10, 10, 0, 0]}>
                            {filteredStudents.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={index === 0 ? '#2563eb' : index === 1 ? '#3b82f6' : '#60a5fa'} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold font-display mb-6">Davomat statistikasi</h3>
                    <div className="h-72">
                       <ResponsiveContainer width="100%" height="100%">
                         <PieChart>
                           <Pie
                             data={[
                               { name: 'Keldilar', value: attendance.filter(a => a.status === 'present').length, color: '#10b981' },
                               { name: 'Kelmadilar', value: attendance.filter(a => a.status === 'absent').length, color: '#ef4444' },
                               { name: 'Kechikdilar', value: attendance.filter(a => a.status === 'late').length, color: '#f59e0b' },
                             ]}
                             cx="50%"
                             cy="50%"
                             innerRadius={60}
                             outerRadius={85}
                             paddingAngle={5}
                             dataKey="value"
                           >
                             {[
                               { name: 'Keldilar', color: '#10b981' },
                               { name: 'Kelmadilar', color: '#ef4444' },
                               { name: 'Kechikdilar', color: '#f59e0b' },
                             ].map((entry, index) => (
                               <Cell key={`cell-${index}`} fill={entry.color} />
                             ))}
                           </Pie>
                           <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                         </PieChart>
                       </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center gap-6 mt-2">
                       <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500" /> <span className="text-[10px] font-bold text-slate-400 uppercase">Keldilar</span></div>
                       <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500" /> <span className="text-[10px] font-bold text-slate-400 uppercase">Kelmadilar</span></div>
                       <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-500" /> <span className="text-[10px] font-bold text-slate-400 uppercase">Kechikkanlar</span></div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      <MobileBottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Add Group Modal */}
      <AnimatePresence>
        {isAddGroupOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsAddGroupOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold font-display mb-4">Yangi guruh ochish</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Guruh nomi</label>
                  <input 
                    type="text" 
                    autoFocus
                    placeholder="Masalan: 10-A Sinf" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Tavsif</label>
                  <textarea 
                    placeholder="Guruh haqida qisqacha" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium h-24 resize-none"
                    value={newGroupDesc}
                    onChange={(e) => setNewGroupDesc(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button 
                    onClick={() => setIsAddGroupOpen(false)}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-50 transition-all font-display uppercase tracking-widest"
                  >
                    Bekor
                  </button>
                  <button 
                    onClick={handleCreateGroup}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-md font-display uppercase tracking-widest"
                  >
                    Yaratish
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Group Modal */}
      <AnimatePresence>
        {isEditGroupOpen && editingGroup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => {
                setIsEditGroupOpen(false);
                setEditingGroup(null);
                setNewGroupName('');
                setNewGroupDesc('');
              }}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-[32px] shadow-2xl p-8"
            >
              <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 mb-6">
                <Pencil className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-bold font-display mb-1 uppercase italic tracking-tight">Guruhni tahrirlash</h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.2em] mb-8">Ma'lumotlarni o'zgartiring</p>
              
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Guruh nomi</label>
                  <input 
                    type="text" 
                    autoFocus
                    placeholder="Guruh nomi" 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Tavsif</label>
                  <textarea 
                    placeholder="Guruh haqida qisqacha" 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium h-24 resize-none"
                    value={newGroupDesc}
                    onChange={(e) => setNewGroupDesc(e.target.value)}
                  />
                </div>
                <div className="flex gap-4 pt-2">
                  <button 
                    onClick={() => {
                      setIsEditGroupOpen(false);
                      setEditingGroup(null);
                      setNewGroupName('');
                      setNewGroupDesc('');
                    }}
                    className="flex-1 px-4 py-4 rounded-2xl text-sm font-bold text-slate-500 hover:bg-slate-50 transition-all font-display uppercase tracking-widest"
                  >
                    Bekor
                  </button>
                  <button 
                    onClick={handleEditGroup}
                    className="flex-1 px-4 py-4 rounded-2xl text-sm font-black bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 font-display uppercase tracking-widest italic"
                  >
                    Saqlash
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Student Modal */}
      <AnimatePresence>
        {isAddStudentOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsAddStudentOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-4">
                <UserPlus className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold font-display mb-1">Yangi talaba qo'shish</h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-6">Guruh: <span className="text-blue-600">{activeGroup?.name}</span></p>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Ism-sharif</label>
                  <input 
                    type="text" 
                    autoFocus
                    placeholder="Masalan: Azizbek Ergashev" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Ota-onasi kontakti</label>
                  <input 
                    type="text" 
                    placeholder="+998 90 123 45 67" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    value={newStudentParent}
                    onChange={(e) => setNewStudentParent(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Izoh (Akademik ko'rsatkichlar)</label>
                  <textarea 
                    placeholder="Talaba haqida qo'shimcha ma'lumot..." 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all h-20 resize-none"
                    value={newStudentRemarks}
                    onChange={(e) => setNewStudentRemarks(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button 
                    onClick={() => setIsAddStudentOpen(false)}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-50 transition-all font-display uppercase tracking-widest"
                  >
                    Bekor qilish
                  </button>
                  <button 
                    onClick={handleAddStudent}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-md font-display uppercase tracking-widest"
                  >
                    Qo'shish
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reward/Penalty Modal */}
      <AnimatePresence>
        {isRewardModalOpen && selectedStudentForAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsRewardModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl p-6"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold font-display">{selectedStudentForAction.name}</h3>
                  <p className="text-slate-500 text-sm">Xatti-harakat uchun ball berish yoki ayirish</p>
                </div>
                <button onClick={() => setIsRewardModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Trophy className="w-3 h-3 text-emerald-500" />
                    Mukofot berish
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {[5, 10, 20, 50].map(val => (
                      <button 
                        key={val}
                        onClick={() => handleUpdatePoints(selectedStudentForAction.id, val, 'Yaxshi faollik uchun', 'reward')}
                        className="p-3 rounded-xl border border-emerald-100 bg-emerald-50/30 text-emerald-600 font-bold hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        +{val} ball
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <AlertCircle className="w-3 h-3 text-red-500" />
                    Jarima qo'llash
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {[5, 10, 20, 50].map(val => (
                      <button 
                        key={val}
                        onClick={() => handleUpdatePoints(selectedStudentForAction.id, val, 'Intizom buzilgani uchun', 'penalty')}
                        className="p-3 rounded-xl border border-red-100 bg-red-50/30 text-red-600 font-bold hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        -{val} ball
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Student Details Modal */}
      <AnimatePresence>
        {isStudentDetailsOpen && selectedStudentDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsStudentDetailsOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden"
            >
              <div className="bg-blue-600 p-8 text-white">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-16 h-16 bg-white/20 rounded-[20px] backdrop-blur-md flex items-center justify-center text-3xl font-black">
                    {selectedStudentDetails.name.charAt(0)}
                  </div>
                  <button onClick={() => setIsStudentDetailsOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>
                <h3 className="text-3xl font-bold font-display tracking-tight mb-2 italic uppercase">{selectedStudentDetails.name}</h3>
                <div className="flex items-center gap-4 text-blue-100 font-medium">
                  <span className="bg-white/10 px-3 py-1 rounded-full text-xs uppercase tracking-widest font-black">Ball: {selectedStudentDetails.points} p</span>
                  <span className="text-xs uppercase tracking-widest italic">{activeGroup?.name}</span>
                </div>
              </div>

              <div className="p-8 space-y-8">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3 italic">Ota-onasi kontakti</label>
                  <div className="flex gap-4">
                    <input 
                      type="text" 
                      className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold"
                      value={selectedStudentDetails.parentContact || ''}
                      onChange={(e) => handleUpdateStudent({ ...selectedStudentDetails, parentContact: e.target.value })}
                      placeholder="+998 90 123 45 67"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3 italic">Akademik qaydnomalar & Izohlar</label>
                  <textarea 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium h-32 resize-none"
                    value={selectedStudentDetails.remarks || ''}
                    onChange={(e) => handleUpdateStudent({ ...selectedStudentDetails, remarks: e.target.value })}
                    placeholder="Talabaning dars o'zlashtirishi, xulqi va yutuqlari haqida qisqacha..."
                  />
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => {
                        if(confirm("Haqiqatan ham bu talabani o'chirib tashlamoqchimisiz?")) {
                            setStudents(prev => prev.filter(s => s.id !== selectedStudentDetails.id));
                            setAttendance(prev => prev.filter(a => a.studentId !== selectedStudentDetails.id));
                            setHistory(prev => prev.filter(h => h.studentId !== selectedStudentDetails.id));
                            setIsStudentDetailsOpen(false);
                        }
                    }}
                    className="flex-1 py-4 bg-red-50 text-red-600 rounded-2xl font-black text-sm hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest italic"
                  >
                    O'chirish
                  </button>
                  <button 
                    onClick={() => setIsStudentDetailsOpen(false)}
                    className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-black transition-all shadow-xl shadow-slate-200 uppercase tracking-widest italic"
                  >
                    Tayyor
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Subcomponents
function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        active 
        ? 'bg-blue-600 text-white font-bold shadow-lg shadow-blue-100' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
      }`}
    >
      {icon}
      <span className="text-sm">{label}</span>
      {active && <motion.div layoutId="nav-indicator" className="w-1.5 h-1.5 rounded-full bg-white ml-auto" />}
    </button>
  );
}

function MobileBottomNav({ activeTab, setActiveTab }: { 
  activeTab: 'dashboard' | 'attendance' | 'stats' | 'groups' | 'history', 
  setActiveTab: (tab: any) => void 
}) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-slate-200 flex justify-around p-3 z-50 shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.1)]">
      <MobileNavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard />} />
      <MobileNavItem active={activeTab === 'attendance'} onClick={() => setActiveTab('attendance')} icon={<Calendar />} />
      <MobileNavItem active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} icon={<BarChart3 />} />
      <MobileNavItem active={activeTab === 'groups'} onClick={() => setActiveTab('groups')} icon={<Users />} />
      <MobileNavItem active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<History />} />
    </nav>
  );
}

function MobileNavItem({ active, onClick, icon }: { active: boolean, onClick: () => void, icon: React.ReactElement }) {
  return (
    <button onClick={onClick} className={`p-3 rounded-2xl transition-all ${active ? 'bg-blue-600 text-white scale-110 shadow-lg shadow-blue-200' : 'text-slate-400'}`}>
      {React.cloneElement(icon, { className: "w-6 h-6" })}
    </button>
  );
}

function StatCard({ title, value, icon, color }: { title: string, value: string | number, icon: React.ReactElement, color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };
  return (
    <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colors[color]}`}>
        {React.cloneElement(icon, { className: "w-6 h-6" })}
      </div>
      <div>
        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">{title}</p>
        <p className="text-2xl font-bold font-display">{value}</p>
      </div>
    </div>
  );
}

function HistoryRow({ item, studentName }: { item: HistoryItem, studentName: string, key?: React.Key }) {
  return (
    <div className="bg-white p-5 rounded-3xl border border-slate-100 flex items-center justify-between group hover:border-blue-200 hover:shadow-md transition-all">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.type === 'reward' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
          {item.type === 'reward' ? <Trophy className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
        </div>
        <div>
          <p className="font-bold text-sm">{studentName}</p>
          <p className="text-xs text-slate-400 font-medium">{item.reason}</p>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-lg font-bold font-display ${item.type === 'reward' ? 'text-emerald-600' : 'text-red-600'}`}>
          {item.type === 'reward' ? '+' : '-'}{item.amount}
        </p>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{new Date(item.date).toLocaleDateString()}</p>
      </div>
    </div>
  );
}

function FeatureCard({ num, title, desc }: { num: string, title: string, desc: string }) {
  return (
    <div className="group">
      <div className="text-6xl font-black font-display text-slate-100 group-hover:text-blue-50 transition-colors mb-6 tracking-tighter italic">
        {num}
      </div>
      <h3 className="text-2xl font-bold mb-4 tracking-tight uppercase italic">{title}</h3>
      <p className="text-slate-500 leading-relaxed font-medium">{desc}</p>
    </div>
  );
}

function StatusBadge({ status }: { status?: AttendanceStatus }) {
  if (!status) return <span className="text-xs text-slate-300 italic">Belgilanmagan</span>;
  const config = {
    present: { label: 'Kelgan', class: 'bg-emerald-100 text-emerald-600' },
    absent: { label: 'Kelmagan', class: 'bg-red-100 text-red-600' },
    late: { label: 'Kechikkan', class: 'bg-amber-100 text-amber-600' },
  };
  return (
    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${config[status].class}`}>
      {config[status].label}
    </span>
  );
}

function AttendanceButton({ active, onClick, icon, color }: { active: boolean, onClick: () => void, icon: React.ReactNode, color: 'success' | 'danger' | 'warning' }) {
  const colors = {
    success: active ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100',
    danger: active ? 'bg-red-600 text-white' : 'bg-red-50 text-red-600 hover:bg-red-100',
    warning: active ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-600 hover:bg-amber-100',
  };
  return (
    <button onClick={onClick} className={`p-2.5 rounded-xl transition-all active:scale-90 ${colors[color]}`}>
      {icon}
    </button>
  );
}

interface StudentCardProps {
  student: Student;
  rank: number;
  onAction: () => void;
  onDetails: () => void;
  key?: React.Key;
}

function StudentCard({ student, rank, onAction, onDetails }: StudentCardProps) {
  return (
    <div 
      className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group relative overflow-hidden cursor-pointer"
      onClick={onDetails}
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors shrink-0">
          {student.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-sm truncate">{student.name}</h4>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold">#{rank}</span>
            <span className="text-xs font-bold text-blue-600">{student.points} p</span>
          </div>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onAction();
          }}
          className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:bg-blue-600 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-sm"
        >
          <Trophy className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
