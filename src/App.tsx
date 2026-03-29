import { useEffect, useState } from 'react';
import { supabase } from './utils/supabaseClient';
import KanbanBoard from './components/KanbandBoard'; 
import NewTaskModal from './components/NewTaskModal'; 
import type { Task, TaskInput } from './types'; 

export default function App() {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]); 
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  useEffect(() => {
    const initializeApp = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      let currentUserId = session?.user?.id;

      if (!currentUserId) {
        const { data, error } = await supabase.auth.signInAnonymously();
        if (error) console.error("Error creating guest account:", error.message);
        currentUserId = data?.user?.id;
      }

      if (currentUserId) {
        setUserId(currentUserId);
        
        const { data: tasksData, error: tasksError } = await supabase
          .from('tasks')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (tasksError) {
          console.error("Error fetching tasks:", tasksError.message);
        } else {
          setTasks(tasksData || []);
        }
      }
      setLoading(false);
    };

    initializeApp();
  }, []);

  const handleAddTask = async (taskData: TaskInput) => {
    if (!userId) return;

    const newTask = {
      ...taskData,
      status: 'todo',
      user_id: userId,
    };

    const { data, error } = await supabase
      .from('tasks')
      .insert([newTask])
      .select()
      .single();

    if (error) {
      console.error("Error adding task:", error.message);
    } else if (data) {
      setTasks((prevTasks) => [data, ...prevTasks]);
    }
  };

  // --------------------------------------------------------
  // NEW: Calculate Board Stats (Derived from existing state)
  // --------------------------------------------------------
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  
  // Calculate overdue: Due date exists, status is NOT done, and date is before today
  const overdueTasks = tasks.filter(t => {
    if (!t.due_date || t.status === 'done') return false;
    const todayStr = new Date().toISOString().split('T')[0]; // Gets 'YYYY-MM-DD'
    return t.due_date < todayStr;
  }).length;
  // --------------------------------------------------------

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 animate-pulse">Loading your workspace...</p>
      </div>
    );
  }

  return (
    <main className="p-8 bg-gray-50 min-h-screen font-sans">
      <div className="max-w-7xl mx-auto">
        
        <header className="mb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Task Board</h1>
            <p className="text-sm text-gray-500 mt-1">Guest Session: {userId?.substring(0,8)}...</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 items-center w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <svg className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              <input 
                type="text" 
                placeholder="Search tasks..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full shadow-sm"
              />
            </div>
            
            <select 
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full sm:w-auto bg-white shadow-sm"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="normal">Normal Priority</option>
              <option value="low">Low Priority</option>
            </select>

            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium w-full sm:w-auto whitespace-nowrap"
            >
              + New Task
            </button>
          </div>
        </header>

        {/* -------------------------------------------------------- */}
        {/* NEW: Stats Summary Row */}
        {/* -------------------------------------------------------- */}
        <div className="flex gap-4 mb-8">
          <div className="bg-white border border-gray-200 px-4 py-3 rounded-lg shadow-sm flex items-center gap-3 w-48">
            <div className="bg-blue-100 text-blue-600 p-2 rounded-md">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Total Tasks</p>
              <p className="text-xl font-bold text-gray-800">{totalTasks}</p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 px-4 py-3 rounded-lg shadow-sm flex items-center gap-3 w-48">
            <div className="bg-green-100 text-green-600 p-2 rounded-md">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Completed</p>
              <p className="text-xl font-bold text-gray-800">{completedTasks}</p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 px-4 py-3 rounded-lg shadow-sm flex items-center gap-3 w-48">
            <div className={`${overdueTasks > 0 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'} p-2 rounded-md transition-colors`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Overdue</p>
              <p className={`text-xl font-bold ${overdueTasks > 0 ? 'text-red-600' : 'text-gray-800'}`}>{overdueTasks}</p>
            </div>
          </div>
        </div>
        {/* -------------------------------------------------------- */}
        
        <KanbanBoard tasks={filteredTasks} setTasks={setTasks} />

        <NewTaskModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onAddTask={handleAddTask} 
        />
      </div>
    </main>
  );
}