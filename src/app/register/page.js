"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Loader2 } from "lucide-react";
import Swal from "sweetalert2";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    name: "",
    role: "STUDENT",
  });
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (res.ok) {
        await Swal.fire({
          icon: 'success',
          title: 'Successfully created!',
          text: result.message,
          timer: 2000,
          showConfirmButton: false,
        });
        router.push("/login");
      } else {
        Swal.fire({
          icon: 'error',
          title: 'สมัครไม่สำเร็จ',
          text: result.error || 'กรุณาลองใหม่อีกครั้ง',
          confirmButtonColor: '#fa4b3e',
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'warning',
        title: 'System Error',
        text: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ได้',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-4">
      <div className="w-full max-w-md bg-white shadow-xl rounded-2xl py-4 px-10 ">
        
        {/* Header */}
        <div className="flex flex-col items-center mb-2">
          <div className="bg-[#a0f5b6] p-3 rounded-full mb-1">
            <GraduationCap className="w-8 h-8 text-black" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Registration</h1>
          <p className="text-sm text-gray-500">Create your account to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Name Field */}
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 text-sm placeholder:text-gray-400 bg-slate-100 rounded-xl focus:ring-2 focus:ring-[#72dd8e] outline-none transition-all"
              placeholder="Enter your Name"
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          {/* Username Field */}
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Username</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 text-sm placeholder:text-gray-400 bg-slate-100 rounded-xl focus:ring-2 focus:ring-[#72dd8e] outline-none transition-all"
              placeholder="Username"
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="w-full px-4 py-2 text-sm placeholder:text-gray-400 bg-slate-100 rounded-xl focus:ring-2 focus:ring-[#72dd8e] outline-none transition-all"
              placeholder="••••••••"
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          {/* Role Select */}
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Role</label>
            <select
              className="w-full px-4 py-2 bg-slate-100 rounded-xl focus:ring-2 focus:ring-[#72dd8e] outline-none cursor-pointer"
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="STUDENT">Student</option>
              <option value="TEACHER">Teacher</option>
            </select>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`cursor-pointer w-full flex justify-center items-center font-bold py-3 rounded-xl transition-all duration-300 ${
              isLoading 
                ? "bg-gray-300 text-gray-500 cursor-not-allowed" 
                : "bg-[#a0f5b6] hover:bg-[#8ee9a5] text-black shadow-md hover:shadow-lg"
            }`}
          >
            {isLoading ? <Loader2 className="animate-spin mr-2" /> : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <a href="/login" className="text-[#4ade80] font-semibold hover:underline">Log in</a>
        </p>
      </div>
    </div>
  );
}