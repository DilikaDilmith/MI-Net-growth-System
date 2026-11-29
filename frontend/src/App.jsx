
import { useState } from 'react';

import {
  LayoutDashboard,
  Table2,
  Bell,
  ChevronDown,
} from 'lucide-react';

import Records from './components/Records';
import Dashboard from './components/Dashboard';

function App() {
  const [activePage, setActivePage] = useState('Dashboard');

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white min-h-screen p-6 hidden md:block">
        <h1 className="text-xl font-bold mb-10">
          MI Net Growth
        </h1>

        <p className="text-xs text-slate-400 mb-4">
          MAIN MENU
        </p>

        <nav className="space-y-2">

          {/* Dashboard Navigation */}
          <button
            onClick={() => setActivePage('Dashboard')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg ${
              activePage === 'Dashboard'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          {/* Records Navigation */}
          <button
            onClick={() => setActivePage('Records')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg ${
              activePage === 'Records'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Table2 size={20} />
            MI Net Growth Records
          </button>

        </nav>

        {/* System Information */}
        <div className="mt-16 border-t border-slate-700 pt-5">
          <p className="text-xs text-slate-400">
            SYSTEM
          </p>

          <p className="text-sm text-slate-300 mt-3">
            MI Net Growth Management System
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">

        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-5 flex items-center justify-between">

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {activePage}
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Welcome to MI Net Growth Management System
            </p>
          </div>

          <div className="flex items-center gap-4">

            <button className="text-slate-500">
              <Bell size={21} />
            </button>

            <div className="flex items-center gap-2">

              <div className="w-9 h-9 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold">
                MI
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-slate-800">
                  Administrator
                </p>

                <p className="text-xs text-slate-500">
                  System User
                </p>
              </div>

              <ChevronDown size={16} />

            </div>
          </div>
        </header>

        {/* Dashboard Page */}
        {activePage === 'Dashboard' && (
          <Dashboard />
        )}

        {/* Records Page */}
        {activePage === 'Records' && (
          <Records />
        )}

      </main>
    </div>
  );
}

export default App;
