import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BrowserRouter,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Download,
  Flame,
  Focus,
  Heart,
  Home,
  Kanban,
  LayoutList,
  Lightbulb,
  ListTodo,
  Menu,
  Moon,
  MoreHorizontal,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  Target,
  Timer,
  Trash2,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import { StoreProvider, useStore } from "./store";
import type { Goal, Note, Priority, Task, TaskStatus } from "./types";
import "./index.css";

const navItems = [
  { to: "/", label: "Overview", icon: Home },
  { to: "/tasks", label: "Tasks", icon: ListTodo },
  { to: "/goals", label: "Goals", icon: Target },
  { to: "/habits", label: "Habits", icon: Flame },
  { to: "/notes", label: "Notes", icon: NotebookPen },
  { to: "/focus", label: "Focus", icon: Timer },
  { to: "/check-in", label: "Daily Check-in", icon: Sun },
  { to: "/timeline", label: "Timeline", icon: Activity },
  { to: "/insights", label: "Insights", icon: BarChart3 },
];
const formatDate = (date = new Date()) =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
const formatShort = (date: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
    new Date(date),
  );
const uid = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const priorityLabel: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};
const statusLabel: Record<TaskStatus, string> = {
  backlog: "Backlog",
  todo: "Todo",
  "in-progress": "In Progress",
  done: "Done",
};
const eventIcon: Record<string, ReactNode> = {
  task: <CheckCircle2 />,
  goal: <Target />,
  habit: <Flame />,
  note: <NotebookPen />,
  focus: <Timer />,
  "check-in": <Heart />,
};

function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppContent />
      </StoreProvider>
    </BrowserRouter>
  );
}
function AppContent() {
  const { data, updateUser } = useStore();
  const [palette, setPalette] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette(true);
      }
      if (
        e.key.toLowerCase() === "n" &&
        !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)
      )
        window.dispatchEvent(new CustomEvent("lifeos:new-task"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = data.user.theme;
  }, [data.user.theme]);
  if (!data.user.onboardingComplete)
    return (
      <Onboarding
        onComplete={(name, focusAreas) =>
          updateUser({ name, focusAreas, onboardingComplete: true })
        }
      />
    );
  return (
    <div className="app-shell">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />
      <AnimatePresence>
        {mobileNav && <MobileDrawer onClose={() => setMobileNav(false)} />}
      </AnimatePresence>
      <main className="main-shell">
        <Topbar
          onMenu={() => setMobileNav(true)}
          onSearch={() => setPalette(true)}
        />
        <PageTransition />
        <BottomNav />
      </main>
      <AnimatePresence>
        {palette && <CommandPalette onClose={() => setPalette(false)} />}
      </AnimatePresence>
    </div>
  );
}
function Onboarding({
  onComplete,
}: {
  onComplete: (name: string, focusAreas: string[]) => void;
}) {
  const [name, setName] = useState("");
  const [areas, setAreas] = useState<string[]>([]);
  const choices = [
    "Productivity",
    "Fitness",
    "Learning",
    "Personal Growth",
    "Work",
  ];
  return (
    <div className="onboarding">
      <div className="onboarding-mark">
        <div className="brand-mark">L</div>
        <span>LifeOS</span>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="onboarding-card"
      >
        <span className="eyebrow">Your personal command center</span>
        <h1>
          Make space for
          <br />
          <em>what matters.</em>
        </h1>
        <p>
          LifeOS brings your tasks, energy, and ambitions into one clear, calm
          place.
        </p>
        <label className="field-label">What should we call you?</label>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          onKeyDown={(e) =>
            e.key === "Enter" && name.trim() && onComplete(name.trim(), areas)
          }
        />
        <label className="field-label">What do you want to focus on?</label>
        <div className="choice-grid">
          {choices.map((choice) => (
            <button
              type="button"
              key={choice}
              className={`choice ${areas.includes(choice) ? "selected" : ""}`}
              onClick={() =>
                setAreas(
                  areas.includes(choice)
                    ? areas.filter((a) => a !== choice)
                    : [...areas, choice],
                )
              }
            >
              <span>{areas.includes(choice) ? <Check /> : <Circle />}</span>
              {choice}
            </button>
          ))}
        </div>
        <button
          className="button primary wide"
          disabled={!name.trim()}
          onClick={() => onComplete(name.trim(), areas)}
        >
          Enter LifeOS <ArrowRight size={16} />
        </button>
        <button className="text-button" onClick={() => onComplete("Alex", [])}>
          Skip setup
        </button>
      </motion.div>
      <span className="onboarding-foot">
        Designed for a little more intention.
      </span>
    </div>
  );
}
function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-top">
        <NavLink to="/" className="brand">
          <span className="brand-mark">L</span>
          <span>LifeOS</span>
        </NavLink>
        <button
          className="icon-button sidebar-toggle"
          onClick={onToggle}
          aria-label="Toggle sidebar"
        >
          {collapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
        </button>
      </div>
      <nav className="nav-list">
        <div className="nav-label">Workspace</div>
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === "/"} className="nav-item">
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <button
          className="nav-item"
          onClick={() =>
            window.dispatchEvent(new CustomEvent("lifeos:palette"))
          }
        >
          <Search size={17} />
          <span>
            Search <kbd>⌘ K</kbd>
          </span>
        </button>
        <NavLink to="/settings" className="nav-item">
          <SettingsIcon size={17} />
          <span>Settings</span>
        </NavLink>
        <div className="profile">
          <div className="avatar">
            {useStore().data.user.name.charAt(0) || "A"}
          </div>
          <div className="profile-copy">
            <strong>{useStore().data.user.name || "Alex Morgan"}</strong>
            <span>Personal workspace</span>
          </div>
          <MoreHorizontal size={16} />
        </div>
      </div>
    </aside>
  );
}
function MobileDrawer({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="mobile-overlay"
      onClick={onClose}
    >
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: 0 }}
        exit={{ x: -280 }}
        className="mobile-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sidebar-top">
          <NavLink to="/" className="brand" onClick={onClose}>
            <span className="brand-mark">L</span>
            <span>LifeOS</span>
          </NavLink>
          <button className="icon-button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <nav className="nav-list">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className="nav-item"
              onClick={onClose}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </motion.aside>
    </motion.div>
  );
}
function BottomNav() {
  return (
    <nav className="bottom-nav">
      {navItems.slice(0, 5).map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === "/"}>
          <Icon size={18} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
function Topbar({
  onMenu,
  onSearch,
}: {
  onMenu: () => void;
  onSearch: () => void;
}) {
  const location = useLocation();
  const current =
    navItems.find((item) => item.to === location.pathname)?.label || "Settings";
  return (
    <header className="topbar">
      <button className="mobile-menu icon-button" onClick={onMenu}>
        <Menu size={19} />
      </button>
      <div className="breadcrumb">
        <span>Workspace</span>
        <ChevronRight size={14} />
        <strong>{current}</strong>
      </div>
      <div className="topbar-actions">
        <button className="search-trigger" onClick={onSearch}>
          <Search size={16} />
          <span>Search anything</span>
          <kbd>⌘ K</kbd>
        </button>
        <button className="icon-button notification" aria-label="Notifications">
          <Bell size={18} />
          <i />
        </button>
        <div className="avatar small">
          {useStore().data.user.name.charAt(0) || "A"}
        </div>
      </div>
    </header>
  );
}
function PageTransition() {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={useLocation().pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.22 }}
        className="page-wrap"
      >
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/focus" element={<FocusPage />} />
          <Route path="/check-in" element={<CheckIn />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Overview />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}
function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
function Card({
  children,
  className = "",
  ...props
}: {
  children: ReactNode;
  className?: string;
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={`card ${className}`} {...props}>
      {children}
    </section>
  );
}
function Button({
  children,
  className = "",
  ...props
}: {
  children: ReactNode;
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`button ${className}`} {...props}>
      {children}
    </button>
  );
}
function ProgressBar({
  value,
  color = "lime",
}: {
  value: number;
  color?: string;
}) {
  return (
    <div className="progress-track">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className={`progress-fill ${color}`}
      />
    </div>
  );
}
function Stat({
  label,
  value,
  detail,
  icon: Icon,
  color = "lime",
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Activity;
  color?: string;
}) {
  return (
    <Card className="stat-card">
      <div className={`stat-icon ${color}`}>
        <Icon size={18} />
      </div>
      <span className="stat-label">{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </Card>
  );
}
function Overview() {
  const { data, updateTask, updateHabit } = useStore();
  const navigate = useNavigate();
  const done = data.tasks.filter((t) => t.status === "done").length;
  const focus = data.focusSessions.reduce((sum, s) => sum + s.duration, 0);
  const goalProgress = Math.round(
    (data.goals.reduce(
      (sum, g) =>
        sum + g.milestones.filter((m) => m.done).length / g.milestones.length,
      0,
    ) /
      Math.max(data.goals.length, 1)) *
      100,
  );
  const overall = Math.round(
    ((done / Math.max(data.tasks.length, 1)) * 0.35 +
      (data.habits.filter((h) => h.completedToday).length /
        Math.max(data.habits.length, 1)) *
        0.25 +
      Math.min(focus / 150, 1) * 0.2 +
      (goalProgress / 100) * 0.2) *
      100,
  );
  const greeting =
    new Date().getHours() < 12
      ? "Good morning"
      : new Date().getHours() < 18
        ? "Good afternoon"
        : "Good evening";
  return (
    <>
      <PageHeader
        eyebrow={formatDate()}
        title={`${greeting}, ${data.user.name || "Alex"}.`}
        description="Here's how your day is going."
        action={
          <Button className="primary" onClick={() => navigate("/tasks")}>
            <Plus size={16} /> Quick add
          </Button>
        }
      />
      <div className="hero-grid">
        <Card className="progress-card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">Today's progress</span>
              <h2>A little momentum goes a long way.</h2>
            </div>
            <div className="ring">
              <svg viewBox="0 0 100 100">
                <circle className="ring-bg" cx="50" cy="50" r="42" />
                <motion.circle
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: overall / 100 }}
                  transition={{ duration: 1.2 }}
                  className="ring-progress"
                  cx="50"
                  cy="50"
                  r="42"
                />
              </svg>
              <span>{overall}%</span>
            </div>
          </div>
          <div className="progress-details">
            <div>
              <strong>
                {done} <small>/ {data.tasks.length}</small>
              </strong>
              <span>Tasks completed</span>
            </div>
            <div>
              <strong>
                {data.habits.filter((h) => h.completedToday).length}{" "}
                <small>/ {data.habits.length}</small>
              </strong>
              <span>Habits done</span>
            </div>
            <div>
              <strong>
                {Math.floor(focus / 60)}h {focus % 60}m
              </strong>
              <span>Focused today</span>
            </div>
          </div>
          <ProgressBar value={overall} />
        </Card>
        <Card className="focus-card">
          <div className="card-heading">
            <span className="eyebrow">Focus today</span>
            <Zap size={18} className="lime-text" />
          </div>
          <strong className="focus-number">
            {Math.floor(focus / 60)}
            <small>h</small> {focus % 60}
            <small>m</small>
          </strong>
          <span className="trend">
            <TrendingUp size={14} /> 24% vs last week
          </span>
          <Button className="secondary wide" onClick={() => navigate("/focus")}>
            <Timer size={16} /> Start focus session
          </Button>
        </Card>
      </div>
      <div className="dashboard-grid">
        <Card className="tasks-card">
          <SectionTitle
            title="Today's tasks"
            meta={`${data.tasks.filter((t) => t.status !== "done").length} remaining`}
            action={
              <button
                className="link-button"
                onClick={() => navigate("/tasks")}
              >
                View all <ArrowRight size={14} />
              </button>
            }
          />
          {data.tasks.slice(0, 4).map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onToggle={() =>
                updateTask(task.id, {
                  status: task.status === "done" ? "todo" : "done",
                })
              }
            />
          ))}
        </Card>
        <Card>
          <SectionTitle
            title="Habit streaks"
            meta="Today"
            action={
              <button
                className="link-button"
                onClick={() => navigate("/habits")}
              >
                See habits <ArrowRight size={14} />
              </button>
            }
          />
          {data.habits.slice(0, 3).map((habit) => (
            <div className="habit-row" key={habit.id}>
              <span className={`habit-emoji ${habit.color}`}>{habit.icon}</span>
              <div className="habit-copy">
                <strong>{habit.name}</strong>
                <span>
                  <Flame size={13} /> {habit.streak} day streak
                </span>
              </div>
              <button
                className={`check-button ${habit.completedToday ? "checked" : ""}`}
                onClick={() =>
                  updateHabit(habit.id, {
                    completedToday: !habit.completedToday,
                  })
                }
              >
                {habit.completedToday && <Check size={14} />}
              </button>
            </div>
          ))}
        </Card>
        <Card className="goals-card">
          <SectionTitle
            title="Active goals"
            meta={`${data.goals.length} in progress`}
            action={
              <button
                className="link-button"
                onClick={() => navigate("/goals")}
              >
                View goals <ArrowRight size={14} />
              </button>
            }
          />
          <div className="goal-mini-grid">
            {data.goals.map((goal) => {
              const value = Math.round(
                (goal.milestones.filter((m) => m.done).length /
                  goal.milestones.length) *
                  100,
              );
              return (
                <div className="goal-mini" key={goal.id}>
                  <div className="goal-mini-top">
                    <span className={`goal-dot ${goal.color}`} />
                    <strong>{goal.title}</strong>
                    <span>{value}%</span>
                  </div>
                  <ProgressBar value={value} color={goal.color} />
                  <small>
                    {goal.milestones.filter((m) => m.done).length} /{" "}
                    {goal.milestones.length} milestones
                  </small>
                </div>
              );
            })}
          </div>
        </Card>
        <Card className="checkin-card">
          <SectionTitle title="Daily check-in" meta="Not logged yet" />
          <div className="checkin-prompt">
            <span className="sun-orb">☀</span>
            <div>
              <strong>How are you feeling today?</strong>
              <p>Take a moment to check in with yourself.</p>
            </div>
          </div>
          <Button className="ghost wide" onClick={() => navigate("/check-in")}>
            Start reflection <ArrowRight size={15} />
          </Button>
        </Card>
      </div>
    </>
  );
}
function SectionTitle({
  title,
  meta,
  action,
}: {
  title: string;
  meta?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-title">
      <div>
        <h3>{title}</h3>
        {meta && <span>{meta}</span>}
      </div>
      {action}
    </div>
  );
}
function TaskRow({ task, onToggle }: { task: Task; onToggle: () => void }) {
  return (
    <div className={`task-row ${task.status === "done" ? "completed" : ""}`}>
      <button
        className="check-button"
        onClick={onToggle}
        aria-label={`Mark ${task.title} complete`}
      >
        {task.status === "done" && <Check size={14} />}
      </button>
      <div className="task-info">
        <strong>{task.title}</strong>
        <span>
          {task.category} {task.dueTime && `· ${task.dueTime}`}
        </span>
      </div>
      <span
        className={`priority-dot ${task.priority}`}
        title={priorityLabel[task.priority]}
      />
    </div>
  );
}
function Tasks() {
  const { data, addTask, updateTask, deleteTask } = useStore();
  const [view, setView] = useState<"list" | "board" | "calendar">("list");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | TaskStatus>("all");
  const [modal, setModal] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  useEffect(() => {
    const f = () => setModal(true);
    window.addEventListener("lifeos:new-task", f);
    return () => window.removeEventListener("lifeos:new-task", f);
  }, []);
  const tasks = data.tasks.filter(
    (t) =>
      (filter === "all" || t.status === filter) &&
      `${t.title} ${t.category} ${t.tags.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const columns: TaskStatus[] = ["backlog", "todo", "in-progress", "done"];
  return (
    <>
      <PageHeader
        eyebrow="Stay in motion"
        title="Tasks"
        description="Turn intention into action, one clear next step at a time."
        action={
          <Button className="primary" onClick={() => setModal(true)}>
            <Plus size={16} /> Add task <kbd>N</kbd>
          </Button>
        }
      />
      <div className="toolbar">
        <div className="inline-search">
          <Search size={16} />
          <input
            placeholder="Search tasks"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="segmented">
          <button
            className={view === "list" ? "active" : ""}
            onClick={() => setView("list")}
          >
            <LayoutList size={15} /> List
          </button>
          <button
            className={view === "board" ? "active" : ""}
            onClick={() => setView("board")}
          >
            <Kanban size={15} /> Board
          </button>
          <button
            className={view === "calendar" ? "active" : ""}
            onClick={() => setView("calendar")}
          >
            <CalendarDays size={15} /> Calendar
          </button>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
        >
          <option value="all">All statuses</option>
          {columns.map((c) => (
            <option key={c} value={c}>
              {statusLabel[c]}
            </option>
          ))}
        </select>
      </div>
      {view === "list" && (
        <Card className="task-list">
          {tasks.length ? (
            tasks.map((task) => (
              <div className="task-list-row" key={task.id}>
                <TaskRow
                  task={task}
                  onToggle={() =>
                    updateTask(task.id, {
                      status: task.status === "done" ? "todo" : "done",
                    })
                  }
                />
                <div className="task-meta">
                  <span className={`badge ${task.status}`}>
                    {statusLabel[task.status]}
                  </span>
                  <span className={`priority-text ${task.priority}`}>
                    {priorityLabel[task.priority]}
                  </span>
                  <button
                    className="icon-button danger"
                    onClick={() => setConfirm(task.id)}
                    aria-label="Delete task"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              icon={<ListTodo />}
              title="No tasks here"
              text="Clear space for your next meaningful move."
              action="Create a task"
              onAction={() => setModal(true)}
            />
          )}
        </Card>
      )}
      {view === "board" && (
        <div className="board-grid">
          {columns.map((column) => (
            <div
              className="board-column"
              key={column}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const id = e.dataTransfer.getData("task");
                if (id) updateTask(id, { status: column });
              }}
            >
              <div className="column-title">
                <span className={`status-dot ${column}`} />
                {statusLabel[column]}
                <span>{tasks.filter((t) => t.status === column).length}</span>
              </div>
              {tasks
                .filter((t) => t.status === column)
                .map((task) => (
                  <motion.div
                    layout
                    draggable
                    onDragStart={(event) => {
                      if ("dataTransfer" in event && event.dataTransfer) {
                        event.dataTransfer.setData("task", task.id);
                      }
                    }}
                    className="board-task"
                    key={task.id}
                  >
                    <div>
                      <span className={`priority-text ${task.priority}`}>
                        {priorityLabel[task.priority]}
                      </span>
                      <button className="icon-button">
                        <MoreHorizontal size={15} />
                      </button>
                    </div>
                    <strong>{task.title}</strong>
                    <small>
                      {task.category} · {formatShort(task.dueDate)}
                    </small>
                  </motion.div>
                ))}
            </div>
          ))}
        </div>
      )}
      {view === "calendar" && <CalendarView tasks={tasks} />}
      {modal && (
        <TaskModal
          onClose={() => setModal(false)}
          onSave={(task) => {
            addTask(task);
            setModal(false);
          }}
        />
      )}
      {confirm && (
        <ConfirmDialog
          title="Delete this task?"
          text="This action cannot be undone."
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            deleteTask(confirm);
            setConfirm(null);
          }}
        />
      )}
    </>
  );
}
function CalendarView({ tasks }: { tasks: Task[] }) {
  const days = Array.from({ length: 35 }, (_, i) => i - 2);
  return (
    <Card className="calendar">
      <div className="calendar-header">
        <button className="icon-button">
          <ChevronDown size={16} />
        </button>
        <strong>
          {new Intl.DateTimeFormat("en-US", {
            month: "long",
            year: "numeric",
          }).format(new Date())}
        </strong>
        <button className="icon-button">
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="weekday-row">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="calendar-grid">
        {days.map((day, i) => {
          const date = new Date();
          date.setDate(date.getDate() + day);
          const iso = date.toISOString().slice(0, 10);
          const dayTasks = tasks.filter((t) => t.dueDate === iso);
          return (
            <div
              className={`calendar-cell ${day < 1 ? "muted" : ""} ${iso === new Date().toISOString().slice(0, 10) ? "today" : ""}`}
              key={i}
            >
              <span>{date.getDate()}</span>
              {dayTasks.slice(0, 2).map((t) => (
                <small key={t.id}>{t.title}</small>
              ))}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
function TaskModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (task: Task) => void;
}) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState("Work");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: uid("task"),
      title: title.trim(),
      description: "",
      priority,
      status: "todo",
      dueDate: new Date().toISOString().slice(0, 10),
      category,
      tags: [],
      subtasks: [],
      createdAt: new Date().toISOString(),
    });
  };
  return (
    <Modal title="Create a task" onClose={onClose}>
      <form onSubmit={submit}>
        <label className="field-label">
          Task title
          <input
            autoFocus
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs your attention?"
          />
        </label>
        <div className="form-grid">
          <label className="field-label">
            Priority
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              {Object.keys(priorityLabel).map((p) => (
                <option key={p} value={p}>
                  {priorityLabel[p as Priority]}
                </option>
              ))}
            </select>
          </label>
          <label className="field-label">
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>Work</option>
              <option>Learning</option>
              <option>Personal</option>
              <option>Fitness</option>
            </select>
          </label>
        </div>
        <div className="modal-actions">
          <Button type="button" className="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button className="primary" type="submit">
            Create task <ArrowRight size={15} />
          </Button>
        </div>
      </form>
    </Modal>
  );
}
function Goals() {
  const { data, updateGoal } = useStore();
  const [selected, setSelected] = useState<Goal | null>(null);
  return (
    <>
      <PageHeader
        eyebrow="Longer horizon"
        title="Goals"
        description="Give your ambition a shape you can return to."
        action={
          <Button className="primary">
            <Plus size={16} /> New goal
          </Button>
        }
      />
      <div className="goals-overview">
        <div className="goal-summary">
          <span className="eyebrow">Overall progress</span>
          <strong>
            {Math.round(
              (data.goals.reduce(
                (s, g) =>
                  s +
                  g.milestones.filter((m) => m.done).length /
                    g.milestones.length,
                0,
              ) /
                data.goals.length) *
                100,
            )}
            %
          </strong>
          <ProgressBar value={68} />
          <span>Across {data.goals.length} active goals</span>
        </div>
        <div className="goal-quote">
          <Sparkles size={18} />
          <p>Small steps, repeated with care, become a different life.</p>
        </div>
      </div>
      <div className="goal-grid">
        {data.goals.map((goal) => (
          <GoalCard
            goal={goal}
            key={goal.id}
            onClick={() => setSelected(goal)}
          />
        ))}
      </div>
      {selected && (
        <GoalModal
          goal={selected}
          onClose={() => setSelected(null)}
          onSave={(g) => {
            updateGoal(g.id, g);
            setSelected(null);
          }}
        />
      )}
    </>
  );
}
function GoalCard({ goal, onClick }: { goal: Goal; onClick: () => void }) {
  const value = Math.round(
    (goal.milestones.filter((m) => m.done).length / goal.milestones.length) *
      100,
  );
  return (
    <motion.button
      whileHover={{ y: -4 }}
      className="goal-card"
      onClick={onClick}
    >
      <div className="goal-card-top">
        <span className={`goal-icon ${goal.color}`}>
          <Target size={18} />
        </span>
        <span className={`badge ${goal.status}`}>
          {goal.status.replace("-", " ")}
        </span>
      </div>
      <h3>{goal.title}</h3>
      <p>{goal.description}</p>
      <div className="goal-card-progress">
        <div>
          <strong>{value}%</strong>
          <span>
            {goal.milestones.filter((m) => m.done).length} /{" "}
            {goal.milestones.length} milestones
          </span>
        </div>
        <ProgressBar value={value} color={goal.color} />
      </div>
      <div className="goal-card-foot">
        <span>{goal.category}</span>
        <span>
          Due {formatShort(goal.deadline)} <ArrowRight size={14} />
        </span>
      </div>
    </motion.button>
  );
}
function GoalModal({
  goal,
  onClose,
  onSave,
}: {
  goal: Goal;
  onClose: () => void;
  onSave: (goal: Goal) => void;
}) {
  const [milestones, setMilestones] = useState(goal.milestones);
  const [newMilestone, setNewMilestone] = useState("");
  return (
    <Modal title={goal.title} onClose={onClose}>
      <p className="modal-intro">{goal.description}</p>
      <div className="milestone-list">
        {milestones.map((m) => (
          <div className="milestone" key={m.id}>
            <button
              className={`check-button ${m.done ? "checked" : ""}`}
              onClick={() =>
                setMilestones(
                  milestones.map((item) =>
                    item.id === m.id ? { ...item, done: !item.done } : item,
                  ),
                )
              }
            >
              {m.done && <Check size={14} />}
            </button>
            <span className={m.done ? "strike" : ""}>{m.title}</span>
            <button
              className="icon-button"
              onClick={() =>
                setMilestones(milestones.filter((item) => item.id !== m.id))
              }
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
      <div className="add-inline">
        <input
          value={newMilestone}
          onChange={(e) => setNewMilestone(e.target.value)}
          placeholder="Add a milestone"
        />
        <button
          className="icon-button"
          onClick={() => {
            if (newMilestone.trim()) {
              setMilestones([
                ...milestones,
                {
                  id: uid("milestone"),
                  title: newMilestone.trim(),
                  done: false,
                },
              ]);
              setNewMilestone("");
            }
          }}
        >
          <Plus size={16} />
        </button>
      </div>
      <div className="modal-actions">
        <Button className="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          className="primary"
          onClick={() => onSave({ ...goal, milestones })}
        >
          Save progress
        </Button>
      </div>
    </Modal>
  );
}
function Habits() {
  const { data, updateHabit } = useStore();
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const heat = Array.from({ length: 84 }, (_, i) => (i * 7 + 3) % 5);
  return (
    <>
      <PageHeader
        eyebrow="Consistency compounds"
        title="Habits"
        description="Make the things that matter easier to repeat."
        action={
          <Button className="primary">
            <Plus size={16} /> New habit
          </Button>
        }
      />
      <div className="habit-hero">
        <div>
          <span className="eyebrow">Your consistency</span>
          <h2>Showing up is the whole game.</h2>
          <p>Keep the streak alive without making it heavy.</p>
        </div>
        <div className="streak-badge">
          <Flame size={20} />
          <strong>16</strong>
          <span>day best streak</span>
        </div>
      </div>
      <Card className="heatmap-card">
        <SectionTitle title="Activity" meta="Last 12 weeks" />
        <div className="heatmap-labels">
          <span>Mon</span>
          <span>Wed</span>
          <span>Fri</span>
        </div>
        <div className="heatmap">
          {heat.map((level, i) => (
            <button
              key={i}
              aria-label={`Activity day ${i + 1}`}
              className={`heat-cell level-${level}`}
              onClick={() => setSelectedDay(`Day ${i + 1}`)}
            />
          ))}
        </div>
        <div className="heatmap-legend">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <i key={level} className={`heat-cell level-${level}`} />
          ))}
          <span>More</span>
        </div>
      </Card>
      <div className="habit-grid">
        {data.habits.map((habit) => (
          <Card key={habit.id} className="habit-card">
            <div className="habit-card-top">
              <span className={`habit-emoji large ${habit.color}`}>
                {habit.icon}
              </span>
              <button
                className={`check-button ${habit.completedToday ? "checked" : ""}`}
                onClick={() =>
                  updateHabit(habit.id, {
                    completedToday: !habit.completedToday,
                  })
                }
              >
                {habit.completedToday && <Check size={15} />}
              </button>
            </div>
            <h3>{habit.name}</h3>
            <span className="muted-text">{habit.frequency}</span>
            <div className="habit-stats">
              <div>
                <strong>
                  <Flame size={14} /> {habit.streak}
                </strong>
                <span>Current streak</span>
              </div>
              <div>
                <strong>{habit.completion}%</strong>
                <span>Completion</span>
              </div>
            </div>
            <ProgressBar value={habit.completion} color={habit.color} />
          </Card>
        ))}
      </div>
      {selectedDay && (
        <Modal title={selectedDay} onClose={() => setSelectedDay(null)}>
          <p className="modal-intro">Your completed habits for this day.</p>
          {data.habits.slice(0, 3).map((h) => (
            <div className="milestone" key={h.id}>
              <span className="habit-emoji">{h.icon}</span>
              <span>{h.name}</span>
              <Check size={15} className="lime-text" />
            </div>
          ))}
        </Modal>
      )}
    </>
  );
}
function Notes() {
  const { data, addNote, updateNote, deleteNote } = useStore();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Note | null>(null);
  const notes = data.notes.filter((n) =>
    `${n.title} ${n.content} ${n.tags.join(" ")}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        eyebrow="Your second brain"
        title="Notes"
        description="Keep the ideas that deserve a little more room."
        action={
          <Button
            className="primary"
            onClick={() =>
              setEditing({
                id: uid("note"),
                title: "",
                content: "",
                tags: [],
                pinned: false,
                favorite: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              })
            }
          >
            <Plus size={16} /> New note
          </Button>
        }
      />
      <div className="toolbar">
        <div className="inline-search">
          <Search size={16} />
          <input
            placeholder="Search your notes"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="notes-filter">
          <button className="active">All notes</button>
          <button>Pinned</button>
          <button>Favorites</button>
        </div>
      </div>
      <div className="notes-grid">
        {notes.length ? (
          notes.map((note) => (
            <motion.article
              whileHover={{ y: -4 }}
              key={note.id}
              className={`note-card ${note.pinned ? "pinned" : ""}`}
            >
              <div className="note-top">
                <span>
                  {note.pinned ? "Pinned" : formatShort(note.updatedAt)}
                </span>
                <div>
                  <button
                    className="icon-button"
                    onClick={() =>
                      updateNote(note.id, { favorite: !note.favorite })
                    }
                    aria-label="Favorite note"
                  >
                    <Heart
                      size={15}
                      fill={note.favorite ? "currentColor" : "none"}
                    />
                  </button>
                  <button
                    className="icon-button"
                    onClick={() => setEditing(note)}
                    aria-label="Edit note"
                  >
                    <MoreHorizontal size={16} />
                  </button>
                </div>
              </div>
              <h3>{note.title || "Untitled note"}</h3>
              <p>{note.content}</p>
              <div className="tag-list">
                {note.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>
              <button
                className="note-delete"
                onClick={() => deleteNote(note.id)}
              >
                <Trash2 size={14} /> Delete
              </button>
            </motion.article>
          ))
        ) : (
          <EmptyState
            icon={<NotebookPen />}
            title="No notes found"
            text="Capture the thought before it floats away."
            action="Create a note"
            onAction={() =>
              setEditing({
                id: uid("note"),
                title: "",
                content: "",
                tags: [],
                pinned: false,
                favorite: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              })
            }
          />
        )}
      </div>
      {editing && (
        <NoteModal
          note={editing}
          onClose={() => setEditing(null)}
          onSave={(n) => {
            const exists = data.notes.some((item) => item.id === n.id);
            exists ? updateNote(n.id, n) : addNote(n);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}
function NoteModal({
  note,
  onClose,
  onSave,
}: {
  note: Note;
  onClose: () => void;
  onSave: (note: Note) => void;
}) {
  const [draft, setDraft] = useState(note);
  return (
    <Modal title={note.title ? "Edit note" : "New note"} onClose={onClose}>
      <label className="field-label">
        Title
        <input
          autoFocus
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          placeholder="Untitled note"
        />
      </label>
      <label className="field-label">
        Content
        <textarea
          rows={7}
          value={draft.content}
          onChange={(e) => setDraft({ ...draft, content: e.target.value })}
          placeholder="Start writing..."
        />
      </label>
      <div className="modal-toggle">
        <button
          className={`choice ${draft.pinned ? "selected" : ""}`}
          onClick={() => setDraft({ ...draft, pinned: !draft.pinned })}
        >
          <span>{draft.pinned ? <Check /> : <Circle />}</span>Pin this note
        </button>
        <button
          className={`choice ${draft.favorite ? "selected" : ""}`}
          onClick={() => setDraft({ ...draft, favorite: !draft.favorite })}
        >
          <span>{draft.favorite ? <Check /> : <Circle />}</span>Favorite
        </button>
      </div>
      <div className="modal-actions">
        <Button className="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          className="primary"
          disabled={!draft.title.trim()}
          onClick={() =>
            onSave({
              ...draft,
              title: draft.title.trim(),
              updatedAt: new Date().toISOString(),
            })
          }
        >
          Save note
        </Button>
      </div>
    </Modal>
  );
}
function FocusPage() {
  const { data, addFocus, addEvent } = useStore();
  const [minutes, setMinutes] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [complete, setComplete] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () =>
        setRemaining((value) => {
          if (value <= 1) {
            window.clearInterval(timer);
            setRunning(false);
            setComplete(true);
            return 0;
          }
          return value - 1;
        }),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [running]);
  const select = (value: number) => {
    setMinutes(value);
    setRemaining(value * 60);
    setRunning(false);
    setComplete(false);
  };
  const finish = () => {
    addFocus({
      id: uid("focus"),
      duration: minutes,
      completedAt: new Date().toISOString(),
      label: "Deep Work",
    });
    addEvent({
      id: uid("event"),
      type: "focus",
      title: "Focus session completed",
      detail: `${minutes} minutes · Deep Work`,
      timestamp: new Date().toISOString(),
    });
    setComplete(true);
    setRunning(false);
  };
  return (
    <div className="focus-page">
      <div className="focus-topline">
        <span className="eyebrow">
          <Focus size={14} /> Focus mode
        </span>
        <span>{formatDate()}</span>
      </div>
      {complete ? (
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="focus-complete"
        >
          <div className="complete-orb">
            <Sparkles size={32} />
          </div>
          <span className="eyebrow">Session complete</span>
          <h1>
            That was <em>good work.</em>
          </h1>
          <p>
            {minutes} minutes focused. You protected the time, and it counts.
          </p>
          <strong>+{minutes * 2} XP</strong>
          <Button className="primary" onClick={() => select(25)}>
            Start another session <ArrowRight size={15} />
          </Button>
        </motion.div>
      ) : (
        <div className="focus-center">
          <span className="eyebrow">Deep work</span>
          <div className="timer">
            {String(Math.floor(remaining / 60)).padStart(2, "0")}
            <span>:</span>
            {String(remaining % 60).padStart(2, "0")}
          </div>
          <p>One thing. No noise.</p>
          <div className="duration-picker">
            {[25, 45, 60].map((value) => (
              <button
                key={value}
                className={minutes === value ? "active" : ""}
                onClick={() => select(value)}
              >
                {value} min
              </button>
            ))}
          </div>
          <div className="focus-actions">
            <Button
              className="primary focus-cta"
              onClick={() => setRunning(!running)}
            >
              {running ? "Pause" : "Start session"} <ArrowRight size={15} />
            </Button>
            {running && (
              <Button className="ghost" onClick={finish}>
                End session
              </Button>
            )}
          </div>
        </div>
      )}
      <div className="focus-history">
        <SectionTitle
          title="Recent focus"
          meta={`${data.focusSessions.length} sessions`}
        />
        {data.focusSessions.slice(0, 3).map((session) => (
          <div className="history-row" key={session.id}>
            <span className="history-icon">
              <Timer size={15} />
            </span>
            <div>
              <strong>{session.label}</strong>
              <span>{formatShort(session.completedAt)}</span>
            </div>
            <b>{session.duration} min</b>
          </div>
        ))}
      </div>
    </div>
  );
}
function CheckIn() {
  const { data, addCheckIn, addEvent } = useStore();
  const today = new Date().toISOString().slice(0, 10);
  const existing = data.checkIns.find((c) => c.date === today);
  const [mood, setMood] = useState(existing?.mood || 3);
  const [energy, setEnergy] = useState(existing?.energy || 7);
  const [highlight, setHighlight] = useState(existing?.highlight || "");
  const [gratitude, setGratitude] = useState(existing?.gratitude || "");
  const [tomorrow, setTomorrow] = useState(existing?.tomorrow || "");
  const [submitted, setSubmitted] = useState(!!existing);
  const moods = ["😫", "😕", "😐", "🙂", "🤩"];
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!highlight.trim() || !gratitude.trim() || !tomorrow.trim()) return;
    addCheckIn({
      id: existing?.id || uid("checkin"),
      date: today,
      mood,
      energy,
      highlight,
      gratitude,
      tomorrow,
    });
    addEvent({
      id: uid("event"),
      type: "check-in",
      title: "Completed daily check-in",
      detail: "A moment of reflection",
      timestamp: new Date().toISOString(),
    });
    setSubmitted(true);
  };
  return (
    <>
      <PageHeader
        eyebrow={formatDate()}
        title="Daily check-in"
        description="A few honest minutes can change the shape of a day."
      />
      {submitted ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="reflection-summary"
        >
          <div className="summary-glow">{moods[mood - 1]}</div>
          <span className="eyebrow">Reflection saved</span>
          <h2>You made space to notice.</h2>
          <p>That kind of attention compounds too.</p>
          <div className="summary-grid">
            <div>
              <span>Mood</span>
              <strong>{moods[mood - 1]}</strong>
            </div>
            <div>
              <span>Energy</span>
              <strong>{energy}/10</strong>
            </div>
            <div>
              <span>Tomorrow</span>
              <strong>{tomorrow}</strong>
            </div>
          </div>
          <Button className="ghost" onClick={() => setSubmitted(false)}>
            Edit reflection
          </Button>
        </motion.div>
      ) : (
        <form className="checkin-form" onSubmit={submit}>
          <Card>
            <span className="eyebrow">01 · Your state</span>
            <h2>How are you feeling?</h2>
            <div className="mood-picker">
              {moods.map((emoji, i) => (
                <button
                  type="button"
                  key={emoji}
                  className={mood === i + 1 ? "selected" : ""}
                  onClick={() => setMood(i + 1)}
                >
                  {emoji}
                  <small>{["Low", "Off", "Okay", "Good", "Great"][i]}</small>
                </button>
              ))}
            </div>
            <label className="field-label">
              Energy level <strong className="range-value">{energy}/10</strong>
              <input
                type="range"
                min="1"
                max="10"
                value={energy}
                onChange={(e) => setEnergy(Number(e.target.value))}
              />
            </label>
          </Card>
          <Card>
            <span className="eyebrow">02 · Reflection</span>
            <h2>What deserves a little room?</h2>
            <label className="field-label">
              What was your highlight today?
              <textarea
                required
                rows={3}
                value={highlight}
                onChange={(e) => setHighlight(e.target.value)}
                placeholder="A moment, a win, a feeling..."
              />
            </label>
            <label className="field-label">
              What are you grateful for?
              <textarea
                required
                rows={3}
                value={gratitude}
                onChange={(e) => setGratitude(e.target.value)}
                placeholder="Keep it simple."
              />
            </label>
            <label className="field-label">
              What do you want to accomplish tomorrow?
              <textarea
                required
                rows={3}
                value={tomorrow}
                onChange={(e) => setTomorrow(e.target.value)}
                placeholder="One clear intention."
              />
            </label>
            <Button className="primary wide" type="submit">
              Save today's reflection <ArrowRight size={15} />
            </Button>
          </Card>
        </form>
      )}
    </>
  );
}
function Timeline() {
  const { data } = useStore();
  const [filter, setFilter] = useState("all");
  const events = data.timeline.filter(
    (e) => filter === "all" || e.type === filter,
  );
  return (
    <>
      <PageHeader
        eyebrow="A record of showing up"
        title="Timeline"
        description="See the small moments that made up your momentum."
      />
      <div className="timeline-filter">
        {["all", "task", "goal", "habit", "note", "focus", "check-in"].map(
          (f) => (
            <button
              key={f}
              className={filter === f ? "active" : ""}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "Everything" : f.replace("-", " ")}
            </button>
          ),
        )}
      </div>
      <div className="timeline">
        {events.length ? (
          events.map((event, i) => (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="timeline-item"
              key={event.id}
            >
              <div className={`timeline-icon ${event.type}`}>
                {eventIcon[event.type]}
              </div>
              <div className="timeline-line" />
              <div className="timeline-content">
                <span>
                  {new Intl.DateTimeFormat("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  }).format(new Date(event.timestamp))}
                </span>
                <strong>{event.title}</strong>
                <p>{event.detail}</p>
              </div>
            </motion.div>
          ))
        ) : (
          <EmptyState
            icon={<Activity />}
            title="Nothing here yet"
            text="Your activity will collect here as you move through the day."
          />
        )}
      </div>
    </>
  );
}
function Insights() {
  const { data } = useStore();
  const chart = [
    { day: "Mon", tasks: 4, focus: 48 },
    { day: "Tue", tasks: 6, focus: 72 },
    { day: "Wed", tasks: 3, focus: 35 },
    { day: "Thu", tasks: 7, focus: 90 },
    { day: "Fri", tasks: 5, focus: 68 },
    { day: "Sat", tasks: 4, focus: 45 },
    { day: "Sun", tasks: 6, focus: 84 },
  ];
  const total = data.focusSessions.reduce((s, f) => s + f.duration, 0);
  return (
    <>
      <PageHeader
        eyebrow="Patterns, not pressure"
        title="Insights"
        description="A gentle read on where your energy is going."
        action={
          <div className="date-chip">
            <CalendarDays size={15} /> This week <ChevronDown size={14} />
          </div>
        }
      />
      <div className="insight-stats">
        <Stat
          label="Productivity"
          value="78%"
          detail="↑ 18% this week"
          icon={TrendingUp}
        />
        <Stat
          label="Focus time"
          value={`${Math.floor(total / 60)}h ${total % 60}m`}
          detail="↑ 32% this week"
          icon={Timer}
          color="violet"
        />
        <Stat
          label="Habit consistency"
          value="81%"
          detail="↑ 12% this week"
          icon={Flame}
          color="orange"
        />
        <Stat
          label="Goals progress"
          value="68%"
          detail="3 active goals"
          icon={Target}
          color="blue"
        />
      </div>
      <div className="insights-grid">
        <Card className="chart-card wide-chart">
          <SectionTitle
            title="Your rhythm"
            meta="Tasks completed vs focus minutes"
          />
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chart}>
              <defs>
                <linearGradient id="focusGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#b7f34a" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#b7f34a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--line)"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                stroke="var(--muted)"
                axisLine={false}
                tickLine={false}
              />
              <YAxis stroke="var(--muted)" axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: "var(--panel-strong)",
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                  color: "var(--text)",
                }}
              />
              <Area
                type="monotone"
                dataKey="focus"
                stroke="#b7f34a"
                fill="url(#focusGradient)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="tasks"
                stroke="#9f8cff"
                fill="none"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card className="chart-card">
          <SectionTitle title="Tasks by area" meta="This week" />
          <ResponsiveContainer width="100%" height={230}>
            <BarChart
              data={[
                { name: "Work", value: 12 },
                { name: "Learn", value: 8 },
                { name: "Life", value: 5 },
                { name: "Fit", value: 7 },
              ]}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--line)"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                stroke="var(--muted)"
                axisLine={false}
                tickLine={false}
              />
              <YAxis stroke="var(--muted)" axisLine={false} tickLine={false} />
              <Bar dataKey="value" fill="#9f8cff" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="chart-card donut-card">
          <SectionTitle title="Time allocation" meta="This week" />
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height={190}>
              <PieChart>
                <Pie
                  data={[
                    { name: "Deep work", value: 48 },
                    { name: "Learning", value: 27 },
                    { name: "Life admin", value: 15 },
                    { name: "Other", value: 10 },
                  ]}
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={4}
                  dataKey="value"
                >
                  <Cell fill="#b7f34a" />
                  <Cell fill="#9f8cff" />
                  <Cell fill="#ff9b70" />
                  <Cell fill="#4d5869" />
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--panel-strong)",
                    border: "1px solid var(--line)",
                    borderRadius: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <strong>12.4h</strong>
              <span>total</span>
            </div>
          </div>
          <div className="legend-list">
            <span>
              <i className="lime" />
              Deep work <b>48%</b>
            </span>
            <span>
              <i className="violet" />
              Learning <b>27%</b>
            </span>
            <span>
              <i className="orange" />
              Life admin <b>15%</b>
            </span>
          </div>
        </Card>
      </div>
      <Card className="insight-callout">
        <div className="callout-icon">
          <Lightbulb size={19} />
        </div>
        <div>
          <span className="eyebrow">A pattern worth noticing</span>
          <h3>You are most productive between 9 AM and 12 PM.</h3>
          <p>
            Your focus sessions in the morning are 38% longer than your
            afternoon sessions. Protecting that window could make the rest of
            your day feel lighter.
          </p>
        </div>
        <ArrowRight size={18} />
      </Card>
    </>
  );
}
function Settings() {
  const { data, updateUser, reset, clear, exportData } = useStore();
  const [confirm, setConfirm] = useState<"reset" | "clear" | null>(null);
  return (
    <>
      <PageHeader
        eyebrow="Make it yours"
        title="Settings"
        description="Tune LifeOS to work the way your mind works."
      />
      <div className="settings-layout">
        <div className="settings-nav">
          <span className="active">Preferences</span>
          <span>Appearance</span>
          <span>Data & privacy</span>
        </div>
        <div className="settings-content">
          <SettingsSection
            title="Appearance"
            description="Choose how LifeOS feels in different light."
          >
            <div className="theme-options">
              {(["dark", "light", "system"] as const).map((theme) => (
                <button
                  key={theme}
                  className={data.user.theme === theme ? "active" : ""}
                  onClick={() => updateUser({ theme })}
                >
                  {theme === "dark" ? (
                    <Moon size={18} />
                  ) : theme === "light" ? (
                    <Sun size={18} />
                  ) : (
                    <PanelLeftOpen size={18} />
                  )}
                  <span>{theme[0].toUpperCase() + theme.slice(1)}</span>
                  {data.user.theme === theme && <Check size={15} />}
                </button>
              ))}
            </div>
          </SettingsSection>
          <SettingsSection
            title="Preferences"
            description="Small choices that make the system feel like yours."
          >
            <div className="setting-row">
              <div>
                <strong>Default task view</strong>
                <span>Choose what opens when you visit tasks.</span>
              </div>
              <select
                value={data.user.defaultTaskView}
                onChange={(e) =>
                  updateUser({
                    defaultTaskView: e.target.value as
                      "list" | "board" | "calendar",
                  })
                }
              >
                <option value="list">List</option>
                <option value="board">Board</option>
                <option value="calendar">Calendar</option>
              </select>
            </div>
            <div className="setting-row">
              <div>
                <strong>Notifications</strong>
                <span>Get gentle reminders for your focus and habits.</span>
              </div>
              <button
                className={`switch ${data.user.notifications ? "on" : ""}`}
                onClick={() =>
                  updateUser({ notifications: !data.user.notifications })
                }
              >
                <span />
              </button>
            </div>
          </SettingsSection>
          <SettingsSection
            title="Your data"
            description="Your data lives in this browser. Take it with you anytime."
          >
            <div className="data-actions">
              <Button className="secondary" onClick={exportData}>
                <Download size={16} /> Export JSON
              </Button>
              <Button className="ghost" onClick={() => setConfirm("reset")}>
                Reset demo data
              </Button>
              <Button
                className="danger-button"
                onClick={() => setConfirm("clear")}
              >
                <Trash2 size={16} /> Clear all data
              </Button>
            </div>
          </SettingsSection>
        </div>
      </div>
      {confirm && (
        <ConfirmDialog
          title={confirm === "reset" ? "Reset demo data?" : "Clear all data?"}
          text={
            confirm === "reset"
              ? "Your local changes will be replaced with the original LifeOS experience."
              : "This removes every task, note, goal, and reflection from this browser."
          }
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            confirm === "reset" ? reset() : clear();
            setConfirm(null);
          }}
        />
      )}
    </>
  );
}
function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="settings-section">
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      {children}
    </section>
  );
}
function CommandPalette({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { data, updateUser } = useStore();
  const [query, setQuery] = useState("");
  const actions = [
    {
      label: "Create a task",
      icon: Plus,
      action: () => {
        onClose();
        window.dispatchEvent(new CustomEvent("lifeos:new-task"));
        navigate("/tasks");
      },
    },
    ...navItems.map(({ label, icon: Icon, to }) => ({
      label: `Go to ${label}`,
      icon: Icon,
      action: () => {
        onClose();
        navigate(to);
      },
    })),
    {
      label: "Toggle theme",
      icon: Moon,
      action: () => {
        updateUser({ theme: data.user.theme === "dark" ? "light" : "dark" });
        onClose();
      },
    },
  ];
  const filtered = actions.filter((a) =>
    a.label.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="palette-overlay"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: -15, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        className="palette"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="palette-search">
          <Search size={18} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search LifeOS..."
          />
          <kbd>ESC</kbd>
        </div>
        <div className="palette-results">
          {filtered.map((action) => (
            <button key={action.label} onClick={action.action}>
              <action.icon size={17} />
              <span>{action.label}</span>
              <ChevronRight size={15} />
            </button>
          ))}
          {!filtered.length && (
            <div className="palette-empty">No commands found</div>
          )}
        </div>
        <div className="palette-foot">
          <span>
            <kbd>↑↓</kbd> Navigate
          </span>
          <span>
            <kbd>↵</kbd> Select
          </span>
          <span>
            <kbd>ESC</kbd> Close
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
function EmptyState({
  icon,
  title,
  text,
  action,
  onAction,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        <Button className="secondary" onClick={onAction}>
          {action} <ArrowRight size={15} />
        </Button>
      )}
    </div>
  );
}
function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-overlay"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{title}</h2>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}
function ConfirmDialog({
  title,
  text,
  onCancel,
  onConfirm,
}: {
  title: string;
  text: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="modal-intro">{text}</p>
      <div className="modal-actions">
        <Button className="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button className="danger-button" onClick={onConfirm}>
          Confirm
        </Button>
      </div>
    </Modal>
  );
}

export default App;
