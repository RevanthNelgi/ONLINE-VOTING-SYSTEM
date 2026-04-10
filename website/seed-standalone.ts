/// <reference types="node" />
import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, addDoc, Timestamp } from "firebase/firestore";

// Config hardcoded from .env
const firebaseConfig = {
  apiKey: "AIzaSyC1uFxc7PaCDnVKzl5ABlwYPdQz81aA7ZY",
  authDomain: "online-voting-system-b60c5.firebaseapp.com",
  projectId: "online-voting-system-b60c5",
  storageBucket: "online-voting-system-b60c5.firebasestorage.app",
  messagingSenderId: "1004750573176",
  appId: "1:1004750573176:web:17415f404297c01254278d",
  measurementId: "G-VDNWT1HHG0"
};

// CHANGE THIS TO YOUR DATABASE ID IF YOU DID NOT USE (default)
// If you used "online-voting-system", change this value.
const DATABASE_ID = "(default)";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, DATABASE_ID);

const mentor1 = "Ms.J. Jyothi Bai";
const mentor2 = "Dr.B.Srinivas";
const mentor3 = "Ms.V.Shiva Pavani";

const students = [
  // Mentor 1 students
  { roll_no: '24R01A66J2', name: 'VAISHNAVI', mentor: mentor1 },
  { roll_no: '24R01A66J4', name: 'HARSHA ', mentor: mentor1 },
  { roll_no: '24R01A66J5', name: 'MUKESH ', mentor: mentor1 },
  { roll_no: '24R01A66J6', name: 'NAVADEEP ', mentor: mentor1 },
  { roll_no: '24R01A66J7', name: 'JASWANTH ', mentor: mentor1 },
  { roll_no: '24R01A66J8', name: 'DINESH ', mentor: mentor1 },
  { roll_no: '24R01A66J9', name: 'VENKAT ', mentor: mentor1 },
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
  { roll_no: '24R01A66U1', name: 'VARSHINI GRANDALA', mentor: mentor3 }
];

async function seed() {
  console.log(`Starting seed with database ID: ${DATABASE_ID}...`);

  // Seed Students
  for (const s of students) {
    await setDoc(doc(db, "registered_students", s.roll_no), {
      roll_no: s.roll_no,
      name: s.name,
      mentor: s.mentor,
      phone: "",
      created_at: Timestamp.now()
    });
    console.log(`Seeded student: ${s.roll_no} (Mentor: ${s.mentor})`);
  }

  // Seed Admin
  await setDoc(doc(db, "admins", "admin"), {
    username: "admin",
    password: "admin123",
    created_at: Timestamp.now()
  });
  console.log("Seeded default admin (admin/admin123)");

  // Seed Sample Election
  const electionRef = await addDoc(collection(db, "elections"), {
    title: "Student Council Election 2026",
    start_time: Timestamp.now(),
    end_time: Timestamp.fromDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
    is_active: true,
    created_at: Timestamp.now()
  });
  console.log(`Seeded sample election with ID: ${electionRef.id}`);

  console.log("Seed complete!");
}
seed().catch(err => {
  console.error("Seed error:", err);
  process.exit(1);
});

