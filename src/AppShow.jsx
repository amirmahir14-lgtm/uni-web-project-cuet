import React, { useState } from 'react'
import App from './appTest.jsx'
import SideBar from './sidebarTest.jsx'

export default function AppShow() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex w-screen h-screen overflow-hidden">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <SideBar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <App onMenuClick={() => setSidebarOpen(true)} />
    </div>
  )
}