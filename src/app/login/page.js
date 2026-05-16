"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserKey, Loader2 } from "lucide-react";
import Swal from "sweetalert2";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const res = await signIn("credentials", {
      username, 
      password, 
      redirect: false
    });

    if (res?.error) {
      setIsLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'เข้าสู่ระบบไม่สำเร็จ',
        text: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', 
        confirmButtonColor: '#a0f5b6',
      });
    } else {
      
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-4">
      <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-[#a0f5b6] p-3 rounded-full mb-2">
            <UserKey className="w-8 h-8 text-black" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Login</h1>
          <p className="text-sm text-gray-500">Access your account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {/* Username */}
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Username</label>
            <input
              type="text"
              placeholder="Enter your username"
              required
              className="w-full px-4 py-2 text-sm bg-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#72dd8e] transition-all"
              onChange={e => setUsername(e.target.value)}
            />
          </div> 

          {/* Password */}
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              required
              className="w-full px-4 py-2 text-sm bg-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#72dd8e] transition-all"
              onChange={e => setPassword(e.target.value)}
            />
          </div>
     
          {/* Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full flex justify-center items-center font-medium py-2.5 rounded-xl transition duration-200 shadow-sm ${
              isLoading 
                ? "bg-gray-300 cursor-not-allowed" 
                : "bg-[#a0f5b6] hover:bg-[#8ee9a5] text-black hover:shadow-md"
            }`}
          >
            {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don't have an account?{" "}
          <a href="/register" className="text-[#4ade80] font-semibold hover:underline">Register</a>
        </p>
      </div>
    </div>
  );
}