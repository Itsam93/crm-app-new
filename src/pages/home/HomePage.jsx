import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Loader2 } from "lucide-react"; 

export default function HomePage() {
  const navigate = useNavigate();
  const [loadingRole, setLoadingRole] = useState(null); 

  const handleSignIn = (role) => {
    setLoadingRole(role);
    setTimeout(() => {
      navigate(`/login?role=${role}`);
    }, 1000); 
  };

  const buttonVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.2, duration: 0.5 },
    }),
  };

  return (
    <div
      className="flex flex-col items-center justify-center h-screen text-center px-6
      bg-gradient-to-br from-[#0D1B2A] via-[#1B263B] to-[#415A77]
      text-white relative overflow-hidden"
    >
      {/* Decorative Glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-yellow-500/10 via-transparent to-blue-500/10 blur-3xl"></div>

      {/* Logo */}
      <motion.img
        src="/logo.webp"
        alt="North West Zone One Logo"
        className="w-70 h-40 mb-6 z-10 drop-shadow-lg"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
      />

      {/* Title */}
      <motion.h1
        className="text-4xl md:text-5xl font-extrabold mb-8 text-yellow-400 tracking-tight z-10"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        North West Zone One Database System
      </motion.h1>

      {/* CTA Buttons */}
      <div className="flex flex-col md:flex-row gap-5 z-10">
        {[
          { role: "admin", label: "Sign in as Admin", color: "bg-blue-600 hover:bg-blue-700" },
          { role: "viewer", label: "Sign in as Viewer", color: "bg-green-600 hover:bg-green-700" },
          { role: "hod", label: "Sign in as HOD", color: "bg-purple-600 hover:bg-purple-700" },
        ].map((btn, i) => (
          <motion.div
            key={btn.role}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={buttonVariants}
          >
            <Button
              onClick={() => handleSignIn(btn.role)}
              disabled={!!loadingRole}
              className={`${btn.color} text-white px-8 py-3 rounded-xl text-lg font-semibold shadow-xl transition-transform transform hover:scale-105 flex items-center justify-center gap-2`}
            >
              {loadingRole === btn.role ? (
                <>
                  <Loader2 className="animate-spin w-5 h-5" />
                  <span>Loading...</span>
                </>
              ) : (
                btn.label
              )}
            </Button>
          </motion.div>
        ))}
      </div>

      {/* Subtext */}
      <motion.p
        className="mt-10 text-gray-300 text-sm md:text-base italic z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
      >
        Welcome to North West Zone One Partnership Management System
      </motion.p>
    </div>
  );
}
