/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  RotateCcw, 
  Save, 
  History as HistoryIcon, 
  Moon, 
  Sun,
  TrendingUp,
  ChevronRight,
  X,
  Menu,
  GraduationCap,
  LogOut,
  User as UserIcon,
  Download
} from 'lucide-react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './lib/firebase.ts';
import { Auth } from './components/Auth.tsx';
import { motion, AnimatePresence } from 'motion/react';
import { Course, Semester, Theme } from './types.ts';
import { GRADING_SYSTEM, CLASSIFICATIONS, INITIAL_COURSE } from './constants.ts';

// --- Components ---

interface SidebarProps {
  history: Semester[];
  onDeleteHistory: (id: string) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onExport: (format: 'json' | 'csv') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ history, onDeleteHistory, theme, setTheme, isOpen, onClose, user, onExport }) => {
  const [showExport, setShowExport] = useState(false);
  const handleLogout = () => {
    if (confirm("Are you sure you want to log out?")) {
      signOut(auth);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      <aside className={`fixed left-0 top-0 bottom-0 w-[300px] bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-8 flex flex-col z-50 transition-transform duration-300 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="flex justify-between items-center mb-10">
          <div>
            <div className="text-blue-600 dark:text-blue-400 font-black text-2xl tracking-tight">TTU PORTAL</div>
            <div className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-[0.2em]">Takoradi Technical University</div>
          </div>
          <button onClick={onClose} className="lg:hidden p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {user && (
          <div className="mb-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/50 flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                {user.email?.charAt(0).toUpperCase()}
             </div>
             <div className="flex-1 overflow-hidden">
                <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest leading-none mb-1">Student Portal</div>
                <div className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate">{user.email}</div>
             </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto -mx-2 px-2 scrollbar-hide">
          <div className="text-[11px] font-bold text-gray-400 dark:text-gray-500 mb-4 tracking-widest px-2">HISTORY</div>
          
          {history.length === 0 ? (
            <div className="px-2 text-sm text-gray-400 italic">No saved semesters</div>
          ) : (
            <div className="space-y-3">
              {history.map((item) => (
                <div 
                  key={item.id} 
                  className="group p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl border-l-[4px] border-blue-600 dark:border-blue-500 shadow-sm transition-all hover:bg-gray-100 dark:hover:bg-gray-800 relative"
                >
                  <div className="font-bold text-[13px] text-gray-800 dark:text-white pr-6">{item.name}</div>
                  <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                    GPA: <span className="font-bold text-blue-600">{item.gpa.toFixed(2)}</span> • {item.totalCredits} Credits
                  </div>
                  <button 
                    onClick={() => onDeleteHistory(item.id)}
                    className="absolute top-4 right-3 opacity-0 group-hover:opacity-100 lg:opacity-100 p-1 text-gray-300 hover:text-red-500 transition-all"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 space-y-3 pt-8 border-t border-gray-100 dark:border-gray-700">
          <div className="relative">
            <button
              onClick={() => setShowExport(!showExport)}
              className="flex items-center justify-center gap-2 w-full py-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl font-bold text-[13px] hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all"
            >
              <Download className="w-4 h-4" />
              Export My Data
            </button>
            
            <AnimatePresence>
              {showExport && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl p-2 z-50"
                >
                  <button 
                    onClick={() => { onExport('json'); setShowExport(false); }}
                    className="w-full text-left px-4 py-2 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all"
                  >
                    Download as JSON
                  </button>
                  <button 
                    onClick={() => { onExport('csv'); setShowExport(false); }}
                    className="w-full text-left px-4 py-2 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all"
                  >
                    Download as CSV
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="flex items-center justify-center gap-2 w-full py-3 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl font-bold text-[13px] hover:bg-gray-100 dark:hover:bg-gray-650 transition-all"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            Theme: {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl font-bold text-[13px] hover:bg-red-100 dark:hover:bg-red-500/20 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

interface CourseItemProps {
  course: Course;
  onUpdate: (id: string, field: keyof Course, value: any) => void;
  onRemove: (id: string) => void;
  index: number;
}

const CourseItem: React.FC<CourseItemProps> = ({ course, onUpdate, onRemove, index }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2, delay: index * 0.05 }}
      className="flex flex-col md:grid md:grid-cols-[2fr_1fr_1fr_40px] gap-3 md:gap-4 py-6 md:py-4 px-6 border-b border-gray-100 dark:border-gray-700 items-center hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors"
    >
      <div className="w-full">
        <label className="md:hidden block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Course Title</label>
        <input
          type="text"
          value={course.name}
          onChange={(e) => onUpdate(course.id, 'name', e.target.value)}
          placeholder="Course title..."
          className="w-full bg-slate-50 dark:bg-slate-900 md:bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 md:py-1.5 text-sm focus:border-blue-500 focus:outline-none dark:text-white"
        />
      </div>
      <div className="w-full grid grid-cols-2 md:block gap-3">
        <div className="md:hidden">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Grade (5.0)</label>
          <select
            value={course.grade}
            onChange={(e) => onUpdate(course.id, 'grade', parseFloat(e.target.value))}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:text-white"
          >
            {GRADING_SYSTEM.map((g) => (
              <option key={g.label} value={g.value}>
                {g.label} ({g.value.toFixed(1)})
              </option>
            ))}
          </select>
        </div>
        <div className="hidden md:block">
           <select
            value={course.grade}
            onChange={(e) => onUpdate(course.id, 'grade', parseFloat(e.target.value))}
            className="w-full bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none dark:text-white"
          >
            {GRADING_SYSTEM.map((g) => (
              <option key={g.label} value={g.value} className="text-gray-900">
                {g.label} ({g.value.toFixed(1)})
              </option>
            ))}
          </select>
        </div>
        
        <div className="md:hidden">
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Credits</label>
          <input
            type="number"
            min="1"
            max="10"
            value={course.credits}
            onChange={(e) => onUpdate(course.id, 'credits', Math.max(0, parseInt(e.target.value) || 0))}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:text-white"
          />
        </div>
      </div>
      
      <div className="hidden md:block w-full">
        <input
          type="number"
          min="1"
          max="10"
          value={course.credits}
          onChange={(e) => onUpdate(course.id, 'credits', Math.max(0, parseInt(e.target.value) || 0))}
          className="w-full bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none dark:text-white"
        />
      </div>

      <div className="w-full md:w-auto flex justify-end md:justify-center mt-2 md:mt-0">
        <button
          onClick={() => onRemove(course.id)}
          className="flex items-center gap-2 md:block text-red-500 hover:text-red-600 transition-colors px-3 py-2 md:p-0 rounded-lg md:rounded-none bg-red-50 dark:bg-red-500/10 md:bg-transparent font-bold text-xs md:text-sm"
        >
          <X className="w-4 h-4 md:w-5 md:h-5" />
          <span className="md:hidden">Delete Course</span>
        </button>
      </div>
    </motion.div>
  );
};

interface GPAResultProps {
  courses: Course[];
}

const GPAResult: React.FC<GPAResultProps> = ({ courses }) => {
  const { gpa, totalCredits, totalPoints, classification } = useMemo(() => {
    let points = 0;
    let credits = 0;
    courses.forEach(c => {
      points += c.grade * c.credits;
      credits += c.credits;
    });
    const calculatedGpa = credits > 0 ? points / credits : 0;
    const finalGpa = Math.round(calculatedGpa * 100) / 100;
    const cls = CLASSIFICATIONS.find(c => finalGpa >= c.min && finalGpa <= c.max) || CLASSIFICATIONS[CLASSIFICATIONS.length - 1];
    return { gpa: finalGpa, totalCredits: credits, totalPoints: points, classification: cls };
  }, [courses]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 border border-gray-200 dark:border-gray-700 shadow-sm text-center">
        <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-[8px] md:border-[10px] border-blue-600 dark:border-blue-500 flex flex-col items-center justify-center mx-auto mb-6">
          <div className="text-[40px] md:text-[52px] font-black text-gray-800 dark:text-white leading-none tracking-tight">{gpa.toFixed(2)}</div>
          <div className="text-[10px] md:text-[11px] font-bold text-gray-400 dark:text-gray-500 mt-1 uppercase tracking-widest">GPA</div>
        </div>

        <div className={`inline-block px-4 py-1.5 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-widest mb-8 ${classification.bg} ${classification.color} border border-current shadow-sm`}>
          {classification.name}
        </div>

        <div className="grid grid-cols-2 pt-6 border-t border-gray-100 dark:border-gray-700 text-left">
          <div className="px-2">
            <span className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Total Credits</span>
            <span className="text-lg md:text-xl font-bold text-gray-800 dark:text-white">{totalCredits}</span>
          </div>
          <div className="px-2">
            <span className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Total Points</span>
            <span className="text-lg md:text-xl font-bold text-gray-800 dark:text-white">{totalPoints.toFixed(1)}</span>
          </div>
        </div>
      </div>

      <div className="bg-blue-600 dark:bg-blue-600 rounded-3xl p-6 text-white shadow-xl border-none">
        <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-5 h-5 opacity-90" />
            <h3 className="text-sm font-bold opacity-90">Targeting a First Class?</h3>
        </div>
        <p className="text-[13px] leading-relaxed opacity-80 mb-6">
          {gpa >= 4.0 
            ? "Outstanding! Maintain your current performance to graduate with top honors."
            : `To reach First Class (4.0+), aim for high grades in your remaining high-credit courses.`}
        </p>
        <button className="w-full py-3 bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl font-bold text-[13px] transition-all flex items-center justify-center gap-2">
          View Prediction Map
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [history, setHistory] = useState<Semester[]>([]);
  const [theme, setTheme] = useState<Theme>('light');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Load state
  useEffect(() => {
    const saved = localStorage.getItem('ttu-gpa-state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCourses(parsed.courses || []);
        // History is now fetched from SQL, but we'll fallback to local if needed during migration
        if (!user) setHistory(parsed.history || []);
        setTheme(parsed.theme || 'light');
      } catch (e) {
        console.error("Failed to load state", e);
      }
    } else {
      setCourses([{ ...INITIAL_COURSE, id: crypto.randomUUID() }]);
    }
  }, []);

  // Fetch History from SQL when user logs in
  useEffect(() => {
    if (user) {
      const fetchHistory = async () => {
        try {
          const res = await fetch(`/api/history?userId=${user.uid}`);
          if (res.ok) {
            const data = await res.json();
            setHistory(data);
          }
        } catch (e) {
          console.error("SQL Fetch failed", e);
        }
      };
      fetchHistory();
    }
  }, [user]);

  // Save current course draft and theme to local storage
  useEffect(() => {
    localStorage.setItem('ttu-gpa-state', JSON.stringify({ courses, theme }));
  }, [courses, theme]);

  // Apply theme class
  useEffect(() => {
    document.documentElement.className = theme === 'dark' ? 'dark' : '';
  }, [theme]);

  const addCourse = () => {
    setCourses([...courses, { ...INITIAL_COURSE, id: crypto.randomUUID() }]);
  };

  const updateCourse = (id: string, field: keyof Course, value: any) => {
    setCourses(courses.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const removeCourse = (id: string) => {
    if (courses.length > 1) {
      setCourses(courses.filter(c => c.id !== id));
    } else {
      setCourses([{ ...INITIAL_COURSE, id: crypto.randomUUID() }]);
    }
  };

  const resetAll = () => {
    if (confirm("Reset current courses?")) {
      setCourses([{ ...INITIAL_COURSE, id: crypto.randomUUID() }]);
    }
  };

  const saveToHistory = async () => {
    if (!user) return;

    let points = 0;
    let credits = 0;
    courses.forEach(c => {
      points += c.grade * c.credits;
      credits += c.credits;
    });
    const calculatedGpa = credits > 0 ? points / credits : 0;
    const finalGpa = Math.round(calculatedGpa * 100) / 100;
    const name = prompt("Enter semester name (e.g. Level 200 Sem 1)", `Semester ${history.length + 1}`);
    if (!name) return;

    const newSemester: Semester = {
      id: crypto.randomUUID(), name, courses: [...courses], date: Date.now(),
      gpa: finalGpa, totalCredits: credits, totalPoints: points
    };

    try {
      const res = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newSemester, userId: user.uid })
      });

      if (res.ok) {
        setHistory([newSemester, ...history]);
      } else {
        alert("SQL Save Failed");
      }
    } catch (e) {
      console.error("Save failed", e);
      alert("Backend Connection Error");
    }
  };

  const deleteHistoryItem = async (id: string) => {
    if (!user) return;
    if (confirm("Delete this semester from SQL history?")) {
      try {
        const res = await fetch(`/api/history/${id}?userId=${user.uid}`, {
          method: 'DELETE'
        });

        if (res.ok) {
          setHistory(history.filter(h => h.id !== id));
        }
      } catch (e) {
        console.error("Delete failed", e);
      }
    }
  };

  const handleExport = async (format: 'json' | 'csv') => {
    if (!user) return;
    try {
      const res = await fetch(`/api/export?userId=${user.uid}`);
      if (!res.ok) throw new Error("Data fetch failed");
      const data = await res.json();
      
      let blob: Blob;
      let filename: string;

      if (format === 'json') {
        blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        filename = `ttu_gpa_export_${new Date().toISOString().split('T')[0]}.json`;
      } else {
        // CSV Logic
        const headers = ["Semester ID", "Semester Name", "GPA", "Total Credits", "Total Points", "Date", "Course Name", "Grade", "Credits"];
        const rows = data.flatMap((sem: any) => {
          if (!sem.courses || sem.courses.length === 0) {
            return [[
              sem.id,
              sem.name, 
              sem.gpa, 
              sem.totalCredits, 
              sem.totalPoints, 
              new Date(sem.date).toLocaleDateString(),
              "N/A",
              "N/A",
              "N/A"
            ].join(",")];
          }
          return sem.courses.map((course: any) => [
            sem.id,
            sem.name, 
            sem.gpa, 
            sem.totalCredits, 
            sem.totalPoints, 
            new Date(sem.date).toLocaleDateString(),
            `"${course.name.replace(/"/g, '""')}"`,
            course.grade,
            course.credits
          ].join(","));
        });
        const csvString = [headers.join(","), ...rows].join("\n");
        blob = new Blob([csvString], { type: 'text/csv' });
        filename = `ttu_gpa_export_${new Date().toISOString().split('T')[0]}.csv`;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      alert("Export failed: " + e.message);
    }
  };

  if (authLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-950' : 'bg-[#f1f5f9]'}`}>
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth theme={theme} />;
  }

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-950 font-sans' : 'bg-[#f1f5f9] font-sans'}`}>
      
      <Sidebar 
        history={history} 
        onDeleteHistory={deleteHistoryItem} 
        theme={theme} 
        setTheme={setTheme} 
        isOpen={isSidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onExport={handleExport}
      />

      {/* Mobile Header Bar */}
      <div className="lg:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-16 flex items-center justify-between px-6 sticky top-0 z-30">
        <div className="flex items-center gap-2">
           <div className="bg-blue-600 p-1.5 rounded-lg">
             <GraduationCap className="w-5 h-5 text-white" />
           </div>
           <div className="font-black text-blue-600 tracking-tight">TTU PRO</div>
        </div>
        <button onClick={() => setSidebarOpen(true)} className="p-2 text-gray-500 hover:text-blue-600 transition-colors">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      <main className="flex-1 lg:ml-[300px] p-6 md:p-10 lg:grid lg:grid-cols-[1fr_340px] gap-8 xl:gap-12 overflow-y-auto">
        <div className="max-w-4xl lg:max-w-none mx-auto w-full">
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8 md:mb-10">
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">GPA Calculator</h1>
              <p className="text-sm text-gray-400 mt-1">Status: Takoradi Technical University Sem Overview</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button
                onClick={resetAll}
                className="flex-1 sm:flex-none px-6 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl font-bold text-gray-500 dark:text-gray-400 text-sm hover:border-blue-200 dark:hover:border-blue-900 transition-all shadow-sm"
              >
                Reset
              </button>
              <button
                onClick={addCourse}
                className="flex-1 sm:flex-none px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Course
              </button>
            </div>
          </header>

          <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
            <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_40px] gap-4 py-4 px-8 bg-slate-50 dark:bg-slate-900/50 border-b border-gray-100 dark:border-gray-800">
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Course Title</div>
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Grade (5.0)</div>
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Credits</div>
              <div></div>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              <AnimatePresence mode="popLayout">
                {courses.map((course, idx) => (
                  <CourseItem
                    key={course.id}
                    course={course}
                    index={idx}
                    onUpdate={updateCourse}
                    onRemove={removeCourse}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-10 mb-12 lg:mb-0">
            <button
              onClick={saveToHistory}
              className="w-full sm:w-auto px-10 py-5 bg-gray-900 dark:bg-blue-600 hover:bg-black dark:hover:bg-blue-700 text-white rounded-2xl font-bold shadow-2xl transition-all flex items-center justify-center gap-3 active:scale-95 group"
            >
              <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />
              Save This Semester
            </button>
          </div>
        </div>

        <aside className="space-y-8 max-w-4xl mx-auto w-full lg:max-w-none">
          <GPAResult courses={courses} />
          
          <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-6">ACADEMIC POLICY</div>
            <p className="text-[13px] text-gray-500 dark:text-gray-400 leading-relaxed mb-6">
              All calculations strictly follow the **Takoradi Technical University 5.0 grading manual**. Ensure you verify your units before saving.
            </p>
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-[13px] cursor-pointer hover:underline group">
              Download Handbook 
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </aside>
      </main>

      {/* Floating System Badge */}
      <div className="hidden lg:flex fixed bottom-10 left-[340px] pointer-events-none opacity-40">
        <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
            <div className="text-[9px] text-gray-400 uppercase tracking-[.4em] font-black">TTU GPA PRO SYSTEM v2.0</div>
        </div>
      </div>
    </div>
  );
}
