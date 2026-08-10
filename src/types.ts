export type TrackCode = 'AI_ML' | 'CYBER_SEC' | 'QUANTUM_COMP' | 'CLOUD_K8S';

export type UserRole = 'SUPER_ADMIN' | 'FACULTY' | 'STUDENT';

export interface Student {
  id: string;
  admissionId: string;
  fullName: string;
  department: string;
  trackCode: TrackCode;
  avatarUrl: string;
  clearanceLevel: string;
  status: string;
  issueDate: string;
  expiryDate: string;
  cryptographicUuid: string;
  academicScore: number;
  role?: UserRole;
}

export interface Faculty {
  id: string;
  facultyId: string;
  fullName: string;
  department: string;
  role: UserRole;
  avatarUrl: string;
}

export interface QuizQuestion {
  id: string;
  type: 'MCQ' | 'CODING_CHALLENGE';
  question_text: string;
  options?: string[];
  correct_option_index?: number;
  starter_code?: string;
  points: number;
}

export interface TimedQuiz {
  id: string;
  courseCode: string;
  title: string;
  topic: string;
  durationMinutes: number;
  totalPoints: number;
  questions: QuizQuestion[];
}

export interface QuizOverlay {
  timestamp: number; // in seconds
  question: string;
  options: string[];
  correctIndex: number;
}

export interface SyncedCoursework {
  id: string;
  googleCourseworkId: string;
  courseId: string;
  courseTitle: string;
  title: string;
  description: string;
  workType: 'LECTURE_STREAM' | 'ASSIGNMENT' | 'QUIZ';
  mediaStreamUrl: string;
  videoDuration: string;
  maxPoints: number;
  dueDate: string;
  quizOverlays?: QuizOverlay[];
}

export interface AIDailyTask {
  topicTitle: string;
  coreConcepts: string[];
  codeSnippet: string;
  interactiveExercise: string;
  homeworkAssignment: {
    title: string;
    problemStatement: string;
    submissionRequirements: string[];
    points: number;
  };
}

export interface Certificate {
  certificateId: string;
  studentId: string;
  studentName: string;
  trackTitle: string;
  durationMonths: number;
  totalScore: number;
  godfatherSignatureHash: string;
  sha256Hash: string;
  issueDate: string;
  verificationStatus: string;
}

export interface PubSubLogEntry {
  eventId: string;
  subscription: string;
  eventType: string;
  resourceId: string;
  timestamp: string;
  jwtSignatureStatus: string;
  processingStatus: string;
  eventData: any;
}
