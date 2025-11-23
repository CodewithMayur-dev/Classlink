export interface Course {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  course_id: string | null;
  title: string;
  file_url: string | null;
  file_name: string | null;
  file_type: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
  course?: Course;
}

export interface Schedule {
  id: string;
  user_id: string;
  course_id: string | null;
  course_name: string;
  location: string | null;
  day_of_week: number;
  start_time: string;
  end_time: string;
  created_at: string;
  updated_at: string;
  course?: Course;
}

export interface Assignment {
  id: string;
  user_id: string;
  course_id: string | null;
  title: string;
  description: string | null;
  due_date: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in-progress' | 'completed';
  created_at: string;
  updated_at: string;
  course?: Course;
}

export interface Exam {
  id: string;
  user_id: string;
  course_id: string | null;
  title: string;
  exam_date: string;
  location: string | null;
  duration: number | null;
  created_at: string;
  updated_at: string;
  course?: Course;
}

export interface StudySession {
  id: string;
  user_id: string;
  exam_id: string;
  start_time: string;
  end_time: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  exam?: Exam;
}
