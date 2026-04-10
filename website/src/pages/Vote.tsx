import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { type Student, type Candidate, type Election, getActiveElections, getCompletedElections, getElectionWinner, getCandidates, hasVotedInElection, castVote } from "@/data/store";
import { Button } from "@/components/ui/button";
import { Check, Info, Trophy, PartyPopper, Vote as VoteIcon } from "lucide-react";
import { toast } from "sonner";
import confetti from "canvas-confetti";

const Vote = () => {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [voter, setVoter] = useState<Student | null>(null);
  const [elections, setElections] = useState<Election[]>([]);
  const [completedElections, setCompletedElections] = useState<Election[]>([]);
  const [electionWinners, setElectionWinners] = useState<Record<string, any>>({});
  const [activeElection, setActiveElection] = useState<Election | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();

  const loadInitialData = async (student: Student) => {
    setLoading(true);
    try {
      const [activeList, completedList] = await Promise.all([
        getActiveElections(),
        getCompletedElections()
      ]);
      
      setElections(activeList);
      setCompletedElections(completedList);
      
      // Fetch winners for completed elections
      const winners: Record<string, any> = {};
      await Promise.all(completedList.map(async (elec) => {
        winners[elec.id] = await getElectionWinner(elec.id);
      }));
      setElectionWinners(winners);

      if (activeList.length > 0) {
        await handleSelectElection(activeList[0], student.rollNo);
      }
    } catch (error) {
      console.error("Error loading vote data:", error);
      toast.error("Failed to load election data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const stored = sessionStorage.getItem("voter");
    if (!stored) {
      navigate("/");
      return;
    }
    const student = JSON.parse(stored);
    setVoter(student);
    loadInitialData(student);
  }, [navigate]);

  useEffect(() => {
    if (completedElections.length > 0) {
      const duration = 5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        // since particles fall down, start a bit higher than random
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);
    }
  }, [completedElections]);

  const handleSelectElection = async (election: Election, rollNo: string) => {
    setActiveElection(election);
    try {
      const [candidatesData, votedStatus] = await Promise.all([
        getCandidates(election.id),
        hasVotedInElection(election.id, rollNo)
      ]);
      setCandidates(candidatesData);
      setHasVoted(votedStatus);
      setSelectedCandidateId(null);
    } catch (error) {
      console.error("Error selecting election:", error);
    }
  };

  const handleVote = () => {
    if (!selectedCandidateId || !voter || !activeElection) {
      toast.error("Please select a candidate to vote!");
      return;
    }

    const candidate = candidates.find(c => c.id === selectedCandidateId);

    // Prepare vote payload for OTP verification
    sessionStorage.setItem("voteData", JSON.stringify({
      voter,
      candidate,
      electionId: activeElection.id,
      timestamp: new Date().toISOString()
    }));

    navigate("/otp");
  };

  if (!voter || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 relative overflow-hidden bg-background">
      <div className="relative z-10 max-w-5xl mx-auto">
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
        >
          <p className="text-primary font-medium mb-1">Welcome, {voter.name}</p>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Campus Vote
          </h1>
          <Button variant="link" size="sm" onClick={() => { sessionStorage.removeItem("voter"); navigate("/"); }}>
            Logout
          </Button>
        </motion.div>

        <main className="space-y-12">
          {/* Completed Elections / Results section */}
          {completedElections.length > 0 && (
            <motion.section 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                  <PartyPopper className="w-6 h-6 text-purple-500" />
                </div>
                <h2 className="text-3xl font-black tracking-tight">Past Election Results</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {completedElections.map(elec => {
                  const winner = electionWinners[elec.id];
                  return (
                    <motion.div 
                      key={elec.id} 
                      whileHover={{ scale: 1.05 }}
                      className="bg-card/40 backdrop-blur-md p-8 rounded-[2rem] border-2 border-primary/30 relative overflow-hidden shadow-2xl shadow-primary/10"
                    >
                      {/* Festive background elements */}
                      <div className="absolute -top-10 -right-10 opacity-10">
                        <Trophy className="w-40 h-40 text-primary rotate-12" />
                      </div>
                      <div className="absolute -bottom-10 -left-10 opacity-5">
                        <PartyPopper className="w-32 h-32 text-purple-500 -rotate-12" />
                      </div>

                      {/* Floating "Balloons" simulation with framer-motion */}
                      <div className="absolute inset-0 pointer-events-none">
                        {[1, 2, 3].map((i) => (
                          <motion.div
                            key={i}
                            className={`absolute w-4 h-6 rounded-full ${i === 1 ? 'bg-red-400' : i === 2 ? 'bg-blue-400' : 'bg-yellow-400'}`}
                            animate={{
                              y: [-20, -120],
                              x: [Math.random() * 20, Math.random() * -20],
                              opacity: [0, 1, 0]
                            }}
                            transition={{
                              duration: 3 + i,
                              repeat: Infinity,
                              delay: i * 2,
                              ease: "easeOut"
                            }}
                            style={{ 
                              left: `${20 + i * 20}%`,
                              bottom: '-20px'
                            }}
                          />
                        ))}
                      </div>

                      <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                          Final Result
                        </div>
                        <h3 className="text-xl font-bold mb-6 text-foreground">{elec.title}</h3>
                        
                        {winner ? (
                          <div className="space-y-4">
                            <div className="flex items-center gap-4">
                              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
                                <Trophy className="w-10 h-10 text-white" />
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground uppercase font-black tracking-tight mb-1">Elected Winner</p>
                                <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">
                                  {winner.name}
                                </p>
                              </div>
                            </div>
                            <div className="p-4 rounded-xl bg-secondary/30 border border-border/50">
                              <p className="text-sm font-semibold">{winner.post}</p>
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-1 italic">"{winner.manifesto}"</p>
                            </div>
                            <div className="pt-2">
                               <p className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
                                 <Check className="w-3 h-3 text-emerald-500" /> This candidate won by popular majority
                               </p>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-4 bg-secondary/20 rounded-xl border border-dashed border-border">
                             <p className="text-muted-foreground italic text-sm">No votes were recorded for this election.</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* Active Elections section */}
          <section>
            <div className="flex items-center gap-2 mb-6">
              <VoteIcon className="w-6 h-6 text-emerald-500" />
              <h2 className="text-2xl font-bold">Active Elections</h2>
            </div>
            
            {elections.length === 0 ? (
              <div className="text-center p-12 bg-card rounded-2xl border border-border">
                <Info className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-xl font-semibold">No active elections</h2>
                <p className="text-muted-foreground mt-2">There are currently no active elections to vote in.</p>
              </div>
            ) : (
              <>
                {/* Election Selector if multiple exist */}
                {elections.length > 1 && (
                    <div className="flex gap-2 justify-center mb-8 flex-wrap">
                      {elections.map(e => (
                        <Button 
                          key={e.id}
                          variant={activeElection?.id === e.id ? "default" : "outline"}
                          onClick={() => handleSelectElection(e, voter.rollNo)}
                        >
                          {e.title}
                        </Button>
                      ))}
                    </div>
                )}

                {activeElection && (
                    <div className="mb-8 p-6 bg-card/30 rounded-3xl border border-border/50">
                      <h2 className="text-2xl font-bold text-center mb-2">{activeElection.title}</h2>
                      <div className="flex flex-col items-center gap-1 mb-8 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-emerald-500/80">Starts:</span>
                          <span>{new Date(activeElection.startTime).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-red-500/80">Ends:</span>
                          <span>{new Date(activeElection.endTime).toLocaleString()}</span>
                        </div>
                      </div>
                      
                      {hasVoted ? (
                        <div className="text-center p-8 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                            <Check className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-emerald-600 dark:text-emerald-400">You've already voted!</h3>
                            <p className="text-muted-foreground mt-2">Your vote for this election has been securely recorded.</p>
                        </div>
                      ) : candidates.length === 0 ? (
                        <div className="text-center p-8 text-muted-foreground bg-card rounded-2xl border border-border">
                          No candidates have registered for this election yet.
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                            {candidates.map((candidate) => (
                              <CandidateCard
                                key={candidate.id}
                                candidate={candidate}
                                isSelected={selectedCandidateId === candidate.id}
                                onSelect={() => setSelectedCandidateId(candidate.id)}
                              />
                            ))}
                          </div>

                          <motion.div
                            className="text-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            <AnimatePresence>
                                {selectedCandidateId && (
                                    <motion.div
                                      initial={{ opacity: 0, scale: 0.9 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.9 }}
                                    >
                                      <Button
                                        onClick={handleVote}
                                        className="h-14 px-12 text-lg font-bold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-lg"
                                      >
                                        Confirm Vote
                                      </Button>
                                      <p className="text-sm text-muted-foreground mt-3">
                                        You are voting for <span className="text-foreground font-medium">{candidates.find(c => c.id === selectedCandidateId)?.name}</span>
                                      </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                          </motion.div>
                        </>
                      )}
                    </div>
                )}
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

const CandidateCard = ({
  candidate,
  isSelected,
  onSelect,
}: {
  candidate: Candidate;
  isSelected: boolean;
  onSelect: () => void;
}) => {
  return (
    <motion.div
      onClick={onSelect}
      className={`relative cursor-pointer group rounded-2xl border-2 transition-all duration-300 overflow-hidden ${
        isSelected
          ? "border-primary bg-card/80 scale-[1.02]"
          : "border-border bg-card/40 hover:border-primary/40 hover:bg-card/60"
      }`}
    >
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
           <div>
              <h3 className="text-xl font-bold text-foreground">{candidate.name}</h3>
              <p className="text-primary font-semibold text-sm">{candidate.post}</p>
           </div>
           {isSelected && (
              <div className="w-8 h-8 flex-shrink-0 rounded-full bg-primary flex items-center justify-center">
                <Check className="w-5 h-5 text-primary-foreground" />
              </div>
           )}
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          "{candidate.manifesto}"
        </p>
      </div>
    </motion.div>
  );
};

export default Vote;
