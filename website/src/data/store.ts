import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  setDoc,
  orderBy,
  limit,
  Timestamp,
  serverTimestamp
} from "firebase/firestore";
import { toast } from "sonner";

export interface Admin {
  username: string;
}

export interface Student {
  rollNo: string;
  name: string;
  phone?: string;
}

export interface Election {
  id: string;
  title: string;
  startTime: string; // ISO String for UI compatibility
  endTime: string;   // ISO String for UI compatibility
  isActive: boolean;
}

export interface Candidate {
  id: string;
  electionId: string;
  name: string;
  post: string;
  manifesto: string;
}

export interface VoteRecord {
  id: string;
  electionId: string;
  candidateId: string;
  studentRollNo: string;
  timestamp: string;
}

// Helper to convert Firestore Timestamp to ISO string
const toISO = (ts: any) => ts?.toDate ? ts.toDate().toISOString() : ts;

// --- API Methods (Updated for Firebase Firestore) ---

export const getElections = async (): Promise<Election[]> => {
  try {
    const q = query(collection(db, "elections"), orderBy("created_at", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title,
        startTime: toISO(data.start_time),
        endTime: toISO(data.end_time),
        isActive: data.is_active
      };
    });
  } catch (err) {
    console.error("Firestore getElections Error:", err);
    throw err;
  }
};

export const getActiveElections = async (): Promise<Election[]> => {
  try {
    const now = new Date();
    // Simplify query to avoid index requirement
    const q = query(
      collection(db, "elections"),
      where("is_active", "==", true)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs
      .map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data.title,
          startTime: toISO(data.start_time),
          endTime: toISO(data.end_time),
          isActive: data.is_active
        };
      })
      .filter(e => {
        const start = new Date(e.startTime);
        const end = new Date(e.endTime);
        return start <= now && end >= now;
      });
  } catch (err) {
    console.error("Firestore getActiveElections Error:", err);
    throw err;
  }
};

export const getCompletedElections = async (): Promise<Election[]> => {
  try {
    const now = new Date();
    // Simplify query to avoid index requirement
    const q = collection(db, "elections");
    const snapshot = await getDocs(q);

    return snapshot.docs
      .map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data.title,
          startTime: toISO(data.start_time),
          endTime: toISO(data.end_time),
          isActive: data.is_active
        };
      })
      .filter(e => {
        const end = new Date(e.endTime);
        return end < now;
      });
  } catch (err) {
    console.error("Firestore getCompletedElections Error:", err);
    throw err;
  }
};

export const getElectionById = async (id: string): Promise<Election | null> => {
  const docRef = doc(db, "elections", id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;
  const data = docSnap.data();
  return {
    id: docSnap.id,
    title: data.title,
    startTime: toISO(data.start_time),
    endTime: toISO(data.end_time),
    isActive: data.is_active
  };
};

export const getElectionWinner = async (electionId: string) => {
  const candidatesQ = query(collection(db, "candidates"), where("election_id", "==", electionId));
  const votesQ = query(collection(db, "votes"), where("election_id", "==", electionId));

  const [cSnap, vSnap] = await Promise.all([getDocs(candidatesQ), getDocs(votesQ)]);

  const candidates = cSnap.docs.map(d => ({ id: d.id, ...d.data() } as any));
  const votes = vSnap.docs.map(d => d.data());

  if (candidates.length === 0) return null;

  let winner = candidates[0];
  let maxVotes = 0;

  candidates.forEach((candidate: any) => {
    const count = votes.filter((v: any) => v.candidate_id === candidate.id).length;
    if (count > maxVotes) {
      maxVotes = count;
      winner = candidate;
    }
  });

  return maxVotes > 0 ? {
    id: winner.id as string,
    electionId: winner.election_id as string,
    name: winner.name as string,
    post: winner.post as string,
    manifesto: winner.manifesto as string,
    voteCount: maxVotes
  } : null;
};

export const createElection = async (election: Omit<Election, "id">) => {
  const docRef = await addDoc(collection(db, "elections"), {
    title: election.title,
    start_time: Timestamp.fromDate(new Date(election.startTime)),
    end_time: Timestamp.fromDate(new Date(election.endTime)),
    is_active: election.isActive,
    created_at: serverTimestamp()
  });
  return { id: docRef.id, ...election };
};

export const updateElection = async (id: string, updates: Partial<Election>) => {
  const docRef = doc(db, "elections", id);
  const up: any = {};
  if (updates.title !== undefined) up.title = updates.title;
  if (updates.startTime !== undefined) up.start_time = Timestamp.fromDate(new Date(updates.startTime));
  if (updates.endTime !== undefined) up.end_time = Timestamp.fromDate(new Date(updates.endTime));
  if (updates.isActive !== undefined) up.is_active = updates.isActive;

  await updateDoc(docRef, up);
};

export const deleteElection = async (id: string) => {
  await deleteDoc(doc(db, "elections", id));
};

export const getCandidates = async (electionId?: string): Promise<Candidate[]> => {
  let q = query(collection(db, "candidates"));
  if (electionId) {
    q = query(q, where("election_id", "==", electionId));
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      electionId: data.election_id,
      name: data.name,
      post: data.post,
      manifesto: data.manifesto
    };
  });
};

export const addCandidate = async (candidate: Omit<Candidate, "id">) => {
  const docRef = await addDoc(collection(db, "candidates"), {
    election_id: candidate.electionId,
    name: candidate.name,
    post: candidate.post,
    manifesto: candidate.manifesto,
    created_at: serverTimestamp()
  });
  return { id: docRef.id, ...candidate };
};

export const deleteCandidate = async (id: string) => {
  await deleteDoc(doc(db, "candidates", id));
};

export const getStudents = async (): Promise<Student[]> => {
  const snapshot = await getDocs(collection(db, "registered_students"));
  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      rollNo: data.roll_no,
      name: data.name,
      phone: data.phone
    };
  });
};

export const addStudent = async (student: Student) => {
  await setDoc(doc(db, "registered_students", student.rollNo.toUpperCase()), {
    roll_no: student.rollNo.toUpperCase(),
    name: student.name,
    phone: student.phone || "",
    created_at: serverTimestamp()
  });
};

export const checkStudentRegistered = async (rollNo: string, name: string): Promise<Student | null> => {
  try {
    // Try direct lookup first (normalized)
    const docRef = doc(db, "registered_students", rollNo.toUpperCase());
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      if (data.name.toLowerCase() === name.toLowerCase()) {
        return {
          rollNo: data.roll_no,
          name: data.name,
          phone: data.phone
        };
      }
    }

    // Fallback to query
    const q = query(
      collection(db, "registered_students"),
      where("roll_no", "==", rollNo.toUpperCase())
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const data = snapshot.docs[0].data();
    if (data.name.toLowerCase() === name.toLowerCase()) {
      return {
        rollNo: data.roll_no,
        name: data.name,
        phone: data.phone
      };
    }
    return null;
  } catch (err) {
    console.error("Firestore checkStudentRegistered Error:", err);
    throw err;
  }
};

export const getVotes = async (): Promise<VoteRecord[]> => {
  const snapshot = await getDocs(collection(db, "votes"));
  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      electionId: data.election_id,
      candidateId: data.candidate_id,
      studentRollNo: data.roll_no,
      timestamp: toISO(data.created_at)
    };
  });
};

export const castVote = async (electionId: string, candidateId: string, studentRollNo: string) => {
  // Use a composite document ID to ensure uniqueness: electionId_rollNo
  const docId = `${electionId}_${studentRollNo.toUpperCase()}`;
  const voteRef = doc(db, "votes", docId);
  const voteSnap = await getDoc(voteRef);

  if (voteSnap.exists()) {
    throw new Error("Already voted in this election");
  }

  await setDoc(voteRef, {
    election_id: electionId,
    candidate_id: candidateId,
    roll_no: studentRollNo.toUpperCase(),
    created_at: serverTimestamp()
  });
};

export const hasVotedInElection = async (electionId: string, studentRollNo: string): Promise<boolean> => {
  const docId = `${electionId}_${studentRollNo.toUpperCase()}`;
  const voteRef = doc(db, "votes", docId);
  const voteSnap = await getDoc(voteRef);
  return voteSnap.exists();
};

export const verifyAdmin = async (username: string, password: string): Promise<boolean> => {
  // --- Development Fallback ---
  if (username === "admin" && password === "admin123") {
    return true;
  }

  try {
    const q = query(
      collection(db, "admins"),
      where("username", "==", username),
      where("password", "==", password),
      limit(1)
    );
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (err: any) {
    console.error("Admin verification error:", err);
    toast.error(`Database Error: ${err.message}`);
    return false;
  }
};

export const generateBackendOTP = async (rollNo: string): Promise<string> => {
  const code = String(Math.floor(1000 + Math.random() * 9000));
  const expiresAt = Timestamp.fromDate(new Date(Date.now() + 10 * 60 * 1000));

  await addDoc(collection(db, "otps"), {
    roll_no: rollNo.toUpperCase(),
    otp_code: code,
    expires_at: expiresAt,
    is_used: false,
    created_at: serverTimestamp()
  });

  return code;
};

export const verifyBackendOTP = async (rollNo: string, code: string): Promise<boolean> => {
  try {
    const now = new Date();
    // Simplified query to avoid index requirement
    const q = query(
      collection(db, "otps"),
      where("roll_no", "==", rollNo.toUpperCase()),
      where("otp_code", "==", code),
      where("is_used", "==", false)
    );

    const snapshot = await getDocs(q);
    if (snapshot.empty) return false;

    // Filter by expiration in-memory
    const validOtps = snapshot.docs.filter(doc => {
      const data = doc.data();
      return toISO(data.expires_at) >= now.toISOString();
    });

    if (validOtps.length === 0) return false;

    // Use the most recent one if multiple (though unlikely with these filters)
    const otpDoc = validOtps[0];
    await updateDoc(otpDoc.ref, { is_used: true });

    return true;
  } catch (err) {
    console.error("verifyBackendOTP Error:", err);
    return false;
  }
};

export const seedDatabase = async () => {
  const mentor1 = "Ms.J. Jyothi Bai";
  const mentor2 = "Dr.B.Srinivas";
  const mentor3 = "Ms.V.Shiva Pavani";

  const studentsRaw = [
    // Mentor 1 students
    { roll_no: '24R01A66J2', name: 'VAISHNAVI SERI', mentor: mentor1 },
    { roll_no: '24R01A66J4', name: 'HARSHA PRANEETH SIGIREDDI', mentor: mentor1 },
    { roll_no: '24R01A66J5', name: 'MUKESH REDDY SINGAM', mentor: mentor1 },
    { roll_no: '24R01A66J6', name: 'NAVADEEP SUTHARI', mentor: mentor1 },
    { roll_no: '24R01A66J7', name: 'JASWANTH REDDY TUNTAPURAM', mentor: mentor1 },
    { roll_no: '24R01A66J8', name: 'DINESH KUMAR VADLA', mentor: mentor1 },
    { roll_no: '24R01A66J9', name: 'VENKAT KOUSHIK VALLEPU', mentor: mentor1 },
    { roll_no: '24R01A66K1', name: 'VINEEL VISLAVATH', mentor: mentor1 },
    { roll_no: '24R01A66K2', name: 'SIRI TEJASWINI YADOJU', mentor: mentor1 },
    { roll_no: '24R01A66K3', name: 'SOWMYA ALETI', mentor: mentor1 },
    { roll_no: '24R01A66K5', name: 'ANUKRUTI PATIL', mentor: mentor1 },
    { roll_no: '24R01A66K6', name: 'SRINITHYA BANDI', mentor: mentor1 },
    { roll_no: '24R01A66K7', name: 'DEEKSHITH NAIK BANOTHU', mentor: mentor1 },
    { roll_no: '24R01A66K8', name: 'MANIKANTA REDDY BATTU', mentor: mentor1 },
    { roll_no: '24R01A66K9', name: 'RAHUL BODHAS', mentor: mentor1 },
    { roll_no: '24R01A66L1', name: 'SANTHOSH REDDY CHANDHUPATLA', mentor: mentor1 },
    { roll_no: '24R01A66L2', name: 'SANJAY CHAPALA', mentor: mentor1 },
    { roll_no: '24R01A66L4', name: 'VARUN SAI DONTHULA', mentor: mentor1 },
    { roll_no: '24R01A66L5', name: 'HARINI GADDAM', mentor: mentor1 },
    { roll_no: '24R01A66L6', name: 'SHARUN REDDY GANGASARAM', mentor: mentor1 },
    { roll_no: '24R01A66L7', name: 'MAHESH GATTEPALLY', mentor: mentor1 },
    { roll_no: '24R01A66L8', name: 'CHANDU GILLALA', mentor: mentor1 },
    { roll_no: '24R01A66L9', name: 'PAVANI INDRAKANTI', mentor: mentor1 },

    // Mentor 2 students
    { roll_no: '24R01A66M0', name: 'AKSHAYA JILLA', mentor: mentor2 },
    { roll_no: '24R01A66M1', name: 'SHIVA VIVEK KADARI', mentor: mentor2 },
    { roll_no: '24R01A66M2', name: 'SIDDU KADURU', mentor: mentor2 },
    { roll_no: '24R01A66M3', name: 'S S SAI SIDDARTHA KANDALA', mentor: mentor2 },
    { roll_no: '24R01A66M5', name: 'HARSHADEEP KATPALLI', mentor: mentor2 },
    { roll_no: '24R01A66M7', name: 'SRISHANTH GOUD KOYADA', mentor: mentor2 },
    { roll_no: '24R01A66M8', name: 'HARSHITHA M', mentor: mentor2 },
    { roll_no: '24R01A66M9', name: 'M SANDEEPKUMAR REDDY MANDIPETA', mentor: mentor2 },
    { roll_no: '24R01A66N0', name: 'SRILEKHA MAMIDALA', mentor: mentor2 },
    { roll_no: '24R01A66N2', name: 'KARTHIK REDDY MEKALA', mentor: mentor2 },
    { roll_no: '24R01A66N3', name: 'CHANDANA MUPPAVARAM', mentor: mentor2 },
    { roll_no: '24R01A66N4', name: 'NAGA RAJESH GALLA', mentor: mentor2 },
    { roll_no: '24R01A66N5', name: 'AKSHAY PAUL NAGATHOTA', mentor: mentor2 },
    { roll_no: '24R01A66N7', name: 'REVANTH NELGI', mentor: mentor2 },
    { roll_no: '24R01A66N8', name: 'OM JHA', mentor: mentor2 },
    { roll_no: '24R01A66P0', name: 'SAI VISHNU PARAMSETTI', mentor: mentor2 },
    { roll_no: '24R01A66P1', name: 'SAI AKANKSHA PARGI', mentor: mentor2 },
    { roll_no: '24R01A66P2', name: 'SANDEEP PASHAM', mentor: mentor2 },
    { roll_no: '24R01A66P3', name: 'LAKSHMI PRASANNA PASUPULETI', mentor: mentor2 },
    { roll_no: '24R01A66P5', name: 'KEERTHI PENDYALA', mentor: mentor2 },
    { roll_no: '24R01A66P7', name: 'ANKITHA PULLAGURLA', mentor: mentor2 },
    { roll_no: '24R01A66P8', name: 'VINAY KUMAR RADANDLA', mentor: mentor2 },
    { roll_no: '24R01A66P9', name: 'ROHAN HARSHA RAMANCHA', mentor: mentor2 },

    // Mentor 3 students
    { roll_no: '24R01A66Q0', name: 'SHIVA RAMATENKI', mentor: mentor3 },
    { roll_no: '24R01A66Q1', name: 'HEMANTH RANGIRI', mentor: mentor3 },
    { roll_no: '24R01A66Q2', name: 'SAI HARSHIKA RATHOD', mentor: mentor3 },
    { roll_no: '24R01A66Q3', name: 'VENKATA RHUTHVICK RAVULA', mentor: mentor3 },
    { roll_no: '24R01A66Q4', name: 'SAMATHA SAJUANAPALLY', mentor: mentor3 },
    { roll_no: '24R01A66Q5', name: 'SAI CHAITANYA SAMBHARU', mentor: mentor3 },
    { roll_no: '24R01A66Q7', name: 'AMMULI SHAGANTI', mentor: mentor3 },
    { roll_no: '24R01A66Q8', name: 'VASANTH SHANAGONDA', mentor: mentor3 },
    { roll_no: '24R01A66Q9', name: 'SAI CHANDRA SIDDAMSHETTY', mentor: mentor3 },
    { roll_no: '24R01A66R0', name: 'ABHINAY SRIRAM', mentor: mentor3 },
    { roll_no: '24R01A66R1', name: 'SUJITH KUMAR SURA', mentor: mentor3 },
    { roll_no: '24R01A66R2', name: 'PRABHAS THUNGANI', mentor: mentor3 },
    { roll_no: '24R01A66R4', name: 'GNANESHWAR VEMULA', mentor: mentor3 },
    { roll_no: '24R01A66R5', name: 'MANOHAR WADDAWAR', mentor: mentor3 },
    { roll_no: '24R01A66R8', name: 'JAYA KIRAN ALLA', mentor: mentor3 },
    { roll_no: '24R01A66R9', name: 'RASHMITHA B', mentor: mentor3 },
    { roll_no: '24R01A66T0', name: 'VIKRAM BADAVATH', mentor: mentor3 },
    { roll_no: '24R01A66T3', name: 'HARINI BHUKYA', mentor: mentor3 },
    { roll_no: '24R01A66T4', name: 'NAVADEEP BOREM', mentor: mentor3 },
    { roll_no: '24R01A66T5', name: 'CHERAN RAO CHELIKANI', mentor: mentor3 },
    { roll_no: '24R01A66T8', name: 'RAHUL CHITTEM', mentor: mentor3 },
    { roll_no: '24R01A66T9', name: 'LITHIK REDDY GANKIDI', mentor: mentor3 },
    { roll_no: '24R01A66U0', name: 'NAVEEN KUMAR GOKA', mentor: mentor3 },
    { roll_no: '24R01A66U1', name: 'VARSHINI GRANDALA', mentor: mentor3 },
    { roll_no: '24R01A05EW', name: 'PRADEEP', mentor: mentor3 },
    { roll_no: '25R05A0503', name: 'HARSHITH', mentor: mentor3 }
  ];

  try {
    for (const s of studentsRaw) {
      await setDoc(doc(db, "registered_students", s.roll_no), {
        roll_no: s.roll_no,
        name: s.name,
        mentor: s.mentor, // Use the mentor field
        phone: "",
        created_at: serverTimestamp()
      });
    }

    await setDoc(doc(db, "admins", "admin"), {
      username: "admin",
      password: "admin123",
      created_at: serverTimestamp()
    });

    await addDoc(collection(db, "elections"), {
      title: "Student Council Election 2026",
      start_time: serverTimestamp(),
      end_time: Timestamp.fromDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
      is_active: true,
      created_at: serverTimestamp()
    });

    toast.success("Successfully Registered Students!");
  } catch (err: any) {
    console.error("Seeding Error:", err);
    toast.error(`Seeding Failed: ${err.message}`);
  }
};
