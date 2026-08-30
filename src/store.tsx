import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { seedData } from "./data";
import type {
  DailyCheckIn,
  FocusSession,
  Goal,
  Habit,
  LifeOSData,
  Note,
  Task,
  Theme,
  TimelineEvent,
  User,
} from "./types";

const KEY = "lifeos-data-v1";
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export function loadData(): LifeOSData {
  if (typeof window === "undefined") return clone(seedData);
  try {
    const saved = window.localStorage.getItem(KEY);
    return saved
      ? { ...clone(seedData), ...JSON.parse(saved) }
      : clone(seedData);
  } catch {
    return clone(seedData);
  }
}
export function saveData(data: LifeOSData) {
  window.localStorage.setItem(KEY, JSON.stringify(data));
}

interface Store {
  data: LifeOSData;
  updateUser: (changes: Partial<User>) => void;
  updateTask: (id: string, changes: Partial<Task>) => void;
  addTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  updateGoal: (id: string, changes: Partial<Goal>) => void;
  updateHabit: (id: string, changes: Partial<Habit>) => void;
  addNote: (note: Note) => void;
  updateNote: (id: string, changes: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  addFocus: (session: FocusSession) => void;
  addCheckIn: (checkIn: DailyCheckIn) => void;
  addEvent: (event: TimelineEvent) => void;
  reset: () => void;
  clear: () => void;
  exportData: () => void;
}
const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<LifeOSData>(loadData);
  useEffect(() => saveData(data), [data]);
  const mutate = (fn: (current: LifeOSData) => LifeOSData) =>
    setData((current) => fn(clone(current)));
  const value = useMemo<Store>(
    () => ({
      data,
      updateUser: (changes) =>
        mutate((d) => ({ ...d, user: { ...d.user, ...changes } })),
      updateTask: (id, changes) =>
        mutate((d) => ({
          ...d,
          tasks: d.tasks.map((t) => (t.id === id ? { ...t, ...changes } : t)),
        })),
      addTask: (task) => mutate((d) => ({ ...d, tasks: [task, ...d.tasks] })),
      deleteTask: (id) =>
        mutate((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) })),
      updateGoal: (id, changes) =>
        mutate((d) => ({
          ...d,
          goals: d.goals.map((g) => (g.id === id ? { ...g, ...changes } : g)),
        })),
      updateHabit: (id, changes) =>
        mutate((d) => ({
          ...d,
          habits: d.habits.map((h) => (h.id === id ? { ...h, ...changes } : h)),
        })),
      addNote: (note) => mutate((d) => ({ ...d, notes: [note, ...d.notes] })),
      updateNote: (id, changes) =>
        mutate((d) => ({
          ...d,
          notes: d.notes.map((n) => (n.id === id ? { ...n, ...changes } : n)),
        })),
      deleteNote: (id) =>
        mutate((d) => ({ ...d, notes: d.notes.filter((n) => n.id !== id) })),
      addFocus: (session) =>
        mutate((d) => ({ ...d, focusSessions: [session, ...d.focusSessions] })),
      addCheckIn: (checkIn) =>
        mutate((d) => ({
          ...d,
          checkIns: [
            checkIn,
            ...d.checkIns.filter((c) => c.date !== checkIn.date),
          ],
        })),
      addEvent: (event) =>
        mutate((d) => ({ ...d, timeline: [event, ...d.timeline] })),
      reset: () => setData(clone(seedData)),
      clear: () =>
        setData({
          ...clone(seedData),
          tasks: [],
          goals: [],
          habits: [],
          notes: [],
          focusSessions: [],
          checkIns: [],
          timeline: [],
        }),
      exportData: () => {
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "lifeos-export.json";
        link.click();
        URL.revokeObjectURL(url);
      },
    }),
    [data],
  );
  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}
export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
};
export type { Theme };
