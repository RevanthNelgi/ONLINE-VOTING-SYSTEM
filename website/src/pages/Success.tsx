import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { getCandidates, type Candidate } from "@/data/store";
import { PartyPopper, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

const Success = () => {
  const [voteData, setVoteData] = useState<any>(null);
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = sessionStorage.getItem("voteData");
    if (!stored) {
      navigate("/");
      return;
    }
    setVoteData(JSON.parse(stored));

    // Fire confetti bursts
    const fire = () => {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6, x: 0.3 } });
      setTimeout(() => {
        confetti({ particleCount: 80, spread: 80, origin: { y: 0.5, x: 0.7 } });
      }, 300);
      setTimeout(() => {
        confetti({ particleCount: 120, spread: 100, origin: { y: 0.7, x: 0.5 } });
      }, 600);
    };
    fire();
    const interval = setInterval(fire, 3000);
    return () => clearInterval(interval);
  }, [navigate]);

  const handleExit = () => {
    sessionStorage.clear();
    navigate("/");
  };

  if (!voteData) return null;

  useEffect(() => {
    const fetchCandidate = async () => {
      if (voteData?.electionId && voteData?.candidate?.id) {
        const candidates = await getCandidates(voteData.electionId);
        const resolved = candidates.find(c => c.id === voteData.candidate.id);
        if (resolved) setCandidate(resolved);
      }
    };
    fetchCandidate();
  }, [voteData]);

  const resolvedCandidate = candidate || voteData?.candidate;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-background">
      {/* Floating particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full bg-primary/30"
          initial={{
            x: Math.random() * (typeof window !== "undefined" ? window.innerWidth : 800),
            y: (typeof window !== "undefined" ? window.innerHeight : 600) + 20,
          }}
          animate={{
            y: -20,
            x: Math.random() * (typeof window !== "undefined" ? window.innerWidth : 800),
          }}
          transition={{
            duration: 4 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", duration: 0.8 }}
        className="relative z-10 w-full max-w-lg"
      >
        <div className="bg-card/80 backdrop-blur-xl border border-border rounded-2xl p-10 shadow-[0_0_30px_rgba(34,197,94,0.15)] text-center">
          {/* Success icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 mb-6"
          >
            <PartyPopper className="w-10 h-10 text-emerald-500" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h1 className="text-4xl font-black text-foreground mb-2 leading-tight tracking-tight">
              🎉 YOU HAVE SUCCESSFULLY VOTED
            </h1>

            <div className="bg-secondary/50 rounded-xl p-6 my-6 text-left space-y-3 border border-border">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                <span className="text-foreground">
                  <span className="font-bold">{voteData.voter.name}</span>, you have
                  successfully voted for
                </span>
              </div>
              <div className="ml-7">
                <p className="text-2xl font-bold text-emerald-500">
                  {resolvedCandidate?.name}
                </p>
                <p className="text-muted-foreground text-sm">
                  {resolvedCandidate?.post}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-muted-foreground mb-8">
              <Clock className="w-4 h-4" />
              <p className="text-sm">
                Results will be announced within a few minutes! 🗳️
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <Button
                onClick={handleExit}
                className="w-full h-12 text-base font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Exit Voting Booth
              </Button>
              
              <Button
                variant="outline"
                onClick={() => navigate("/admin-login")}
                className="w-full h-12 text-base font-semibold rounded-xl border-primary/20 hover:bg-primary/5"
              >
                View Results (Admin Portal)
              </Button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default Success;
