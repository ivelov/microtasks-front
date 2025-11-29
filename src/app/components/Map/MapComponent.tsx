"use client";
import { createCustomIcon, fixLeafletIcons } from "@/lib/leaflet";
import { useEffect, useMemo } from "react";
import L from 'leaflet';
import { TileLayer, Marker, Popup, Polyline, useMap, MapContainer } from 'react-leaflet';
import { useAppSelector } from "@/lib/hooks";
import { selectTasks } from "@/lib/features/tasks/tasksSlice";

export default function Map() {
    const MOCK_USER_START_POS = { lat: 50.41420606283159, lng: 30.430412292480472 }; // Kyiv

    const ICONS = {
        default: createCustomIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png'),
        selected: createCustomIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png'),
        start: createCustomIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png'),
    };

    const map = useMap();
    const tasks = useAppSelector(selectTasks);

    const { selectedTaskIds, optimizedPath } = useAppSelector((state) => state.path);

    const pathCoordinates = useMemo(() => {
        const coords = optimizedPath?.map(t => ({ lat: t.latitude, lng: t.longitude })) || [];
        if (coords.length > 0) coords.unshift({ lat: MOCK_USER_START_POS.lat, lng: MOCK_USER_START_POS.lng });
        return coords;
    }, [MOCK_USER_START_POS.lat, MOCK_USER_START_POS.lng, optimizedPath]);

    // Fix Icons on mount
    useEffect(() => { fixLeafletIcons(); }, []);

    // Auto-fit bounds
    useEffect(() => {
        if (pathCoordinates.length > 0) {
            const bounds = L.latLngBounds(pathCoordinates);
            map.fitBounds(bounds, { padding: [100, 100], maxZoom: 15 });
        } else if (tasks?.length > 0) {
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
            {tasks?.map((task) => {
                const isSelected = selectedTaskIds.includes(task.id);
                const isOptimized = optimizedPath?.find(t => t.id === task.id);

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
                                    <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">{task.estimatedDurationMinutes}m</span>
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