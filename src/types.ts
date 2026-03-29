// src/types.ts

export type UUID = string;

export type Task = {
  id: UUID;
  title: string;
  status: 'todo' | 'in_progress' | 'in_review' | 'done';
  description?: string;
  priority?: 'low' | 'normal' | 'high';
  due_date?: string | null;
  user_id: UUID; 
};

export type TaskInput = {
  title: string;
  description: string;
  priority: 'low' | 'normal' | 'high';
  due_date: string | null;
};
