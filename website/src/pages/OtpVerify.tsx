import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { castVote } from "@/data/students";
import { generateBackendOTP, verifyBackendOTP } from "@/data/store";
import { ShieldCheck, Phone } from "lucide-react";
import { toast } from "sonner";

const OtpVerify = () => {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [voteData, setVoteData] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = sessionStorage.getItem("voteData");
    if (!stored) {
      navigate("/");
      return;
    }
    const data = JSON.parse(stored);
    setVoteData(data);

    const initializeOTP = async () => {
      try {
        const mockOtp = await generateBackendOTP(data.voter.rollNo);
        
        // Simulate SMS sending using the parsed data directly
        const phoneNumber = data.voter.phone || "your mobile";
        toast.info(`Sending OTP to ${phoneNumber}...`, {
          description: "Integrating with SMS API (Production mode).",
          duration: 5000,
        });

        setTimeout(() => {
          toast.success(`OTP Sent!`, {
            description: `Your 4-digit code is: ${mockOtp} (Simulated for ${phoneNumber})`,
            duration: 15000,
          });
        }, 1500);
      } catch (error) {
        console.error("Failed to generate OTP:", error);
        toast.error("Cloud Error: Could not generate OTP code.");
      }
    };

    initializeOTP();
  }, [navigate]);

  const handleVerify = async () => {
    if (!voteData) return;
    
    setLoading(true);
    try {
      const isValid = await verifyBackendOTP(voteData.voter.rollNo, otp);
      
      if (!isValid) {
        toast.error("Invalid or Expired OTP! Please try again.");
        setLoading(false);
        return;
      }

      const success = await castVote({
        rollNo: voteData.voter.rollNo,
        name: voteData.voter.name,
        phone: voteData.voter.phone,
        candidateId: voteData.candidate.id,
        electionId: voteData.electionId || voteData.candidate.electionId
      });

      if (success) {
        navigate("/success");
      } else {
        toast.error("Failed to record vote. You may have already voted.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!voteData) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(var(--primary)/0.06),transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-card/80 backdrop-blur-xl border border-border rounded-2xl p-8 card-glow text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 mb-6"
          >
            <Phone className="w-8 h-8 text-primary" />
          </motion.div>

          <h2 className="text-2xl font-bold text-foreground mb-2">
            OTP Verification
          </h2>
          <p className="text-muted-foreground mb-1">
            Enter the 4-digit OTP sent to
          </p>
          <p className="text-primary font-semibold mb-8">
            {voteData.voter.phone.length >= 10 
              ? voteData.voter.phone.replace(/(\d{2})\d+(\d{2})/, "$1******$2")
              : voteData.voter.phone.length > 4
                ? voteData.voter.phone.replace(/(\d{2})\d+(\d{1})/, "$1***$2")
                : voteData.voter.phone
            }
          </p>

          <div className="flex justify-center mb-8">
            <InputOTP maxLength={4} value={otp} onChange={setOtp}>
              <InputOTPGroup>
                <InputOTPSlot index={0} className="w-14 h-14 text-xl bg-secondary border-border text-foreground" />
                <InputOTPSlot index={1} className="w-14 h-14 text-xl bg-secondary border-border text-foreground" />
                <InputOTPSlot index={2} className="w-14 h-14 text-xl bg-secondary border-border text-foreground" />
                <InputOTPSlot index={3} className="w-14 h-14 text-xl bg-secondary border-border text-foreground" />
              </InputOTPGroup>
            </InputOTP>
          </div>

          <Button
            onClick={handleVerify}
            disabled={otp.length < 4 || loading}
            className="w-full h-12 text-base font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <ShieldCheck className="w-5 h-5 mr-2" />
            {loading ? "Submitting..." : "Verify & Submit Vote"}
          </Button>

          <p className="text-xs text-muted-foreground mt-4">
            Check the notification toast for your demo OTP
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default OtpVerify;
