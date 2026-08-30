export type Theme = "dark" | "light" | "system";
export type TaskStatus = "backlog" | "todo" | "in-progress" | "done";
export type Priority = "low" | "medium" | "high" | "urgent";
export type GoalStatus = "not-started" | "in-progress" | "completed" | "paused";
export type EventType =
  "task" | "goal" | "habit" | "note" | "focus" | "check-in";

export interface User {
  id: string;
  name: string;
  focusAreas: string[];
  onboardingComplete: boolean;
  theme: Theme;
  defaultTaskView: "list" | "board" | "calendar";
  notifications: boolean;
}
export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;
  dueTime?: string;
  category: string;
  tags: string[];
  subtasks: { id: string; title: string; done: boolean }[];
  goalId?: string;
  createdAt: string;
}
export interface Milestone {
  id: string;
  title: string;
  done: boolean;
}
export interface Goal {
  id: string;
  title: string;
  description: string;
  deadline: string;
  category: string;
  status: GoalStatus;
  milestones: Milestone[];
  color: string;
}
export interface Habit {
  id: string;
  name: string;
  icon: string;
  frequency: string;
  streak: number;
  bestStreak: number;
  completion: number;
  color: string;
  completedToday: boolean;
}
export interface HabitCompletion {
  id: string;
  habitId: string;
  date: string;
}
export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  pinned: boolean;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface FocusSession {
  id: string;
  duration: number;
  completedAt: string;
  label: string;
}
export interface DailyCheckIn {
  id: string;
  date: string;
  mood: number;
  energy: number;
  highlight: string;
  gratitude: string;
  tomorrow: string;
}
export interface TimelineEvent {
  id: string;
  type: EventType;
  title: string;
  detail: string;
  timestamp: string;
}
export interface LifeOSData {
  user: User;
  tasks: Task[];
  goals: Goal[];
  habits: Habit[];
  habitCompletions: HabitCompletion[];
  notes: Note[];
  focusSessions: FocusSession[];
  checkIns: DailyCheckIn[];
  timeline: TimelineEvent[];
}
