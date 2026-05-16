"use client";
import Image from "next/image";
import { CircleFadingPlus, LayersPlus, BookOpen, MousePointerClick, Search , User, Clock, Users } from "lucide-react";
import React, { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import EnrollModal from "@/components/EnrollmentModal";
import CreateSubjects from "@/components/CreateSubject";


export default function Home() {
  const [subject, setSubject] = useState([]);
  const { data: session, status } = useSession();
  const [userStats, setUserStats] = useState([]); 
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  const [userBalance, setUserBalance] = useState(0);

  const [IsOpenModal, setIsOpenModal] = useState(false);
  const [IsOpenSubject, setIsOpenSubject] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const [ isOpenLogout, setIsOpenLogout ] = useState(false);
  

  const refreshData = useCallback(async () => {
    if(status !== "authenticated") return;

    try {
      const [subRes, subEnroll, pointsRes] = await Promise.all([
        fetch("/api/dashboard", { cache: 'no-store' }), 
        fetch("/api/enrollments", { cache: 'no-store' }),
        fetch("/api/user/points", { cache: 'no-store' })
      ]);

      if (subRes.ok) setSubject(await subRes.json());
      if (subEnroll.ok) setUserStats(await subEnroll.json());
      if (pointsRes.ok) {
        const pointsData = await pointsRes.json();
        setUserBalance(pointsData.points_balance);
      }
    } catch (err) {
      console.error("Fetch Error:", err.message);
    }
  }, [status]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleEnrollClick = (item) => {
    setSelectedCourse(item);
    setIsOpenModal(true);
  };

  const filteredSubjects = subject.filter((item) => {
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      item.subject_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.subject_name.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const filterTeacher = session
  ? subject.filter(item => item.teacher_id === Number(session.user.id))
  : [];

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white font-bold text-[#6acf93]">
        <div className="animate-pulse">Loading System...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-sans ">
      <main className="grid grid-cols-[70%_30%] min-h-screen gap-2">
        <div className="flex flex-col w-full ">
          <div className="bg-[#c5ffd1] mb-5 shadow-xl rounded-[40px] m-2 px-12 py-5 flex justify-between items-center text-left text-3xl md:text-[40px] font-bold">
            <div className="flex flex-col">
              <div>Register Smarter</div>
              <div>Learn Better</div>
            </div>
            <div className="flex items-center gap-4 bg-white px-4 py-2.5 rounded-full border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center shadow-inner">
                <User size={22} className="text-slate-600" />
              </div>
              <div className="flex flex-col pr-2">
                <div className="flex items-center gap-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                    {status === "authenticated" ? session.user.role : "Visitor"}
                  </span>
                </div>
                <div className="text-slate-800 font-semibold text-sm -mt-0.5">
                  {status === "authenticated" ? session.user.name : "Guest User"}
                </div>
                {session?.user?.role === "STUDENT" && (
                  <div className="text-[#4da872] font-black text-[10px]">
                    {userBalance} PTS
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col w-full px-5">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={18} className="text-slate-400 group-focus-within:text-[#6acf93] transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search by subject code or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-[80%] bg-white border border-slate-100 h-12 pl-11 pr-4 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6acf9333] focus:border-[#6acf93] transition-all text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
            {filteredSubjects.map((item) => {
              const isEnrolled = userStats?.some(reg => reg.subject_code === item.subject_code);
              return (
                <div key={item.id} className={`flex flex-col justify-between shadow-sm m-1 bg-white rounded-3xl p-5 border transition-all group relative overflow-hidden ${item.is_processed ? 'opacity-80 border-slate-200' : 'hover:shadow-md border-slate-100'}`}>
                  <div className="flex items-center mb-4">
                    <div className={`w-8 h-8 shrink-0 transition-colors rounded-full flex items-center justify-center ${item.is_processed ? 'bg-slate-100 text-slate-400' : 'bg-[#f0faf4] text-[#6acf93] group-hover:bg-[#6acf93] group-hover:text-white'}`}>
                      <LayersPlus size={16} />
                    </div>
                    <div className="ml-3 flex-1">
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-bold uppercase tracking-wider block mb-0.5 ${item.is_processed ? 'text-slate-400' : 'text-[#6acf93]'}`}>
                          {item.subject_code}
                        </span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold border ${item.is_processed ? 'bg-slate-50 text-slate-400 border-slate-200' : 'bg-[#f0faf4] text-[#6acf93] border-[#6acf9333] animate-pulse'}`}>
                          {item.is_processed ? '● CLOSED' : '● OPEN'}
                        </span>
                      </div>
                      <h3 className={`text-sm md:text-base font-bold leading-tight ${item.is_processed ? 'text-slate-500' : 'text-slate-800'}`}>
                        {item.subject_name}
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-2 mb-5 text-xs">
                    <div className="flex items-center">
                      <span className="w-16 font-medium text-slate-400">Instructor:</span>
                      <span className={`font-semibold ${item.is_processed ? 'text-slate-500' : 'text-slate-700'}`}>{item.teacher_name}</span>
                    </div>
                    <div className="flex items-start">
                      <span className="w-16 font-medium shrink-0 text-slate-400">Schedule:</span>
                      <span className={`px-2 py-0.5 rounded-md font-medium border ${item.is_processed ? 'bg-slate-50 text-slate-400 border-slate-100' : 'bg-[#f0faf4] text-[#4ea873] border-[#e2f5ea]'}`}>
                        {item.schedule_display}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Enrolled</span>
                      <div className="flex items-baseline gap-1">
                        <span className={`text-base font-black ${item.is_processed ? 'text-slate-500' : 'text-slate-700'}`}>{item.current_enrollment}</span>
                        <span className="text-xs text-slate-400">/ {item.capacity}</span>
                      </div>
                    </div>
                    {session?.user?.role === "STUDENT" && (
                      <button
                        disabled={item.is_processed || isEnrolled}
                        onClick={() => handleEnrollClick(item)}
                        className={`px-5 py-2 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg ${isEnrolled ? 'bg-blue-100 text-blue-500 shadow-none' : item.is_processed ? 'bg-slate-200 text-slate-400' : 'bg-[#6acf93] hover:bg-[#59b87f] text-white shadow-[#6acf9333]'}`}
                      >
                        <MousePointerClick className="w-5 h-5" />
                        <span className="text-sm">{isEnrolled ? 'Enrolled' : item.is_processed ? 'Closed' : 'Enroll'}</span>
                      </button>
                    )}
                  </div>
                </div> 
              );
            })}
          </div>
        </div>

        <div className="bg-[#f5f5f5] relative rounded-l-[40px] p-8 h-[1000px] shadow-xl overflow-hidden">
          <div className="sticky top-10 space-y-8">
            
            {session?.user?.role === "STUDENT" ? (
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                 <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Your Balance</p>
                 <p className="text-3xl font-black text-slate-800">{userBalance} <span className="text-xs text-[#6acf93]">PTS</span></p>
              </div> 
            ) : null}

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-sm text-slate-800 uppercase tracking-wider">
                  {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h4>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <span key={d} className="text-[10px] font-bold text-slate-400 uppercase">{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {Array.from({ length: new Date(new Date().getFullYear(), new Date().getMonth(), 1).getDay() }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-7"></div>
                ))}
                {Array.from({ length: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() }).map((_, i) => {
                  const day = i + 1;
                  const isToday = day === new Date().getDate();
                  return (
                    <div key={day} className={`h-7 w-7 flex items-center justify-center rounded-xl text-xs font-semibold ${isToday ? 'bg-[#6cd387] text-white shadow-md' : 'text-slate-600'}`}>
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>
              
            {session?.user?.role === "STUDENT" ? (
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-slate-700 flex items-center gap-2 text-sm mb-3">
                    <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>Waiting List
                  </h4>
                  <div className="max-h-[200px] overflow-y-auto space-y-3 pr-1">
                    {userStats?.filter(reg => reg.status === "pending").length > 0 ? (
                      userStats.filter(reg => reg.status?.toLowerCase() === "pending").map((item) => (
                        <div key={item.subject_code} className="bg-white p-4 rounded-2xl border-l-4 border-amber-500 shadow-sm flex justify-between items-center">
                          <span className="font-bold text-slate-700 text-sm">{item.subject_name}</span>
                          <span className="text-[9px] bg-amber-50 px-2 py-1 rounded text-amber-600 font-bold uppercase">Pending</span>
                        </div>
                      ))
                    ) : <p className="text-[10px] text-slate-400 italic text-center">No pending items</p>}
                  </div>
                </div>
                <div>
                  <h4 className="font-bold mb-3 flex items-center gap-2 text-slate-700 text-sm">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>Enrolled
                  </h4>
                  <div className="max-h-[200px] overflow-y-auto space-y-3 pr-1">
                    {userStats?.filter(reg => reg.status === "accepted").length > 0 ? (
                      userStats.filter(reg => reg.status === "accepted").map((item) => (
                        <div key={item.subject_code} className="bg-white p-4 rounded-2xl border-l-4 border-green-500 shadow-sm flex justify-between items-center">
                          <span className="font-bold text-slate-600 text-sm">{item.subject_name}</span>
                          <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-[10px] font-bold">✓</div>
                        </div>
                      ))
                    ) : <p className="text-[10px] text-slate-400 italic text-center">No enrolled items</p>}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <button 
  onClick={() => setIsOpenSubject(true)} 
  className="group cursor-pointer w-full py-4 relative rounded-3xl transition-all duration-300 ease-out active:scale-[0.97] hover:border-[#6acf93]"
  style={{
    background: 'linear-gradient(145deg, #A0F5B6, #a0f5b733)',
    boxShadow: '8px 8px 20px #e6f7ed, -8px -8px 20px #ffffff',
  }}
>
  <div className="flex items-center justify-center gap-3 text-[#5dbf85] transition-colors duration-300 group-hover:text-[#4da873]">
    <div className="w-10 h-10 rounded-full border-2 border-[#6acf931a] bg-white flex items-center justify-center shadow-inner transition-transform duration-500 ease-out group-hover:rotate-180 group-hover:border-[#6acf9333]">
      <CircleFadingPlus size={20} strokeWidth={2} />
    </div>
    
    <div className="flex flex-col items-start pr-1">
      <span className="font-extrabold text-[15px] leading-none text-slate-900 drop-shadow-sm group-hover:text-[#37393dde] transition-colors">
        Open New Subject
      </span>
    </div>
  </div>
</button>

                <div className="space-y-3">
                  <div className="flex justify-between items-center px-1">
                    <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Your Opened Subjects</h3>
                    <span className="text-[10px] font-bold text-[#6acf93] bg-[#6acf93]/10 px-2 py-0.5 rounded-full">{filterTeacher.length}</span>
                  </div>

                  <div className="max-h-[350px] overflow-y-auto pr-2 space-y-2 
                                  [&::-webkit-scrollbar]:w-1 
                                  [&::-webkit-scrollbar-track]:bg-transparent 
                                  [&::-webkit-scrollbar-thumb]:bg-slate-200 
                                  [&::-webkit-scrollbar-thumb]:rounded-full 
                                  hover:[&::-webkit-scrollbar-thumb]:bg-[#6acf93]">
                    {filterTeacher.length > 0 ? (
                      filterTeacher.map((item) => (
                        <div key={item.id} className="group bg-white p-3 rounded-xl border border-slate-100 shadow-sm hover:border-[#6acf93]/40 transition-all duration-200">
                          <div className="flex justify-between items-center">
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="text-[9px] font-black text-[#6acf93] uppercase tracking-tighter mb-0.5">{item.subject_code}</span>
                              <h4 className="font-bold text-slate-700 text-[13px] truncate leading-tight group-hover:text-slate-900">{item.subject_name}</h4>
                              <div className="flex items-center gap-3 mt-1.5 text-slate-400">
                                <div className="flex items-center gap-1 text-[10px]">
                                  <Users size={10} className="shrink-0" />
                                  <span>{item.capacity}</span>
                                </div>
                                <div className="flex items-center gap-1 text-[10px]">
                                  <Clock size={10} className="shrink-0" />
                                  <span className="truncate">{item.schedule_display}</span>
                                </div>
                              </div>
                            </div>
                            <div className="ml-2 w-7 h-7 rounded-lg bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-[#6acf93]/10 group-hover:text-[#6acf93] transition-all">
                              <BookOpen size={14} />
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-10 bg-white rounded-3xl border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center">
                        <BookOpen size={20} className="text-slate-200 mb-2" />
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">No subjects opened</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <EnrollModal 
        isOpen={IsOpenModal} 
        onClose={() => setIsOpenModal(false)} 
        onSuccess={() => { refreshData(); setIsOpenModal(false); }}
        courseData={selectedCourse ? {
          id: selectedCourse.id,
          title: selectedCourse.subject_name,
          code: selectedCourse.subject_code,
          instructor: selectedCourse.teacher_name,
          schedule: selectedCourse.schedule_display
        } : null}
        studentPoints={userBalance}
        studentId={session?.user?.id}
      />

      <CreateSubjects 
        isOpen={IsOpenSubject} 
        onClose={() => setIsOpenSubject(false)} 
        onSuccess={() => { refreshData(); setIsOpenSubject(false); }}
        teacherId ={session?.user?.id} 
        teacherName = {session?.user?.name}
      />



    </div>
  );
}