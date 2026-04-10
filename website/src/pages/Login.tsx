import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { verifyStudent } from "@/data/students";
import { ShieldCheck, Vote } from "lucide-react";
import { toast } from "sonner";

const Login = () => {
  const [rollNo, setRollNo] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const student = await verifyStudent(rollNo, name);
      if (!student) {
        toast.error("Invalid credentials! You are not registered to vote.");
        return;
      }

      sessionStorage.setItem("voter", JSON.stringify(student));
      toast.success("Successfully Registered! Redirecting to voting...");
      navigate("/vote");
    } catch (err: any) {
      console.error("Login verification error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setLoading(true);
    try {
      const { seedDatabase } = await import("@/data/store");
      await seedDatabase();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden px-4">
      <div className="absolute top-4 right-4 z-50">
        <Button variant="outline" size="sm" onClick={handleSeed} disabled={loading} className="text-[10px] opacity-20 hover:opacity-100">
           Setup DB
        </Button>
      </div>
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10"
          style={{ background: "var(--gradient-fire)" }}
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10"
          style={{ background: "var(--gradient-water)" }}
          animate={{ scale: [1.2, 1, 1.2], rotate: [0, -90, 0] }}
          transition={{ duration: 25, repeat: Infinity }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-5"
          style={{ background: "var(--gradient-sun)" }}
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 15, repeat: Infinity }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 mb-4"
          >
            <Vote className="w-10 h-10 text-primary" />
          </motion.div>
          <h1 className="text-4xl font-bold text-glow text-primary mb-2">
            Campus Vote
          </h1>
          <p className="text-muted-foreground text-lg">
            Student Council Elections
          </p>
        </div>

        <div className="bg-card/80 backdrop-blur-xl border border-border rounded-2xl p-8 card-glow">
          <div className="flex items-center gap-2 mb-6 text-muted-foreground">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium">Secure Voter Authentication</span>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Roll Number
              </label>
              <Input
                placeholder="e.g. 21CS001"
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                className="h-12 bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Full Name
              </label>
              <Input
                placeholder="Enter your registered name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground focus:ring-primary"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-base font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all"
            >
              {loading ? "Verifying..." : "Verify & Proceed"}
            </Button>
          </form>

          <div className="flex justify-between items-center mt-6">
            <p className="text-xs text-muted-foreground text-left max-w-[70%]">
              Only pre-registered students can vote. Contact the election committee if you face issues.
            </p>
            <Button variant="link" size="sm" asChild className="text-xs text-purple-400 hover:text-purple-300">
               <Link to="/admin-login">Admin Login →</Link>
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
