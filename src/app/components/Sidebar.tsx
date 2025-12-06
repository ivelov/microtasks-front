
"use client";
import {
    Loader2,
    MapPin,
    Brain,
    X,
    Navigation,
    Layers,
    Search,
    LogIn,
    LogOut,
    UserPlus,
    Plus
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAuthenticated, clearToken } from '@/lib/auth';
import TaskCard from './Tasks/TaskCard';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { fetchNearbyTasks, selectIsLoading, selectTasks } from '@/lib/features/tasks/tasksSlice';
import { useEffect, useState } from 'react';
import { clearPath, fetchOptimalPath, selectAllTasks, toggleTaskSelection } from '@/lib/features/path/pathSlice';

export default function Sidebar() {
    const MOCK_USER_START_POS = { lat: 50.41420606283159, lng: 30.430412292480472 }; // Kyiv
    const dispatch = useAppDispatch();
    const router = useRouter();
    const tasks = useAppSelector(selectTasks);
    const tasksIsLoading = useAppSelector(selectIsLoading);

    const { selectedTaskIds, optimizedPath, status: pathStatus } = useAppSelector((state) => state.path);
    const [isOpen, setIsOpen] = useState(true);
    const [authenticated, setAuthenticated] = useState(false);
    const [ignoreUserSkills, setIgnoreUserSkills] = useState(false);
    const [maxTimeMinutes, setMaxTimeMinutes] = useState(120); // Default 2 hours
    const [movementSpeed, setMovementSpeed] = useState(5); // Default 5 km/h

    useEffect(() => {
        setAuthenticated(isAuthenticated());
    }, []);

    const handleSignOut = () => {
        clearToken();
        setAuthenticated(false);
        router.push('/login');
    };

    // Initial Fetch
    useEffect(() => {
        dispatch(clearPath());
        dispatch(fetchNearbyTasks({ ...MOCK_USER_START_POS, radius: 10, ignoreUserSkills }));
    }, [dispatch, ignoreUserSkills]);

    const handleOptimize = () => {
        if (selectedTaskIds.length < 1) return;
        dispatch(fetchOptimalPath({
            taskIds: selectedTaskIds,
            startLatitude: MOCK_USER_START_POS.lat,
            startLongitude: MOCK_USER_START_POS.lng,
            maxTimeMinutes,
            movementSpeed
        }));
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="absolute top-6 left-6 z-1000 bg-white text-slate-700 p-3 rounded-xl shadow-xl hover:bg-slate-50 transition-all border border-slate-200"
            >
                <Layers className="w-6 h-6" />
            </button>
        );
    }

    return (
        <div className="absolute top-0 left-0 h-full w-full sm:w-[400px] bg-white z-1000 shadow-2xl flex flex-col border-r border-slate-200 animate-in slide-in-from-left duration-300">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 bg-white">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                        <div className="bg-blue-600 p-2 rounded-lg">
                            <Navigation className="w-5 h-5 text-white" />
                        </div>
                        <h1 className="text-xl font-bold text-slate-900 tracking-tight">TaskPath</h1>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                 {/* Auth Status */}
                <div className="mt-4 pt-4 border-t border-slate-100 mb-2">
                    {authenticated ? (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-sm text-green-600">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    <span className="font-medium">Signed In</span>
                                </div>
                                <button
                                    onClick={handleSignOut}
                                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-600 transition-colors"
                                >
                                    <LogOut className="w-3.5 h-3.5" />
                                    Sign Out
                                </button>
                            </div>
                            <Link
                                href="/create-task"
                                className="w-full flex items-center justify-center gap-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 py-2.5 px-4 rounded-lg transition-all shadow-sm"
                            >
                                <Plus className="w-4 h-4" />
                                Create Task
                            </Link>
                        </div>
                    ) : (
                        <div className="flex gap-2">
                            <Link
                                href="/login"
                                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-600 py-2 px-3 rounded-lg hover:bg-blue-50 transition-all border border-slate-200"
                            >
                                <LogIn className="w-3.5 h-3.5" />
                                Sign In
                            </Link>
                            <Link
                                href="/register"
                                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 py-2 px-3 rounded-lg transition-all"
                            >
                                <UserPlus className="w-3.5 h-3.5" />
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>
                <button
                    onClick={() => {
                        dispatch(clearPath());
                        dispatch(fetchNearbyTasks({ ...MOCK_USER_START_POS, radius: 10, ignoreUserSkills }));
                    }}
                    className="w-full flex justify-center items-center gap-2 bg-slate-900 text-white text-sm font-medium py-3 px-4 rounded-xl hover:bg-slate-800 transition-all"
                >
                    {tasksIsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    Find Nearby Tasks
                </button>
                {/* Ignore User Skills Toggle */}
                {authenticated && (
                    <div className="mt-3 flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <label htmlFor="ignoreSkills" className="text-sm text-slate-700 font-medium cursor-pointer">
                            Show only relevant tasks
                        </label>
                        <button
                            id="ignoreSkills"
                            onClick={() => setIgnoreUserSkills(!ignoreUserSkills)}
                            className={`relative w-11 h-6 rounded-full transition-colors ${!ignoreUserSkills ? 'bg-blue-600' : 'bg-slate-300'
                                }`}
                        >
                            <span
                                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${!ignoreUserSkills ? 'translate-x-5' : 'translate-x-0'
                                    }`}
                            />
                        </button>
                    </div>
                )}



               
            </div>

            {/* Task List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
                    Nearby Opportunities ({tasks.length})
                </div>

                {tasks.map(task => (
                    <TaskCard
                        key={task.id}
                        task={task}
                        isSelected={selectedTaskIds.includes(task.id)}
                        onSelect={(taskId) => dispatch(toggleTaskSelection(taskId))}
                    />
                ))}

                {tasks.length === 0 && !tasksIsLoading && (
                    <div className="text-center py-10 text-slate-400">
                        <MapPin className="w-10 h-10 mx-auto mb-2 opacity-50" />
                        <p>No tasks found in this area</p>
                    </div>
                )}
            </div>

            {/* Footer / Optimization Panel */}
            <div className="p-4 bg-white border-t border-slate-100 pb-8">
                {/* Time Range and Movement Speed */}
                <div className="mt-3 space-y-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div>
                        <label htmlFor="timeRange" className="text-xs text-slate-600 font-medium block mb-2">
                            Max Time: {maxTimeMinutes < 60 ? `${maxTimeMinutes} mins` : `${(maxTimeMinutes / 60).toFixed(1)} hours`}
                        </label>
                        <input
                            id="timeRange"
                            type="range"
                            min="10"
                            max="720"
                            step="10"
                            value={maxTimeMinutes}
                            onChange={(e) => setMaxTimeMinutes(Number(e.target.value))}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                        <div className="flex justify-between text-xs text-slate-400 mt-1">
                            <span>10m</span>
                            <span>12h</span>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="movementSpeed" className="text-xs text-slate-600 font-medium block mb-2">
                            Movement Speed (km/h)
                        </label>
                        <input
                            id="movementSpeed"
                            type="number"
                            min="1"
                            max="50"
                            step="0.5"
                            value={movementSpeed}
                            onChange={(e) => setMovementSpeed(Number(e.target.value))}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="15"
                        />
                    </div>
                </div>

                {optimizedPath.length > 0 ? (
                    <div className="mb-4 bg-green-50 rounded-xl p-4 border border-green-100">
                        <h4 className="text-sm font-bold text-green-800 mb-2 flex items-center gap-2">
                            <Brain className="w-4 h-4" /> AI Optimized Route
                        </h4>
                        <div className="flex gap-2 overflow-x-auto py-2">
                            {optimizedPath.map((t, i) => (
                                <div key={t.id} className="shrink-0 text-xs bg-white text-green-700 px-3 py-1.5 rounded-full border border-green-200 font-medium shadow-sm">
                                    {i + 1}. {t.title}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="flex justify-between items-center mb-4 px-2">
                        <span className="text-sm text-slate-500">Selected: <b className="text-slate-900">{selectedTaskIds.length}</b></span>
                        <button
                            onClick={() => dispatch(selectAllTasks(tasks.map(task => task.id)))}
                            className="text-xs text-green-500 hover:text-green-700 font-medium"
                        >
                            Select all
                        </button>
                        {selectedTaskIds.length > 0 ? (
                            <button
                                onClick={() => dispatch(clearPath())}
                                className="text-xs text-red-500 hover:text-red-700 font-medium"
                            >
                                Clear Selection
                            </button>
                        ) : <div className="opacity-0 cursor-default">Clear Selection</div>}
                    </div>
                )}

                <button
                    onClick={handleOptimize}
                    disabled={selectedTaskIds.length === 0 || pathStatus === 'loading'}
                    className={`w-full flex justify-center items-center gap-2 font-bold
                                py-4 px-6 rounded-xl shadow-lg shadow-blue-500/20 transition-all
                        ${selectedTaskIds.length > 0
                            ? 'bg-blue-600 hover:bg-blue-700 text-white translate-y-0'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }
                                `}
                >
                    {pathStatus === 'loading' ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <>
                            <Brain className="w-5 h-5" />
                            Generate Optimal Path
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}