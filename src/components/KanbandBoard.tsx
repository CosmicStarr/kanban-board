import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { supabase } from '/Users/Norma/kanban-board/src/utils/supabaseClient';
import TaskCard from './TaskCard';
import type { Task } from '../types';


export type UUID = string;



const COLUMNS = ['todo', 'in_progress', 'in_review', 'done'];

export default function KanbanBoard({ tasks, setTasks }: { tasks: Task[], setTasks: any }) {

const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStatus = destination.droppableId as Task['status'];
    
    // CRUCIAL FIX: Use the prevTasks callback so we don't accidentally erase 
    // tasks that are currently hidden by the search filter!
    setTasks((prevTasks: Task[]) => 
      prevTasks.map(task => 
        task.id === draggableId ? { ...task, status: newStatus } : task
      )
    );

    // Database Update
    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', draggableId);

    if (error) console.error("Failed to update task:", error);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-6 overflow-x-auto pb-4">
        {COLUMNS.map((columnId) => (
          <Droppable key={columnId} droppableId={columnId}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`flex-shrink-0 w-80 p-4 rounded-xl transition-colors min-h-[500px] ${
                  snapshot.isDraggingOver ? 'bg-gray-200' : 'bg-gray-100'
                }`}
              >
                <h2 className="font-bold text-gray-700 text-sm tracking-wide uppercase mb-4 flex justify-between items-center">
                  {columnId.replace('_', ' ')}
                  <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                    {tasks.filter(t => t.status === columnId).length}
                  </span>
                </h2>
                
                <div className="space-y-3">
                  {tasks
                    .filter(task => task.status === columnId)
                    .map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided, snapshot) => (
                          <TaskCard 
                            task={task} 
                            provided={provided} 
                            snapshot={snapshot} 
                          />
                        )}
                      </Draggable>
                    ))}
                  {provided.placeholder}
                </div>
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}