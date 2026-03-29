import type { Task } from '../types';

// Helper to color-code priority badges
const getPriorityColor = (priority?: string) => {
  switch (priority) {
    case 'high': return 'bg-red-100 text-red-700 border-red-200';
    case 'low': return 'bg-green-100 text-green-700 border-green-200';
    default: return 'bg-blue-100 text-blue-700 border-blue-200'; 
  }
};

type TaskCardProps = {
  task: Task;
  provided: any; // Passed down from the Drag-and-Drop library
  snapshot: any; // Passed down from the Drag-and-Drop library
};

export default function TaskCard({ task, provided, snapshot }: TaskCardProps) {
  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      // The CSS changes slightly if the user is actively dragging it!
      className={`bg-white p-4 rounded-lg border transition-all ${
        snapshot.isDragging ? 'shadow-lg rotate-2 border-blue-400' : 'shadow-sm border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        {task.priority && (
          <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold border ${getPriorityColor(task.priority)}`}>
            {task.priority}
          </span>
        )}
        {task.due_date && (
          <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            {new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>

      <h3 className="font-semibold text-gray-800 text-sm leading-snug">
        {task.title}
      </h3>

      {task.description && (
        <p className="text-xs text-gray-500 mt-2 line-clamp-2">
          {task.description}
        </p>
      )}
    </div>
  );
}