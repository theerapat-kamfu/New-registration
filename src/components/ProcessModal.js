"use client";
import React, { useState } from "react";
import { X, Loader2, ArrowRight, BookOpen, Clock3 } from "lucide-react";

export default function ProcessModal({ isOpen, onClose, teacherId, teacherName, courseData, onSuccess }) {
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !courseData) return null;

  const formatTime = (hour) => {
    const h = parseInt(hour);
    const ampm = h >= 12 ? "PM" : "AM";
    const displayHour = h % 12 || 12;
    return `${displayHour.toString().padStart(2, "0")}:00 ${ampm}`;
  };

  const startTime = formatTime(courseData.start);
  const endTime = formatTime(parseFloat(courseData.start) + parseFloat(courseData.duration));
  const dayNames = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayLabel = dayNames[courseData.day] || "";

  const handleStartProcess = async () => {
    console.log("Course Data Detail:", courseData);
    setIsProcessing(true);
    try {
      const response = await fetch("/api/process", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          subjectId: courseData.subject_id 
        }),
      });

      const result = await response.json();

      if (result.success) {
        if (onSuccess) onSuccess();
        onClose();
      } else {
        alert("เกิดข้อผิดพลาด: " + result.error);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      alert("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3">
      {/* Premium Overlay -Blur slightly less for smaller modal */}
      <div className="absolute inset-0 bg-[#0d110b]/60 backdrop-blur-lg animate-fade-in" onClick={onClose} />
      
      {/* Modal Card: Smaller & Compact */}
      <div className="relative bg-white w-full max-w-[390px] rounded-[2rem] shadow-[0_30px_60px_-10px_rgba(0,0,0,0.3)] overflow-hidden border border-gray-100 animate-scale-up duration-300">
        
        {/* Header Section - Smaller Padding */}
        <div className="px-7 pt-7 pb-4 flex justify-between items-start border-b border-gray-50">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-[#4faf5a]">
              <BookOpen size={13} strokeWidth={2.5}/>
              <span className="text-[9px] font-black uppercase tracking-[0.2em]">Finalize</span>
            </div>
            <h2 className="text-2xl font-black text-[#1a1f16] tracking-tight leading-none">
              Process Course
            </h2>
          </div>
          <button onClick={onClose} className="mt-0.5 p-1.5 bg-gray-50 hover:bg-gray-100 rounded-full transition-all text-gray-400 hover:text-gray-900">
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        {/* Content Section - Smaller Padding */}
        <div className="px-7 py-5 space-y-5">
          {/* Main Subject Info */}
          <div className="space-y-1.5">
            <div className="flex gap-1.5">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gray-100 text-[9px] font-bold text-gray-500 uppercase tracking-wider">
                {courseData.code}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#f0f9f1] text-[9px] font-bold text-[#3f8c47] uppercase tracking-wider">
                ID: {courseData.subject_id}
              </span>
            </div>
            <h3 className="text-xl font-bold text-[#1a1f16] leading-snug truncate">{courseData.name}</h3>
          </div>

          {/* New Schedule Layout: Smaller Text & Icons */}
          <div className="py-4 border-y border-gray-100 flex items-center gap-3">
            <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400">
              <Clock3 size={18} strokeWidth={1.5} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Schedule</span>
              <div className="flex items-center gap-1.5 text-base font-semibold text-[#1a1f16] tracking-tight">
                <span className="font-bold">{dayLabel}</span>
                <span className="text-gray-300">•</span>
                <span className="text-gray-500 text-sm">{startTime} — {endTime}</span>
              </div>
            </div>
          </div>

          {/* Instructor Info - Smaller */}
          <div className="flex items-center gap-3 pt-1">
            <div className="w-9 h-9 rounded-full bg-[#1a1f16] flex items-center justify-center text-white font-bold text-base shadow-inner">
              {teacherName?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Instructor</p>
              <p className="text-sm font-semibold text-[#1a1f16]">{teacherName}</p>
            </div>
          </div>
        </div>

        {/* Action Button Section - Smaller */}
        <div className="px-7 pb-8 pt-1">
          <button
            onClick={handleStartProcess}
            disabled={isProcessing}
            className={`group relative w-full py-3.5 rounded-full font-extrabold text-white transition-all duration-300 overflow-hidden
              ${isProcessing 
                ? 'bg-gray-300 cursor-not-allowed' 
                : 'bg-[#1a1f16] hover:bg-[#2c3526] active:scale-[0.98]'
              }`}
          >
            <div className="flex items-center justify-center gap-2">
              {isProcessing ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span className="text-xs uppercase tracking-widest">Processing</span>
                </>
              ) : (
                <>
                  <span className="text-base">ยืนยันการประมวลผล</span>
                  <ArrowRight size={16} strokeWidth={2.5} className="group-hover:translate-x-1 transition-transform duration-300" />
                </>
              )}
            </div>
          </button>
          <p className="text-center mt-4 text-[10px] text-gray-400 font-medium px-2 leading-normal">
            By clicking, you confirm that all results for this session are finalized.
          </p>
        </div>
      </div>
    </div>
  );
}