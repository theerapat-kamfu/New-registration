"use client"
import { useState, useEffect } from "react";
import { X, FilePlus2, Users, BookOpen, Binary, Loader2, User2, Clock, Calendar } from "lucide-react";
import Swal from "sweetalert2";

export default function CreateSubjectModal({ isOpen, onClose, onSuccess, teacherId, teacherName }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    subject_code: "",
    subject_name: "",
    capacity: "",
    teacher_name: "",
    start_time: "09:00",
    end_time: "12:00"
  });

  const [selectedDays, setSelectedDays] = useState([]);

  const days = [
    { id: 1, label: "Mon" },
    { id: 2, label: "Tue" },
    { id: 3, label: "Wed" },
    { id: 4, label: "Thu" },
    { id: 5, label: "Fri" },
  ];

  if (!isOpen) return null;

  const toggleDay = (dayId) => {
    setSelectedDays(prev => 
      prev.includes(dayId) ? prev.filter(id => id !== dayId) : [...prev, dayId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedDays.length === 0) {
      Swal.fire({
        title: "Wait!",
        text: "Please select at least one day.",
        icon: "warning",
        confirmButtonColor: "#1e293b", 
        confirmButtonText: "Got it!",
        customClass: {
          popup: 'rounded-3xl', 
        }
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/createsubjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          days: selectedDays 
        }),
      });

      if (response.ok) {
        Swal.fire({
        title: "Created!",
        text: "Subject created successfully!",
        icon: "success",
        confirmButtonColor: "#6acf93", 
        confirmButtonText: "Great!",
        customClass: {
          popup: 'rounded-3xl',
        }
      });
        if (onSuccess) onSuccess();
        onClose();
      } else {
        const err = await response.json();
        Swal.fire({
        title: "Error!",
        text: err.message || "Something went wrong",
        icon: "error",
        confirmButtonColor: "#ef4444", 
        confirmButtonText: "Try Again",
        customClass: {
          popup: 'rounded-3xl',
        }
      });
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white w-full max-w-[550px] rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="px-8 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#6acf93] rounded-lg flex items-center justify-center text-white shadow-sm">
              <FilePlus2 size={18} />
            </div>
            <span className="font-bold text-slate-800 tracking-tight">Open New Subject</span>
          </div>
          <button onClick={onClose} className="cursor-pointer text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transition-all">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-8 py-6 space-y-2 overflow-y-auto max-h-[90vh]">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                <Binary size={14} /> Subject Code
              </label>
              <input type="text" required value={formData.subject_code} onChange={(e) => setFormData({...formData, subject_code: e.target.value})} className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-[#6acf93]/20 outline-none transition-all" placeholder="CS101" />
            </div>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                <Users size={14} /> Capacity
              </label>
              <input type="number" required min="1" value={formData.capacity} onChange={(e) => setFormData({...formData, capacity: e.target.value})} className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-[#6acf93]/20 outline-none transition-all" placeholder="40" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
              <BookOpen size={14} /> Subject Name
            </label>
            <input type="text" required value={formData.subject_name} onChange={(e) => setFormData({...formData, subject_name: e.target.value})} className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-[#6acf93]/20 outline-none transition-all" placeholder="Introduction to Computer Science" />
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
              <User2 size={14} /> Instructor Name
            </label>
            <input type="text" value={teacherName} disabled className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-700" />
              
          </div>

          <hr className="border-slate-100 my-2" />

          <div className="space-y-3">
            <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
              <Calendar size={14} /> Teaching Days
            </label>
            <div className="flex flex-wrap gap-2">
              {days.map((day) => (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => toggleDay(day.id)}
                  className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    selectedDays.includes(day.id)
                      ? "bg-[#6acf93] text-white border-[#6acf93] shadow-md shadow-[#6acf93]/20"
                      : "bg-white text-slate-400 border-slate-100 hover:border-[#6acf93]/50"
                  }`}
                >
                  {day.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                <Clock size={14} /> Start Time
              </label>
              <input type="time" required value={formData.start_time} onChange={(e) => setFormData({...formData, start_time: e.target.value})} className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-[#6acf93]/20 outline-none transition-all" />
            </div>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">
                <Clock size={14} /> End Time
              </label>
              <input type="time" required value={formData.end_time} onChange={(e) => setFormData({...formData, end_time: e.target.value})} className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-[#6acf93]/20 outline-none transition-all" />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="cursor-pointer flex-1 px-4 py-3.5 rounded-2xl text-sm font-bold text-slate-400 bg-slate-50 hover:bg-slate-100 transition-all uppercase tracking-widest">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer flex-[2] bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-slate-200"
            >
              {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : "Create Subject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}