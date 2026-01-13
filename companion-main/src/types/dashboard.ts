export interface Appointment {
  id: string;
  date: string;
  time: string;
  notes?: string;
  status: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood_summary?: string;
  created_at: string;
}

export interface WellnessActivity {
  id: string;
  title: string;
  description: string;
  type: "CBT" | "DBT";
}
