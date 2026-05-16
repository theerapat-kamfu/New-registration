"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Calendar, Circle, AlertCircle, Settings } from "lucide-react";
import ProcessModal from "@/components/ProcessModal";

export default function BotanicalSchedule() {
  const { data: session } = useSession();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isProcessModalOpen, setIsProcessModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const timeSlots = [8, 9, 10, 11, 12, 13, 14, 15, 16]; 
  const days = [
    { label: "Monday", short: "Mon", val: 1 },
    { label: "Tuesday", short: "Tue", val: 2 },
    { label: "Wednesday", short: "Wed", val: 3 },
    { label: "Thursday", short: "Thu", val: 4 },
    { label: "Friday", short: "Fri", val: 5 },
  ];

  const fetchSchedule = useCallback(async () => {
    const role = session?.user?.role;
    const userId = session?.user?.id;
    if (!userId || !role) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/coursemanagement?role=${role.toUpperCase()}&userId=${userId}`);
      if (!res.ok) throw new Error("Could not fetch your schedule");
      const data = await res.json();
      setSubjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]); 

  const handleOpenProcess = (item) => {
    setSelectedCourse(item);   
    setIsProcessModalOpen(true); 
  };

  const getCardStyle = (item) => {
    const startHour = parseFloat(item.start);
    const durationHours = parseFloat(item.duration);
    let left = ((startHour - 8) / 9) * 100;
    let width = (durationHours / 9) * 100;
    left = Math.max(0, Math.min(left, 100));
    if (left + width > 100) width = 100 - left;
    return { left: `${left}%`, width: `${width}%` };
  };

  return (
    <div className="min-h-screen bg-[#f7f7f785] font-sans text-[#293624] p-4 lg:p-6 flex flex-col overflow-y-auto">
      <main className="max-w-[1600px] mx-auto w-full flex flex-col gap-4">
        
        <header className="flex justify-between items-end mb-2 shrink-0">
          <div className="space-y-0">
            <span className="text-[10px] tracking-[0.2em] uppercase text-[#575757] font-black opacity-60 italic">Academic Session 2024/25</span>
            <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-[#515151] -mt-1">Weekly Schedule</h1>
          </div>
        </header>

        <div className="bg-white rounded-[2.5rem] shadow-[0_20px_60px_rgba(41,54,36,0.08)] border border-[#a7b79f]/20 overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[1100px] flex flex-col">
              
              <div className="grid grid-cols-[80px_repeat(9,1fr)] border-b border-[#e6f2dd] shrink-0 bg-[#b4f5bb]">
                <div className="h-10 flex items-center justify-center border-r border-[#e6f2dd]">
                  <Calendar className="text-[#1c6d25]" size={16} />
                </div>
                {timeSlots.map(time => (
                  <div key={time} className="h-10 flex items-center justify-center border-r border-[#e6f2dd] last:border-r-0 relative group">
                    <span className="text-[11px] font-black text-[#1c6d25] tabular-nums">{time}:00</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col">
                {days.map((day) => (
                  <div key={day.val} className="h-[108px] grid grid-cols-[80px_repeat(9,1fr)] border-b border-[#e6f2dd] last:border-b-0 group relative">
                    
                    <div className="flex flex-col items-center justify-center bg-[#b4f5bb]/15 border-r border-[#e6f2dd] group-hover:bg-[#b4f5bb]/25 transition-colors">
                      <span className="text-[11px] font-black uppercase text-[#55634f] tracking-widest leading-none mb-1">{day.short}</span>
                    </div>

                    <div className="col-span-9 relative flex overflow-hidden bg-slate-50/5">
                      {timeSlots.map(time => (
                        <div key={time} className="flex-1 border-r border-[#e6f2dd]/40 last:border-r-0"></div>
                      ))}

                      {subjects
                        .filter(s => Number(s.day) === day.val)
                        .map((item) => {
                          const cardStyle = getCardStyle(item);
                          const isOpen = !item.is_processed;
                          const isTeacher = session?.user?.role?.toUpperCase() === "TEACHER";

                          return (
                            <div 
                              key={item.schedule_id}
                              className="absolute inset-y-1.5 px-1.5 z-10 transition-all duration-500"
                              style={cardStyle}
                            >
                              <div className={`group/card h-full p-2 lg:p-3 flex flex-col justify-between transition-all duration-300 border relative overflow-hidden shadow-sm rounded-xl
                                ${isOpen ? "bg-white border-[2px] border-[#c6efcbc2]" : "bg-[#f1faee] border-[#1c6d25]/10 opacity-80"} 
                                ${isTeacher && isOpen ? "hover:border-[#4faf5a] cursor-pointer" : "cursor-default"}
                                hover:shadow-md hover:-translate-y-0.5`}
                              >
                                <div className="flex flex-col min-w-0 h-full justify-center lg:justify-start">
                                  <h3 className={`font-black uppercase leading-none lg:leading-tight ${isOpen ? "text-[#343a36]" : "text-[#55634f]"}`}>
                                    <span className="text-[13px] lg:hidden block text-center tracking-tighter truncate">
                                      {item.code}
                                    </span>
                                    
                                    <span className="text-[12px] hidden lg:block line-clamp-2">
                                      <span className="font-black text-[#4c831f]">{item.code}</span>
                                      
                                      <span className="font-medium opacity-80"> : {item.name}</span>
                                    </span>
                                  </h3>
                                  
                                  <span className="hidden lg:block text-[9px] font-bold text-[#55634f]/40 uppercase mt-1">
                                    Cap: {item.capacity}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between mt-auto">
                                  {isTeacher && isOpen && (
                                    <div className="absolute inset-0 rounded-xl bg-white/60 backdrop-blur-[1px] flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-all duration-300">
                                      <button 
                                        onClick={() => handleOpenProcess(item)}
                                        className="cursor-pointer bg-[#5d9d29] text-white p-1.5 lg:px-3 lg:py-1.5 rounded-lg shadow-xl flex items-center gap-2 transform scale-90 group-hover/card:scale-100 transition-all"
                                      >
                                        <Settings size={14} className="animate-spin-slow" />
                                        <span className="hidden lg:inline text-[9px] font-black uppercase">Process</span>
                                      </button>
                                    </div>
                                  )}

                                  <div className="ml-auto">
                                    {isOpen ? (
                                      <div className="flex items-center gap-1 bg-[#eaffe2] px-1.5 py-0.5 rounded-full border border-[#1c6d25]/10">
                                        <span className="flex h-1 w-1 rounded-full bg-[#1c6d25] animate-pulse"></span>
                                        <span className="text-[7px] lg:text-[7px] font-black text-[#1c6d25] uppercase">Active</span>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded-full">
                                        <Circle size={4} className="fill-slate-300 text-slate-300" />
                                        <span className="text-[7px] lg:text-[7px] font-black text-slate-400 uppercase">Done</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-between shrink-0 h-10 px-4 text-[9px] font-black text-[#55634f]/40 uppercase tracking-[0.4em]">
          <div className="flex gap-8">
            <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#1c6d25]"></div><span>Open Session</span></div>
            <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div><span>Finalized</span></div>
          </div>
        </footer>
      </main>

      {/* Loading & Error Overlays */}
      {loading && (
        <div className="fixed inset-0 bg-[#f5fced]/70 backdrop-blur-md z-[100] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-[#1c6d25] border-t-transparent rounded-full animate-spin"></div>
            <div className="text-[#1c6d25] font-black tracking-[0.6em] text-[10px]">LOADING...</div>
          </div>
        </div>
      )}

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-50 border border-red-200 p-4 rounded-xl flex items-center gap-3 shadow-lg">
          <AlertCircle className="text-red-500" />
          <span className="text-sm text-red-700 font-medium">{error}</span>
        </div>
      )}

      <ProcessModal 
        isOpen={isProcessModalOpen} 
        onClose={() => setIsProcessModalOpen(false)} 
        teacherId={session?.user?.id} 
        teacherName={session?.user?.name}
        courseData={selectedCourse} 
        onSuccess={fetchSchedule}
      />
    </div>
  );
}