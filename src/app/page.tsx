"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { configureStore, createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import { 
  Loader2, 
  MapPin, 
  DollarSign, 
  Clock, 
  Brain, 
  List, 
  X, 
  Navigation,
  Layers,
  Search
} from 'lucide-react';

// --- LEAFLET CSS & SETUP ---
// In a real Next.js app, import 'leaflet/dist/leaflet.css' in your layout.tsx or globals.css
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default Leaflet markers in Webpack/Next.js environments
const fixLeafletIcons = () => {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });
};

// Custom Icons
const createCustomIcon = (colorUrl) => new L.Icon({
  iconUrl: colorUrl,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const ICONS = {
  default: createCustomIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png'),
  selected: createCustomIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png'),
  start: createCustomIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png'),
};

// ======================================================================
// 1. API & UTILS
// ======================================================================

const API_BASE_URL = process.env.API_BASE_URL; 
const MOCK_USER_ID = 'mock-user-id-123';
const MOCK_USER_START_POS = { lat: 40.7128, lng: -74.0060 }; // NYC

const api = {
  fetchNearbyTasks: async ({ lat, lng, radius }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/tasks/nearby?lat=${lat}&lng=${lng}&radius=${radius}`);
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json();
    } catch (e) {
      console.warn("API Error (Using Mock Data):", e);
      // Fallback Mock Data
      return [
        { id: '1', title: 'Buy Groceries', reward: 15, latitude: 40.715, longitude: -74.002, estimated_duration_minutes: 30 },
        { id: '2', title: 'Paint Wall Mural', reward: 150, latitude: 40.710, longitude: -74.005, estimated_duration_minutes: 180 },
        { id: '3', title: 'Deliver Package', reward: 25, latitude: 40.718, longitude: -74.008, estimated_duration_minutes: 45 },
        { id: '4', title: 'Walk Dog', reward: 20, latitude: 40.722, longitude: -74.010, estimated_duration_minutes: 20 },
        { id: '5', title: 'Fix Computer', reward: 80, latitude: 40.705, longitude: -74.001, estimated_duration_minutes: 60 },
      ];
    }
  },

  fetchOptimalPath: async ({ taskIds, startLatitude, startLongitude, userId }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/pathfinding/optimize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskIds, startLatitude, startLongitude, userId }),
      });
      if (!response.ok) throw new Error('Failed to optimize');
      return response.json();
    } catch (e) {
      console.warn("API Error (Returning unoptimized):", e);
      return []; 
    }
  },
};

// ======================================================================
// 2. REDUX SLICES
// ======================================================================

// --- Tasks Slice ---
export const fetchNearbyTasks = createAsyncThunk('tasks/fetchNearby', async (params) => {
  return await api.fetchNearbyTasks(params);
});

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: { items: [], status: 'idle' },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNearbyTasks.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchNearbyTasks.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchNearbyTasks.rejected, (state) => { state.status = 'failed'; });
  },
});

// --- Path Slice ---
export const fetchOptimalPath = createAsyncThunk('path/fetchOptimal', async (params) => {
  return await api.fetchOptimalPath(params);
});

const pathSlice = createSlice({
  name: 'path',
  initialState: { selectedTaskIds: [], optimizedPath: [], status: 'idle' },
  reducers: {
    toggleTaskSelection: (state, action) => {
      const taskId = action.payload;
      const index = state.selectedTaskIds.indexOf(taskId);
      if (index >= 0) state.selectedTaskIds.splice(index, 1);
      else state.selectedTaskIds.push(taskId);
    },
    clearPath: (state) => {
      state.selectedTaskIds = [];
      state.optimizedPath = [];
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOptimalPath.pending, (state) => { state.status = 'loading'; state.optimizedPath = []; })
      .addCase(fetchOptimalPath.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.optimizedPath = action.payload;
      })
      .addCase(fetchOptimalPath.rejected, (state) => { state.status = 'failed'; });
  },
});

const store = configureStore({
  reducer: { tasks: tasksSlice.reducer, path: pathSlice.reducer },
});

// ======================================================================
// 3. COMPONENTS
// ======================================================================

/**
 * Task Card Component
 * Displays individual task details in the sidebar
 */
function TaskCard({ task, isSelected }) {
  const dispatch = useDispatch();
  
  return (
    <div className={`
      relative p-4 rounded-xl border transition-all duration-200 cursor-pointer group
      ${isSelected 
        ? 'bg-blue-50 border-blue-500 shadow-md ring-1 ring-blue-500' 
        : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-sm'
      }
    `}
    onClick={() => dispatch(pathSlice.actions.toggleTaskSelection(task.id))}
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
          <span>{task.estimated_duration_minutes}m</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Sidebar Component
 * Collapsible sidebar for controls and task list
 */
function Sidebar() {
  const dispatch = useDispatch();
  const { items: tasks, status: tasksStatus } = useSelector((state) => state.tasks);
  const { selectedTaskIds, optimizedPath, status: pathStatus } = useSelector((state) => state.path);
  const [isOpen, setIsOpen] = useState(true);

  // Initial Fetch
  useEffect(() => {
    dispatch(fetchNearbyTasks({ ...MOCK_USER_START_POS, radius: 10 }));
  }, [dispatch]);

  const handleOptimize = () => {
    if (selectedTaskIds.length < 1) return;
    dispatch(fetchOptimalPath({
      taskIds: selectedTaskIds,
      startLatitude: MOCK_USER_START_POS.lat,
      startLongitude: MOCK_USER_START_POS.lng,
      userId: MOCK_USER_ID,
    }));
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="absolute top-6 left-6 z-[1000] bg-white text-slate-700 p-3 rounded-xl shadow-xl hover:bg-slate-50 transition-all border border-slate-200"
      >
        <Layers className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="absolute top-0 left-0 h-full w-full sm:w-[400px] bg-white z-[1000] shadow-2xl flex flex-col border-r border-slate-200 animate-in slide-in-from-left duration-300">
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

        <button
          onClick={() => dispatch(fetchNearbyTasks({ ...MOCK_USER_START_POS, radius: 10 }))}
          className="w-full flex justify-center items-center gap-2 bg-slate-900 text-white text-sm font-medium py-3 px-4 rounded-xl hover:bg-slate-800 transition-all"
        >
          {tasksStatus === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          Find Nearby Tasks
        </button>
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
          />
        ))}
        
        {tasks.length === 0 && tasksStatus === 'succeeded' && (
          <div className="text-center py-10 text-slate-400">
            <MapPin className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>No tasks found in this area</p>
          </div>
        )}
      </div>

      {/* Footer / Optimization Panel */}
      <div className="p-4 bg-white border-t border-slate-100 pb-8">
        {optimizedPath.length > 0 ? (
          <div className="mb-4 bg-green-50 rounded-xl p-4 border border-green-100">
            <h4 className="text-sm font-bold text-green-800 mb-2 flex items-center gap-2">
              <Brain className="w-4 h-4" /> AI Optimized Route
            </h4>
            <div className="flex gap-2 overflow-x-auto py-2">
              {optimizedPath.map((t, i) => (
                <div key={t.id} className="flex-shrink-0 text-xs bg-white text-green-700 px-3 py-1.5 rounded-full border border-green-200 font-medium shadow-sm">
                  {i + 1}. {t.title}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex justify-between items-center mb-4 px-2">
            <span className="text-sm text-slate-500">Selected: <b className="text-slate-900">{selectedTaskIds.length}</b></span>
            {selectedTaskIds.length > 0 && (
              <button 
                onClick={() => dispatch(pathSlice.actions.clearPath())}
                className="text-xs text-red-500 hover:text-red-700 font-medium"
              >
                Clear Selection
              </button>
            )}
          </div>
        )}

        <button
          onClick={handleOptimize}
          disabled={selectedTaskIds.length === 0 || pathStatus === 'loading'}
          className={`
            w-full flex justify-center items-center gap-2 font-bold py-4 px-6 rounded-xl shadow-lg shadow-blue-500/20 transition-all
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

/**
 * Map Component
 * Handles the logic for markers, polylines, and auto-centering
 */
function MapContent() {
  const { items: tasks } = useSelector((state) => state.tasks);
  const { selectedTaskIds, optimizedPath } = useSelector((state) => state.path);
  const map = useMap();

  const pathCoordinates = useMemo(() => {
    const coords = optimizedPath.map(t => [t.latitude, t.longitude]);
    if (coords.length > 0) coords.unshift([MOCK_USER_START_POS.lat, MOCK_USER_START_POS.lng]);
    return coords;
  }, [optimizedPath]);

  // Fix Icons on mount
  useEffect(() => { fixLeafletIcons(); }, []);

  // Auto-fit bounds
  useEffect(() => {
    if (pathCoordinates.length > 0) {
      const bounds = L.latLngBounds(pathCoordinates);
      map.fitBounds(bounds, { padding: [100, 100], maxZoom: 15 });
    } else if (tasks.length > 0) {
      const bounds = L.latLngBounds(tasks.map(t => [t.latitude, t.longitude]));
      // Add start pos to bounds so we don't lose the user
      bounds.extend([MOCK_USER_START_POS.lat, MOCK_USER_START_POS.lng]);
      map.fitBounds(bounds, { padding: [80, 80], maxZoom: 14 });
    }
  }, [tasks, pathCoordinates, map]);

  return (
    <>
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />

      {/* Start Position */}
      <Marker position={[MOCK_USER_START_POS.lat, MOCK_USER_START_POS.lng]} icon={ICONS.start}>
        <Popup className="font-sans">
          <div className="text-center">
            <div className="font-bold text-slate-800">Start Location</div>
            <div className="text-xs text-slate-500">You are here</div>
          </div>
        </Popup>
      </Marker>

      {/* Task Markers */}
      {tasks.map((task) => {
        const isSelected = selectedTaskIds.includes(task.id);
        const isOptimized = optimizedPath.find(t => t.id === task.id);
        
        return (
          <Marker
            key={task.id}
            position={[task.latitude, task.longitude]}
            icon={isSelected ? ICONS.selected : ICONS.default}
            opacity={isSelected || isOptimized ? 1 : 0.7}
          >
            <Popup offset={[0, -20]}>
              <div className="p-1 min-w-[150px]">
                <h3 className="font-bold text-slate-800 mb-1">{task.title}</h3>
                <div className="flex gap-2 mb-2">
                  <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-medium">${task.reward}</span>
                  <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">{task.estimated_duration_minutes}m</span>
                </div>
                <p className="text-xs text-slate-500 leading-snug mb-2">
                  Complete this task to earn rewards.
                </p>
              </div>
            </Popup>
          </Marker>
        );
      })}

      {/* Route Line */}
      {pathCoordinates.length > 0 && (
        <Polyline 
          positions={pathCoordinates} 
          pathOptions={{ 
            color: '#2563eb', // Blue-600
            weight: 5,
            opacity: 0.8,
            dashArray: '10, 10', 
            lineCap: 'round'
          }} 
        />
      )}
    </>
  );
}

// ======================================================================
// 4. MAIN PAGE COMPONENT
// ======================================================================

export default function NextPage() {
  const [mounted, setMounted] = useState(false);

  // Next.js Hydration Fix:
  // Leaflet relies on window/document which aren't available during SSR.
  // We wait until the component is mounted on the client to render the Map.
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Provider store={store}>
      <div className="flex h-screen w-screen bg-slate-100 font-sans overflow-hidden relative">
        <Sidebar />
        
        {/* Main Content Area */}
        <div className="flex-1 relative z-0">
          {mounted ? (
            <MapContainer 
              center={[MOCK_USER_START_POS.lat, MOCK_USER_START_POS.lng]} 
              zoom={13} 
              className="h-full w-full outline-none"
              zoomControl={false} // We can add custom zoom controls if needed
            >
              <MapContent />
            </MapContainer>
          ) : (
            // SSR Loading State
            <div className="h-full w-full flex items-center justify-center bg-slate-200">
              <div className="text-center">
                <Loader2 className="w-10 h-10 animate-spin text-slate-400 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">Loading Map Data...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Provider>
  );
}