
"use client";
import { useState } from 'react';
import { Provider } from 'react-redux';

import Sidebar from './components/Sidebar';
import Map from './components/Map';
import { makeStore } from '@/lib/store';

export default function NextPage() {
  const [store] = useState(() => makeStore());

  return (
    <Provider store={store}>
      <div className="flex h-screen w-screen bg-slate-100 font-sans overflow-hidden relative">
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 relative z-0">
          <Map></Map>
        </div>
      </div>
    </Provider>
  );
}