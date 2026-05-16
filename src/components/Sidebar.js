"use client"; 
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation"; 
import { BookOpenCheck, LayoutGrid, CalendarRange, User, ChevronLeft, ChevronRight, CalendarClock,LogOut } from "lucide-react";
import { signOut } from "next-auth/react"; 
import Swal from "sweetalert2"; 


export const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const pathname = usePathname(); 

  const handleLogout = () => {
    Swal.fire({
      title: 'ยืนยันการออกจากระบบ?',
      text: "คุณต้องการออกจากระบบ Learnify ใช่หรือไม่?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#6acf93',
      cancelButtonColor: '#f4f4f5',
      confirmButtonText: 'ใช่, ออกจากระบบ',
      cancelButtonText: 'ยกเลิก',
      customClass: {
        confirmButton: 'rounded-xl font-bold px-6 py-3',
        cancelButton: 'rounded-xl font-bold px-6 py-3 text-slate-500',
        popup: 'rounded-[30px]' 
      },
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        signOut({ callbackUrl: '/login' }); 
      }
    });
  };


  return (
    <aside className={`${isOpen ? "w-[260px]" : "w-[80px]"} bg-white border-r border-slate-200 flex flex-col transition-all duration-300 relative h-screen sticky top-0`}>
      
      {/* Toggle */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="cursor-pointer absolute -right-5 top-80 bg-white border border-slate-200 rounded-full p-3 hover:bg-[#6acf93] shadow-sm z-50 text-slate-500 hover:text-white transition-colors"
      >
        {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
      </button>

      {/* Logo Section */}
      <div className={`px-6 py-8 flex items-center gap-4 ${!isOpen && "justify-center px-0"}`}>
        <div className="bg-[#A0F5B6] p-3 rounded-2xl shadow-sm shrink-0">
          <BookOpenCheck className="w-7 h-7 text-emerald-700" />
        </div>
        {isOpen && (
          <h1 className="text-2xl font-bold tracking-[0.18em] bg-gradient-to-r from-[#26c34f] to-[#98d7a9] bg-clip-text text-transparent">
            LEARNIFY
          </h1>
        )}
      </div>

      {isOpen && <div className="w-44 h-[3px] bg-[#b5e3c1] mx-auto mb-4 rounded-full opacity-30"></div>}

      <nav className="flex flex-col gap-1 px-3">

        <NavItem 
          icon={<LayoutGrid size={20}/>} 
          label="Dashboard" 
          isOpen={isOpen} 
          href="/" 
          active={pathname === "/"} 
        />
        <NavItem 
          icon={<CalendarClock size={20}/>} 
          label="Course Management" 
          isOpen={isOpen} 
          href="/coursemanagement" 
          active={pathname === "/coursemanagement"} 
        />
        <div 
          onClick={handleLogout}
          className={`flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200  text-slate-500 hover:bg-red-50 hover:text-red-600 mt-2 ${!isOpen && "justify-center"}`}
        >
          <div className="shrink-0"><LogOut size={20}/></div>
          {isOpen && <span className="text-sm font-medium tracking-tight">Logout</span>}
        </div>
      </nav>

      <div className="flex-1" />
      <div className={`p-6 text-[10px] font-bold text-slate-300 uppercase tracking-widest ${!isOpen && "text-center px-0"}`}>
        {isOpen ? "Registration System" : " "}
      </div>
    </aside>
  );
};

const NavItem = ({ icon, label, isOpen, href, active }) => (
  <Link href={href}>
    <div className={`flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200 ${
      active 
        ? "bg-[#6acf9320] text-[#3d8b5b] font-bold"
        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900" 
    } ${!isOpen && "justify-center"}`}>
      <div className={`shrink-0 ${active ? "scale-110" : ""}`}>{icon}</div>
      {isOpen && <span className="text-sm tracking-tight">{label}</span>}
    </div>
  </Link>
);