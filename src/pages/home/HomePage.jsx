import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { BarChart3, ShieldCheck, Users2 } from "lucide-react";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col justify-center items-center text-center bg-gradient-to-br from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-white px-6 overflow-hidden">
      {/* Animated Logo */}
      <motion.img
        src="/logo.webp"
        alt="North West Zone One Logo"
        className="w-65 h-40 mb-6 drop-shadow-lg"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      />

      {/* Title */}
      <motion.h1
        className="text-4xl md:text-5xl font-extrabold mb-4 text-gold-400"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 1 }}
      >
        North West Zone One
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        className="text-lg text-gray-200 max-w-2xl mb-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
      >
         Partnership Management System.
      </motion.p>

      {/* CTA Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 1 }}
      >
        <Button
          onClick={() => navigate("/login")}
          className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-10 py-3 rounded-xl shadow-lg transition-all duration-300"
        >
          Login to Continue
        </Button>
      </motion.div>

      {/* Info Highlights */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-3xl"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.2 },
          },
        }}
      >
      </motion.div>

      {/* Footer */}
      <p className="mt-12 text-gray-400 text-sm italic">
        © {new Date().getFullYear()} North West Zone One. All rights reserved.
      </p>
    </div>
  );
}
