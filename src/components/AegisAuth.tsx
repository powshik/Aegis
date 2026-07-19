import React, { useState } from "react";
import { 
  ShieldCheck, 
  LogIn, 
  UserPlus, 
  Sparkles,
  Chrome,
  Mail,
  Lock,
  Loader,
  X,
  Smartphone
} from "lucide-react";
import { 
  auth, 
  googleProvider, 
  signInWithPopup 
} from "../lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";

interface AegisAuthProps {
  isOpen: boolean;
  onClose: () => void;
  onQuickLogin: (email: string, name: string, role: "User" | "Guardian" | "Admin") => void;
}

export const AegisAuth: React.FC<AegisAuthProps> = ({ isOpen, onClose, onQuickLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"User" | "Guardian" | "Admin">("User");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      onClose();
    } catch (err: any) {
      console.error("Google Sign-In Error:", err);
      setError(err.message || "Failed to authenticate with Google. Note: Google popup login requires standard tab mode; please ensure you are not blocked by frame headers.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isRegister) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, {
          displayName: name || email.split("@")[0]
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      onClose();
    } catch (err: any) {
      console.error("Email Auth Error:", err);
      setError(err.message || "Authentication failed. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  const triggerQuickLocalLogin = (selectedRole: "User" | "Guardian" | "Admin") => {
    const mockEmail = selectedRole === "Admin" ? "test@gmail.com" : `${selectedRole.toLowerCase()}-sandbox@aegisguard.io`;
    const mockName = selectedRole === "Admin" ? "Administrator" : `Dr. Alex (${selectedRole})`;
    onQuickLogin(mockEmail, mockName, selectedRole);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-all border border-slate-200 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 border border-blue-200">
            <ShieldCheck className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {isRegister ? "Create Aegis Account" : "Access Aegis Control"}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Enterprise-grade health monitoring and failover dispatch
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-center text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Auth form */}
        <form onSubmit={handleEmailAuth} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 bg-slate-50 hover:bg-slate-100 focus:bg-white rounded-xl px-4 text-xs text-slate-800 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition-all outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="doctor@aegishospital.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 bg-slate-50 hover:bg-slate-100 focus:bg-white rounded-xl px-4 text-xs text-slate-800 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition-all outline-none"
              />
              <Mail className="absolute top-3.5 right-4 h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold mb-1.5">
              Secret Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 bg-slate-50 hover:bg-slate-100 focus:bg-white rounded-xl px-4 text-xs text-slate-800 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition-all outline-none"
              />
              <Lock className="absolute top-3.5 right-4 h-4 w-4 text-slate-400" />
            </div>
          </div>

          {isRegister && (
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold mb-1.5">
                Primary Account Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["User", "Guardian", "Admin"] as const).map((roleOpt) => (
                  <button
                    key={roleOpt}
                    type="button"
                    onClick={() => setRole(roleOpt)}
                    className={`h-10 rounded-xl border text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                      role === roleOpt
                        ? "bg-blue-50 border-blue-400 text-blue-700 font-bold"
                        : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    {roleOpt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 flex items-center justify-center space-x-2 rounded-xl bg-blue-600 hover:bg-blue-700 font-bold text-xs text-white shadow-sm transition-all cursor-pointer"
          >
            {loading ? (
              <Loader className="h-4 w-4 animate-spin" />
            ) : isRegister ? (
              <>
                <UserPlus className="h-4 w-4" />
                <span>Register with Aegis</span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                <span>Sign In Securely</span>
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-5 flex py-1 items-center">
          <div className="flex-grow border-t border-slate-100"></div>
          <span className="flex-shrink mx-4 text-[9px] font-mono uppercase tracking-widest text-slate-400">
            or connect with
          </span>
          <div className="flex-grow border-t border-slate-100"></div>
        </div>

        {/* Google Sign-In */}
        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full h-11 flex items-center justify-center space-x-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 font-bold text-xs text-slate-700 transition-all cursor-pointer"
        >
          <Chrome className="h-4 w-4 text-blue-600" />
          <span>Integrate via Google Account</span>
        </button>

        {/* Toggle Mode */}
        <div className="text-center mt-4">
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-[11px] text-slate-500 hover:text-slate-800 transition-all underline decoration-slate-300 font-medium cursor-pointer"
          >
            {isRegister 
              ? "Already have an Aegis account? Access here" 
              : "New to Aegis? Register enterprise access"}
          </button>
        </div>

        {/* Divider */}
        <div className="relative my-5 flex py-1 items-center">
          <div className="flex-grow border-t border-slate-100"></div>
          <span className="flex-shrink mx-4 text-[9px] font-mono uppercase tracking-widest text-blue-600/60 font-bold">
            Developer Sandbox
          </span>
          <div className="flex-grow border-t border-slate-100"></div>
        </div>

        {/* Quick Sandbox Bypass */}
        <div className="space-y-2">
          <p className="text-[10px] text-center text-slate-400 italic">
            Speed-test the system role layouts instantly:
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => triggerQuickLocalLogin("User")}
              className="h-9 rounded-lg bg-slate-50 border border-slate-200 text-[10px] font-mono hover:bg-slate-100 hover:text-slate-900 hover:border-slate-300 transition-all flex items-center justify-center space-x-1 cursor-pointer"
            >
              <Smartphone className="h-3 w-3" />
              <span>User</span>
            </button>
            <button
              onClick={() => triggerQuickLocalLogin("Guardian")}
              className="h-9 rounded-lg bg-slate-50 border border-slate-200 text-[10px] font-mono hover:bg-slate-100 hover:text-slate-900 hover:border-slate-300 transition-all flex items-center justify-center space-x-1 cursor-pointer"
            >
              <Sparkles className="h-3 w-3" />
              <span>Guardian</span>
            </button>
            <button
              onClick={() => triggerQuickLocalLogin("Admin")}
              className="h-9 rounded-lg bg-slate-50 border border-slate-200 text-[10px] font-mono hover:bg-slate-100 hover:text-slate-900 hover:border-slate-300 transition-all flex items-center justify-center space-x-1 cursor-pointer"
            >
              <ShieldCheck className="h-3 w-3" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
