export interface Student {
  id: string;
  name: string;
  points: number;
  groupId: string;
  avatar?: string;
  createdAt: string;
  parentContact?: string;
  remarks?: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface Attendance {
  id: string;
  studentId: string;
  date: string; // ISO string
  status: AttendanceStatus;
}

export interface HistoryItem {
  id: string;
  studentId: string;
  type: 'reward' | 'penalty';
  amount: number;
  reason: string;
  date: string;
}
