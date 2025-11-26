import { Task } from "@/lib/features/api/dto/tasks";
import {
  DollarSign,
  Clock,
  Navigation
} from 'lucide-react';

type TaskCardProps = {
  task: Task
  isSelected: boolean;
  onSelect: (taskId: string) => void;
}

export default function TaskCard({ task, isSelected, onSelect }: TaskCardProps) {

  return (
    <div className={`
      relative p-4 rounded-xl border transition-all duration-200 cursor-pointer group
      ${isSelected
        ? 'bg-blue-50 border-blue-500 shadow-md ring-1 ring-blue-500'
        : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-sm'
      }
    `}
      onClick={() => onSelect(task.id)}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-bold text-slate-800 text-sm">{task.title}</h3>
        {isSelected && (
          <span className="bg-blue-600 text-white p-1 rounded-full">
            <Navigation className="w-3 h-3" />
          </span>
        )}
      </div>

      <div className="flex items-center gap-4 text-xs text-slate-600">
        <div className="flex items-center gap-1.5 font-medium text-green-700 bg-green-50 px-2 py-1 rounded-md">
          <DollarSign className="w-3.5 h-3.5" />
          <span>${task.reward}</span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md">
          <Clock className="w-3.5 h-3.5" />
          <span>{task.estimatedDurationMinutes}m</span>
        </div>
      </div>
    </div>
  );
}