import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '@/ui/Sidebar';
import Topbar from '@/components/Topbar';
import ChatAssistant from '@/components/ChatAssistant';

const DashboardLayout = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-[#0a1628]">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar selectedMonth={selectedMonth} setSelectedMonth={setSelectedMonth} />
        <main className="flex-1 overflow-y-auto py-6">
          <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8">
            <Outlet context={{ selectedMonth }} />
          </div>
        </main>
      </div>
      <ChatAssistant />
    </div>
  );
};

export default DashboardLayout;
