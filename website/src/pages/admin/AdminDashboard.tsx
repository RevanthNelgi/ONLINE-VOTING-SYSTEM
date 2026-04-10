import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { LogOut, BarChart3, Users, LayoutList, ShieldCheck } from "lucide-react";
import {
  getElections,
  createElection,
  updateElection,
  deleteElection,
  getCandidates,
  addCandidate,
  deleteCandidate,
  getVotes,
  getStudents,
  getElectionWinner,
  getCompletedElections,
  type Election,
  type Candidate
} from "@/data/store";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import confetti from "canvas-confetti";
import { Trophy, PartyPopper } from "lucide-react";

// --- Sub Components ---

const ElectionsTab = ({ elections, reload }: { elections: Election[], reload: () => void }) => {
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const handleCreate = async () => {
    if (!title || !startTime || !endTime) {
      toast.error("Please fill all fields.");
      return;
    }

    try {
      if (!title.trim()) {
        toast.error("Please enter an election title.");
        return;
      }

      const start = new Date(startTime);
      const end = new Date(endTime);

      if (isNaN(start.getTime())) {
        toast.error("Invalid Start Date. Please select a full date and time.");
        return;
      }

      if (isNaN(end.getTime())) {
        toast.error("Invalid End Date. Please select a full date and time.");
        return;
      }

      if (start >= end) {
        toast.error("Election must end AFTER it starts.");
        return;
      }

      // Final safety check: must be a valid ISO string and not too far in the past/future nonsense
      if (start.getFullYear() < 2024 || end.getFullYear() > 2100) {
        toast.error("Date year seems incorrect. Please use the current year.");
        return;
      }

      await createElection({
        title: title.trim(),
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        isActive: true
      });
      toast.success("Election Created!");
      setTitle(""); setStartTime(""); setEndTime("");
      reload();
    } catch (error) {
      console.error("Error creating election:", error);
      toast.error("Election could not be created.");
    }
  };

  const toggleStatus = async (id: string, currentStatus: boolean) => {
    await updateElection(id, { isActive: !currentStatus });
    reload();
  };

  return (
    <div className="space-y-6">
      <div className="bg-card p-6 rounded-xl border border-border">
        <h3 className="text-xl font-semibold mb-4 text-emerald-400">Create New Election</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input placeholder="Election Title" value={title} onChange={e => setTitle(e.target.value)} />
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-muted-foreground uppercase font-bold px-1">Start Date</label>
            <Input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-muted-foreground uppercase font-bold px-1">End Date</label>
            <Input type="datetime-local" value={endTime} onChange={e => setEndTime(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Button onClick={handleCreate} className="w-full">Create</Button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {elections.map((elec) => (
          <div key={elec.id} className="bg-card p-4 rounded-xl border border-border flex justify-between items-center">
            <div>
              <h4 className="font-bold text-lg">{elec.title}</h4>
              <p className="text-sm text-muted-foreground">
                Start: {new Date(elec.startTime).toLocaleString()} <br/>
                End: {new Date(elec.endTime).toLocaleString()}
              </p>
            </div>
            <div className="flex gap-2">
              {(() => {
                const now = new Date();
                const isEnded = new Date(elec.endTime) < now;
                if (isEnded) return <span className="px-3 py-1 rounded-full text-xs flex items-center bg-purple-500/20 text-purple-400 font-bold border border-purple-500/30">Completed</span>;
                return (
                  <span className={`px-3 py-1 rounded-full text-xs flex items-center ${elec.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                    {elec.isActive ? "Active" : "Inactive"}
                  </span>
                );
              })()}
              <Button variant="outline" size="sm" onClick={() => toggleStatus(elec.id, elec.isActive)}>
                Toggle Status
              </Button>
              <Button variant="destructive" size="sm" onClick={() => { deleteElection(elec.id); reload(); }}>
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CandidatesTab = ({ elections, candidates, reload }: { elections: Election[], candidates: Candidate[], reload: () => void }) => {
  const [electionId, setElectionId] = useState("");
  const [name, setName] = useState("");
  const [post, setPost] = useState("");
  const [manifesto, setManifesto] = useState("");

  const handleAdd = async () => {
    if (!electionId || !name || !post) return toast.error("Missing fields.");
    await addCandidate({ electionId, name, post, manifesto });
    toast.success("Candidate added!");
    setName(""); setPost(""); setManifesto("");
    reload();
  };

  return (
    <div className="space-y-6">
       <div className="bg-card p-6 rounded-xl border border-border">
        <h3 className="text-xl font-semibold mb-4 text-blue-400">Add Candidate</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <select 
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={electionId} 
            onChange={e => setElectionId(e.target.value)}
          >
            <option value="">Select Election...</option>
            {elections.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
          <Input placeholder="Candidate Name" value={name} onChange={e => setName(e.target.value)} />
          <Input placeholder="Post/Party Name" value={post} onChange={e => setPost(e.target.value)} />
          <Input placeholder="Manifesto Snippet" value={manifesto} onChange={e => setManifesto(e.target.value)} />
          <Button onClick={handleAdd} className="md:col-span-2">Add Candidate</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
         {candidates.map(c => (
           <div key={c.id} className="bg-card p-4 rounded-xl border border-border">
             <div className="flex justify-between">
                <div>
                  <h4 className="font-bold text-lg">{c.name}</h4>
                  <p className="text-sm text-muted-foreground">{c.post}</p>
                  <p className="text-xs text-muted-foreground mt-2 truncate">Election: {elections.find(e => e.id === c.electionId)?.title}</p>
                </div>
                <Button variant="destructive" size="sm" onClick={() => { deleteCandidate(c.id); reload(); }}>Delete</Button>
             </div>
           </div>
         ))}
      </div>
    </div>
  );
};

const ResultsTab = ({ elections, candidates }: { elections: Election[], candidates: Candidate[] }) => {
  const [selectedElection, setSelectedElection] = useState("");
  const [votes, setVotes] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [winner, setWinner] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const loadResults = async () => {
    if (!selectedElection) return;
    setLoading(true);
    try {
      const [vData, sData, wData] = await Promise.all([
        getVotes(),
        getStudents(),
        getElectionWinner(selectedElection)
      ]);
      setVotes(vData);
      setStudents(sData);
      setWinner(wData);
    } catch (error) {
      console.error("Error loading results:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResults();
  }, [selectedElection]);

  useEffect(() => {
    if (selectedElection && winner) {
      const elec = elections.find(e => e.id === selectedElection);
      if (elec && new Date(elec.endTime) < new Date()) {
        const end = Date.now() + (3 * 1000);
        const colors = ['#8B5CF6', '#D946EF', '#F97316', '#10B981'];

        (function frame() {
          confetti({
            particleCount: 3,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: colors
          });
          confetti({
            particleCount: 3,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: colors
          });

          if (Date.now() < end) {
            requestAnimationFrame(frame);
          }
        }());
        
        toast.info(`Election Results are Final!`, {
          description: winner ? `Congratulations to ${winner.name}!` : "No winner calculated.",
          duration: 5000,
        });
      }
    }
  }, [selectedElection, elections, winner]);

  const handleExport = () => {
    if (!selectedElection) return toast.error("Select an election first.");
    const electionVotes = votes.filter(v => v.electionId === selectedElection);
    
    // Create CSV content
    let csv = "Vote ID,Student Roll No,Student Name,Candidate ID,Candidate Name,Timestamp\n";
    electionVotes.forEach(v => {
      const student = students.find(s => s.rollNo === v.studentRollNo);
      const candidate = candidates.find(c => c.id === v.candidateId);
      csv += `${v.id},${v.studentRollNo},${student?.name || "Unknown"},${v.candidateId},${candidate?.name || "Unknown"},${v.timestamp}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `election_results_${selectedElection}.csv`;
    link.click();
  };

  const getVoteCount = (candidateId: string) => votes.filter(v => v.candidateId === candidateId).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center mb-6">
        <select 
            className="flex h-10 w-full max-w-sm rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={selectedElection} 
            onChange={e => setSelectedElection(e.target.value)}
          >
            <option value="">Select Election to View Results...</option>
            {elections.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
        </select>
        <div className="flex gap-2">
          <Button onClick={handleExport} disabled={!selectedElection} variant="secondary">Export to CSV</Button>
          {selectedElection && elections.find(e => e.id === selectedElection && new Date(e.endTime) < new Date()) && (
            <div className="flex items-center gap-2 px-3 py-1 bg-purple-500/10 text-purple-400 rounded-full text-xs font-bold border border-purple-500/20">
              <PartyPopper className="w-4 h-4" /> COMPLETED
            </div>
          )}
        </div>
      </div>

      {selectedElection && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {candidates.filter(c => c.electionId === selectedElection).map(c => {
             const count = getVoteCount(c.id);
             const isWinner = winner && winner.id === c.id;
             return (
              <motion.div 
                key={c.id} 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -5 }}
                className={`bg-card p-8 rounded-[2rem] border-2 transition-all relative overflow-hidden ${isWinner ? 'border-primary shadow-[0_20px_50px_rgba(var(--primary-rgb),0.15)] ring-4 ring-primary/5' : 'border-border'}`}
              >
                {isWinner && (
                  <>
                    <div className="absolute -top-6 -right-6 opacity-20 pointer-events-none">
                      <Trophy className="w-32 h-32 text-primary rotate-12" />
                    </div>
                    {/* Floating Balloons Animation */}
                    <div className="absolute inset-0 pointer-events-none">
                      {[1, 2, 3].map((i) => (
                        <motion.div
                          key={i}
                          className={`absolute w-3 h-5 rounded-full ${i === 1 ? 'bg-red-400' : i === 2 ? 'bg-blue-400' : 'bg-yellow-400'}`}
                          animate={{
                            y: [-10, -100],
                            x: [Math.random() * 10, Math.random() * -10],
                            opacity: [0, 1, 0]
                          }}
                          transition={{
                            duration: 4 + i,
                            repeat: Infinity,
                            delay: i * 1.5,
                            ease: "easeOut"
                          }}
                          style={{ 
                            left: `${25 + i * 25}%`,
                            bottom: '-10px'
                          }}
                        />
                      ))}
                    </div>
                    <div className="flex justify-center mb-6 relative">
                      <div className="bg-gradient-to-br from-primary to-purple-600 p-4 rounded-2xl shadow-lg shadow-primary/30">
                        <Trophy className="w-10 h-10 text-white" />
                      </div>
                      <div className="absolute -top-2 -right-2">
                        <motion.div 
                          animate={{ scale: [1, 1.2, 1] }} 
                          transition={{ repeat: Infinity, duration: 2 }}
                          className="bg-yellow-400 text-yellow-900 text-[10px] font-black px-2 py-0.5 rounded-full"
                        >
                          WINNER
                        </motion.div>
                      </div>
                    </div>
                  </>
                )}
                <h4 className="font-black text-2xl mb-1 text-center">{c.name}</h4>
                <p className="text-muted-foreground text-center text-sm mb-6">{c.post}</p>
                <div className="flex flex-col items-center">
                  <div className={`text-5xl font-black ${isWinner ? 'text-primary' : 'text-muted-foreground'}`}>
                    {count}
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-2">Votes Cast</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};


// --- Main Component ---

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [elections, setElections] = useState<Election[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  
  console.log("AdminDashboard rendering, loading:", loading);
  const loadData = async () => {
    setLoading(true);
    try {
      const elecData = await getElections();
      const candData = await getCandidates();
      console.log("AdminDashboard loaded data:", { elecData, candData });
      setElections(elecData);
      setCandidates(candData);
    } catch (error: any) {
      console.error("Failed to load dashboard data:", error);
      toast.error("Failed to load dashboard data. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("admin");
    navigate("/admin-login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  console.log("AdminDashboard rendering UI, elections:", elections.length, "candidates:", candidates.length);

  return (
    <div className="min-h-screen bg-background border-t-4 border-purple-500">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-purple-500" />
            <h1 className="text-xl font-bold">Admin Control Center</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-red-400">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="elections" className="space-y-6">
          <TabsList className="bg-secondary/50 p-1 border border-border">
            <TabsTrigger value="elections" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">
              <LayoutList className="w-4 h-4 mr-2" /> Elections
            </TabsTrigger>
            <TabsTrigger value="candidates" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">
              <Users className="w-4 h-4 mr-2" /> Candidates
            </TabsTrigger>
            <TabsTrigger value="results" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">
              <BarChart3 className="w-4 h-4 mr-2" /> Results
            </TabsTrigger>
          </TabsList>

          <TabsContent value="elections" className="animate-in fade-in-50">
            <h2 className="text-2xl font-bold mb-4">Election Management</h2>
            <ElectionsTab elections={elections} reload={loadData} />
          </TabsContent>

          <TabsContent value="candidates" className="animate-in fade-in-50">
            <h2 className="text-2xl font-bold mb-4">Candidate Directory</h2>
            <CandidatesTab elections={elections} candidates={candidates} reload={loadData} />
          </TabsContent>

          <TabsContent value="results" className="animate-in fade-in-50">
            <h2 className="text-2xl font-bold mb-4">Live Results</h2>
            <ResultsTab elections={elections} candidates={candidates} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
