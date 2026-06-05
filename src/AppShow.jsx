import React from 'react'
import App from './appTest.jsx'
import SideBar from './sidebarTest.jsx'

export default function AppShow() {
  return (
   <div className="flex w-screen">
    <   SideBar/>
    <App />
   </div>
    
  )
}
