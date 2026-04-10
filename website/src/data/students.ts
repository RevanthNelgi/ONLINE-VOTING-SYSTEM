import { checkStudentRegistered, hasVotedInElection, castVote as castVoteStore, getCandidates } from "./store";
import type { Student, Candidate } from "./store";

// Re-export types
export type { Student, Candidate };

// Use async fetching for candidates
export const getCandidatesAsync = async () => await getCandidates();

export async function verifyStudent(rollNo: string, name: string): Promise<Student | null> {
  return await checkStudentRegistered(rollNo, name);
}

// Ensure the signature takes an election ID to support multiple elections
export async function hasVoted(rollNo: string, electionId: string): Promise<boolean> {
  return await hasVotedInElection(electionId, rollNo);
}

export async function castVote(record: {
  rollNo: string;
  name: string;
  phone: string;
  candidateId: string;
  electionId: string;
}): Promise<boolean> {
  try {
    await castVoteStore(record.electionId, record.candidateId, record.rollNo);
    return true;
  } catch (error) {
    console.error("Failed to cast vote:", error);
    return false;
  }
}
