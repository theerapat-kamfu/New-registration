"use client"
import { useState, useEffect } from "react";
import { X, Coins, Clock, User2, ChevronRight, AlertCircle, Bookmark, Loader2 } from "lucide-react";
import Swal from "sweetalert2";

export default function EnrollModal({ isOpen, onClose, courseData, studentPoints = 500, studentId, onSuccess }) {
  const [bidAmount, setBidAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) setBidAmount("");
  }, [isOpen]);

  if (!isOpen || !courseData) return null;

  const currentBid = Number(bidAmount) || 0;
  const remainingAfterBid = studentPoints - currentBid;
  const isInvalid = currentBid > studentPoints || currentBid < 0;
  const isDisabled = isInvalid || currentBid === 0 || bidAmount === "" || isSubmitting;

  const handleSubmit = async () => {
    if (isDisabled) return;
    
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/enrollments/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: studentId,
          subject_id: courseData.id, 
          subject_code: courseData.code,
          priority_points: currentBid,
        }),
      });

      if (response.ok) {
        await Swal.fire({
          title: "Success!",
          text: "Enrollment Successful!",
          icon: "success",
          confirmButtonColor: "#6acf93", 
          confirmButtonText: "OK"
        });
      
        if (onSuccess) {
          onSuccess(); 
        } else {
          onClose();
          window.location.reload(); 
        }
      } else {
        const errorData = await response.json();
        Swal.fire({
          title: "Error!",
          text: errorData.message || 'Failed to enroll',
          icon: "error",
          confirmButtonColor: "#d33",
        });
      }
    } catch (error) {
      console.error("Submission error:", error);
      Swal.fire({
        title: "Something went wrong",
        text: "Please try again later.",
        icon: "warning",
        confirmButtonColor: "#d33",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />

      {/* Main Container */}
      <div className="relative bg-white w-full max-w-[500px] rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="px-8 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white">
              <Bookmark size={18} />
            </div>
            <span className="font-bold text-slate-800 tracking-tight">Confirm Enrollment</span>
          </div>
          <button onClick={onClose} className="cursor-pointer text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transition-all">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="px-8 py-6">
          {/* Course Summary */}
          <div className="mb-4">
            <div className="inline-block px-2 py-1 bg-emerald-50 text-[#4da872] text-[10px] font-bold rounded-md mb-2 tracking-wider">
              {courseData.code}
            </div>
            <h4 className="text-xl font-bold text-slate-900 leading-tight mb-2">{courseData.title}</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <User2 size={16} className="text-slate-400" />
                <span className="font-medium">{courseData.instructor}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Clock size={16} className="text-slate-400" />
                <span className="font-medium">{courseData.schedule}</span>
              </div>
            </div>
          </div>

          {/* Points Input Section (The Dark Box) */}
          <div className="bg-slate-900 rounded-2xl p-6 text-white relative overflow-hidden shadow-lg shadow-slate-200">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
            
            <div className="flex justify-between items-center mb-4 relative z-10">
              <div className="flex items-center gap-2">
                <Coins size={16} className="text-[#6acf93]" />
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Available Points</span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-white">{studentPoints}</span>
                <span className="text-[10px] text-slate-500 ml-1">PTS</span>
              </div>
            </div>

            <div className="flex gap-4 items-end relative z-10">
              <div className="flex-1 group">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">Set Priority Amount</label>
                <input 
                  type="number" 
                  value={bidAmount}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "" || parseInt(val) >= 0) setBidAmount(val);
                  }}
                  placeholder="Enter points..."
                  className="w-full bg-white/10 border border-white/10 rounded-xl py-3 px-4 text-2xl font-bold text-white focus:outline-none focus:border-[#6acf93] focus:bg-white/20 transition-all placeholder:text-white/20"
                />
              </div>
              
              <div className="text-right pb-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Balance</p>
                <p className={`text-lg font-bold leading-none ${remainingAfterBid < 0 ? 'text-red-400' : 'text-[#6acf93]'}`}>
                  {remainingAfterBid < 0 ? 'Over' : remainingAfterBid}
                </p>
              </div>
            </div>
          </div>
          
          {isInvalid && (
            <div className="mt-2 flex items-center gap-2 text-red-500 bg-red-50 px-3 py-2 rounded-lg border border-red-100 animate-in fade-in slide-in-from-top-1">
              <AlertCircle size={14} className="shrink-0" />
              <span className="text-xs font-bold">Points exceed your available balance.</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-10 py-4 border-t border-slate-100 flex items-center justify-between bg-white shrink-0">
          <button 
            onClick={onClose} 
            disabled={isSubmitting}
            className="cursor-pointer text-sm p-3.5 rounded-xl bg-slate-100 font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest disabled:opacity-50"
          >
            Cancel
          </button>
          
          <button 
            disabled={isDisabled}
            onClick={handleSubmit}
            className={` px-8 py-3.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-[0.98] ${
              isDisabled 
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
              : 'cursor-pointer bg-[#6acf93] hover:bg-[#59b87f] text-slate-900 shadow-lg shadow-[#6acf93]/20'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Processing...
              </>
            ) : (
              <>
                Confirm Registration
                <ChevronRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}