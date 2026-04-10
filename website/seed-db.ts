import { db } from "./src/lib/firebase";
import { collection, doc, setDoc, addDoc, Timestamp } from "firebase/firestore";

const students = [
  { roll_no: '24R01A66J2', name: 'VAISHNAVI SERI' },
  { roll_no: '24R01A66J4', name: 'HARSHA PRANEETH SIGIREDDI' },
  { roll_no: '24R01A66J5', name: 'MUKESH REDDY SINGAM' },
  { roll_no: '24R01A66J6', name: 'NAVADEEP SUTHARI' },
  { roll_no: '24R01A66J7', name: 'JASWANTH REDDY TUNTAPURAM' },
  { roll_no: '24R01A66J8', name: 'DINESH KUMAR VADLA' },
  { roll_no: '24R01A66J9', name: 'VENKAT KOUSHIK VALLEPU' },
  { roll_no: '24R01A66K1', name: 'VINEEL VISLAVATH' },
  { roll_no: '24R01A66K2', name: 'SIRI TEJASWINI YADOJU' },
  { roll_no: '24R01A66K3', name: 'SOWMYA ALETI' },
  { roll_no: '24R01A66K5', name: 'ANUKRUTI PATIL' },
  { roll_no: '24R01A66K6', name: 'SRINITHYA BANDI' },
  { roll_no: '24R01A66K7', name: 'DEEKSHITH NAIK BANOTHU' },
  { roll_no: '24R01A66K8', name: 'MANIKANTA REDDY BATTU' },
  { roll_no: '24R01A66K9', name: 'RAHUL BODHAS' },
  { roll_no: '24R01A66L1', name: 'SANTHOSH REDDY CHANDHUPATLA' },
  { roll_no: '24R01A66L2', name: 'SANJAY CHAPALA' },
  { roll_no: '24R01A66L4', name: 'VARUN SAI DONTHULA' },
  { roll_no: '24R01A66L5', name: 'HARINI GADDAM' },
  { roll_no: '24R01A66L6', name: 'SHARUN REDDY GANGASARAM' },
  { roll_no: '24R01A66L7', name: 'MAHESH GATTEPALLY' },
  { roll_no: '24R01A66L8', name: 'CHANDU GILLALA' },
  { roll_no: '24R01A66L9', name: 'PAVANI INDRAKANTI' },
  { roll_no: '24R01A66M0', name: 'AKSHAYA JILLA' },
  { roll_no: '24R01A66M1', name: 'SHIVA VIVEK KADARI' },
  { roll_no: '24R01A66M2', name: 'SIDDU KADURU' },
  { roll_no: '24R01A66M3', name: 'S S SAI SIDDARTHA KANDALA' },
  { roll_no: '24R01A66M5', name: 'HARSHADEEP KATPALLI' },
  { roll_no: '24R01A66M7', name: 'SRISHANTH GOUD KOYADA' },
  { roll_no: '24R01A66M8', name: 'HARSHITHA M' },
  { roll_no: '24R01A66M9', name: 'M SANDEEPKUMAR REDDY MANDIPETA' },
  { roll_no: '24R01A66N0', name: 'SRILEKHA MAMIDALA' },
  { roll_no: '24R01A66N2', name: 'KARTHIK REDDY MEKALA' },
  { roll_no: '24R01A66N3', name: 'CHANDANA MUPPAVARAM' },
  { roll_no: '24R01A66N4', name: 'NAGA RAJESH GALLA' },
  { roll_no: '24R01A66N5', name: 'AKSHAY PAUL NAGATHOTA' },
  { roll_no: '24R01A66N7', name: 'REVANTH NELGI' },
  { roll_no: '24R01A66N8', name: 'OM JHA' },
  { roll_no: '24R01A66P0', name: 'SAI VISHNU PARAMSETTI' },
  { roll_no: '24R01A66P1', name: 'SAI AKANKSHA PARGI' },
  { roll_no: '24R01A66P2', name: 'SANDEEP PASHAM' },
  { roll_no: '24R01A66P3', name: 'LAKSHMI PRASANNA PASUPULETI' },
  { roll_no: '24R01A66P5', name: 'KEERTHI PENDYALA' },
  { roll_no: '24R01A66P7', name: 'ANKITHA PULLAGURLA' },
  { roll_no: '24R01A66P8', name: 'VINAY KUMAR RADANDLA' },
  { roll_no: '24R01A66P9', name: 'ROHAN HARSHA RAMANCHA' },
  { roll_no: '24R01A66Q0', name: 'SHIVA RAMATENKI' },
  { roll_no: '24R01A66Q1', name: 'HEMANTH RANGIRI' },
  { roll_no: '24R01A66Q2', name: 'SAI HARSHIKA RATHOD' },
  { roll_no: '24R01A66Q3', name: 'VENKATA RHUTHVICK RAVULA' },
  { roll_no: '24R01A66Q4', name: 'SAMATHA SAJUANAPALLY' },
  { roll_no: '24R01A66Q5', name: 'SAI CHAITANYA SAMBHARU' },
  { roll_no: '24R01A66Q7', name: 'AMMULI SHAGANTI' },
  { roll_no: '24R01A66Q8', name: 'VASANTH SHANAGONDA' },
  { roll_no: '24R01A66Q9', name: 'SAI CHANDRA SIDDAMSHETTY' },
  { roll_no: '24R01A66R0', name: 'ABHINAY SRIRAM' },
  { roll_no: '24R01A66R1', name: 'SUJITH KUMAR SURA' },
  { roll_no: '24R01A66R2', name: 'PRABHAS THUNGANI' },
  { roll_no: '24R01A66R4', name: 'GNANESHWAR VEMULA' },
  { roll_no: '24R01A66R5', name: 'MANOHAR WADDAWAR' },
  { roll_no: '24R01A66R8', name: 'JAYA KIRAN ALLA' },
  { roll_no: '24R01A66R9', name: 'RASHMITHA B' },
  { roll_no: '24R01A66T0', name: 'VIKRAM BADAVATH' },
  { roll_no: '24R01A66T3', name: 'HARINI BHUKYA' },
  { roll_no: '24R01A66T4', name: 'NAVADEEP BOREM' },
  { roll_no: '24R01A66T5', name: 'CHERAN RAO CHELIKANI' },
  { roll_no: '24R01A66T8', name: 'RAHUL CHITTEM' },
  { roll_no: '24R01A66T9', name: 'LITHIK REDDY GANKIDI' },
  { roll_no: '24R01A66U0', name: 'NAVEEN KUMAR GOKA' },
  { roll_no: '24R01A66U1', name: 'VARSHINI GRANDALA' }
];

async function seed() {
  console.log("Starting seed...");
  
  // Seed Students
  for (const s of students) {
    await setDoc(doc(db, "registered_students", s.roll_no), {
      roll_no: s.roll_no,
      name: s.name,
      phone: "",
      created_at: Timestamp.now()
    });
    console.log(`Seeded student: ${s.roll_no}`);
  }

  // Seed Admin
  await setDoc(doc(db, "admins", "admin"), {
    username: "admin",
    password: "admin123",
    created_at: Timestamp.now()
  });
  console.log("Seeded default admin (admin/admin123)");

  // Seed Sample Election
  await addDoc(collection(db, "elections"), {
    title: "Student Council Election 2026",
    start_time: Timestamp.now(),
    end_time: Timestamp.fromDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
    is_active: true,
    created_at: Timestamp.now()
  });
  console.log("Seeded sample election");

  console.log("Seed complete!");
}

seed().catch(console.error);
