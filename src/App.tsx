import { useEffect, useState } from 'react';
import { supabase } from './utils/supabaseClient.ts';
import KanbanBoard from '/Users/Norma/kanban-board/src/components/KanbandBoard';
import NewTaskModal from '/Users/Norma/kanban-board/src/components/NewTaskModal';   
import './App.css'


function App() {
 const [loading, setLoading] = useState(true);
 const [userId, setUserId] = useState<string | null>(null);
 const [tasks, setTasks] = useState<any[]>([]);
 const [isModalOpen, setIsModalOpen] = useState(false);


 const initializeGuestAccount = async () => {
      // 1. Check if a session already exists (from a previous visit)
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        // Welcome back! Use the existing guest ID
        setUserId(session.user.id);
      } else {
        // 2. First time visiting! Create a new anonymous guest account
        const { data, error } = await supabase.auth.signInAnonymously();
        
        if (error) {
          console.error("Error creating guest account:", error.message);
        } else if (data.user) {
          setUserId(data.user.id);
        }
      }
      
      setLoading(false);
  };

  initializeGuestAccount();

  useEffect(() => {
    // Don't fetch until we have a securely logged-in guest user
    if (!userId) return;

    const fetchTasks = async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false }); // Newest tasks first
      
      if (error) {
        console.error("Error fetching tasks:", error);
      } else {
        setTasks(data || []);
      }
    };

    fetchTasks();

  }, [userId]);

// Update the function signature to accept the object
  const handleAddTask = async (taskData: { title: string; description: string; priority: string; due_date: string | null }) => {
    if (!userId) return;

    // Merge the form data with the required database fields
    const newTask = {
      ...taskData,      // Spreads title, description, priority, due_date
      status: 'todo',   // Always starts in 'To Do'
      user_id: userId,  // Ties the task to the guest session!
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


  // Show a loading state while Supabase creates/fetches the user
  if (loading) {
    return <div className="p-10 text-center">Loading board...</div>;
  }

  
return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <header className="mb-8 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Task Board</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors shadow-sm"
        >
          + New Task
        </button>
      </header>
      
      {/* Pass the tasks and the updater function to your cleanly separated UI component */}
      <KanbanBoard tasks={tasks} setTasks={setTasks} />

      <NewTaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAddTask={handleAddTask} 
      />
    </div>
  );
  
}

export default App
