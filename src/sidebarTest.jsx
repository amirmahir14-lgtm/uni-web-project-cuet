import React, { useState, useEffect } from 'react'
import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";


export default function SideBar({ isOpen, onClose }) {
  const [weekOnRest, setWeekOnRest] = useState([]);
  const [dlOngoing, setDlOngoing] = useState([]);
  const [weekONRush, setWeekONRush] = useState([]);
  const [midbreakOngoing, setMidbreakOngoing] = useState([]);
  const [allData, setAllData] = useState({});




  useEffect(() => {




    const fetchEverything = async () => {



      try {

        // 1. Get the list of Batches (20Batch, 21Batch, etc.)
        const batchesCol = collection(db, "Batches");
        const batchSnapshot = await getDocs(batchesCol);

        const organizedData = {};

        // 2. Loop through each Batch document
        for (const batchDoc of batchSnapshot.docs) {
          const batchId = batchDoc.id; // e.g. "21Batch"

          // 3. Go inside the 'department' sub-collection for this specific batch
          const deptCol = collection(db, "Batches", batchId, "department");
          const deptSnapshot = await getDocs(deptCol);

          // 4. Map the departments into the array format from your screenshot
          const departmentsArray = deptSnapshot.docs.map(doc => ({
            department: doc.id,
            ...doc.data() // This pulls: week, semesterStart, midStart, etc.
          }));

          // 5. Store it in our object using the batch name as the key
          organizedData[batchId] = departmentsArray;


        }
        const flatendData = Object.entries(organizedData)
          .map(([batchId, departments]) =>
            departments.map(dept => (
              { batch: batchId.replace("Batch", ""), ...dept }
            ))
          ).flat();

        setAllData(flatendData);
        console.log("Your formatted data:", organizedData);



        setWeekOnRest(flatendData.filter(dept => Number(dept.week) < 7));
        setDlOngoing(flatendData.filter(dept => dept.isDL === true));
        setWeekONRush(flatendData.filter(dept => Number(dept.week) >= 7));
        setMidbreakOngoing(flatendData.filter(dept => dept.midBreak === true));


      } catch (error) {
        console.error("Error fetching data:", error);
      }

    };

    fetchEverything();
  }, []);



  return (
    <aside className={`fixed top-0 left-0 h-full z-30 lg:static lg:translate-x-0 lg:z-auto w-72 bg-white border-r border-gray-200 shadow-sm flex flex-col overflow-hidden transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
     <div className="sticky top-0 bg-white z-10 p-4 border-b border-gray-100 flex items-center justify-between">
  <div>
    <h1 className="text-xl font-semibold">Quick Status</h1>
    <p className="text-sm text-gray-500">Overview of all batches</p>
  </div>
  <button
    onClick={onClose}
    className="lg:hidden p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
    aria-label="Close sidebar"
  >
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  </button>
</div>



<div className="flex-1 overflow-y-auto p-4 space-y-4">
        <section className="bg-white p-4 rounded-xl border border-blue-100 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-semibold text-gray-800">Early Semester</h2>
              <p className="text-xs text-gray-500 mt-0.5">Before week 7</p>
            </div>
            <span className="text-xs font-semibold bg-blue-500 text-white px-3 py-1.5 rounded-full shadow-sm">{weekOnRest.length}</span>
          </div>

          <ul className="divide-y divide-gray-100">
            {weekOnRest.length === 0 ? (
              <li className="text-xs text-gray-400 py-3 text-center italic">No items</li>
            ) : (
              weekOnRest.map((item, index) => (
                <li key={index} className="flex items-center justify-between py-3 text-sm hover:bg-blue-50 -mx-2 px-2 rounded-lg transition-colors duration-200">
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-800">{item.department}</span>
                    <span className="text-xs text-gray-500 mt-0.5">Batch {item.batch}</span>
                  </div>
                  <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2.5 py-1 rounded-md">{`W${item.week}`}</span>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="bg-white p-4 rounded-xl border border-green-100 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-semibold text-gray-800">Ongoing DL</h2>
              <p className="text-xs text-gray-500 mt-0.5">Departments with ongoing DL</p>
            </div>
            <span className="text-xs font-semibold bg-green-500 text-white px-3 py-1.5 rounded-full shadow-sm">{dlOngoing.length}</span>
          </div>

          <ul className="divide-y divide-gray-100">
            {dlOngoing.length === 0 ? (
              <li className="text-xs text-gray-400 py-3 text-center italic">No DL ongoing</li>
            ) : (
              dlOngoing.map((item, index) => (
                <li key={index} className="flex items-center justify-between py-3 text-sm hover:bg-green-50 -mx-2 px-2 rounded-lg transition-colors duration-200">
                  <div>
                    <span className="font-semibold text-gray-800">{item.department}</span>
                    <div className="text-xs text-gray-500 mt-0.5">Batch {item.batch}</div>
                  </div>
                  <span className="text-xs font-medium bg-green-100 text-green-700 px-2.5 py-1 rounded-md">DL</span>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="bg-white p-4 rounded-xl border border-yellow-100 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-semibold text-gray-800">Late Semester</h2>
              <p className="text-xs text-gray-500 mt-0.5">Week 7 and beyond</p>
            </div>
            <span className="text-xs font-semibold bg-yellow-500 text-white px-3 py-1.5 rounded-full shadow-sm">{weekONRush.length}</span>
          </div>

          <ul className="divide-y divide-gray-100">
            {weekONRush.length === 0 ? (
              <li className="text-xs text-gray-400 py-3 text-center italic">No items</li>
            ) : (
              weekONRush.map((item, index) => (
                <li key={index} className="flex items-center justify-between py-3 text-sm hover:bg-yellow-50 -mx-2 px-2 rounded-lg transition-colors duration-200">
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-800">{item.department}</span>
                    <span className="text-xs text-gray-500 mt-0.5">Batch {item.batch}</span>
                  </div>
                  <span className="text-xs font-medium bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-md">{`W${item.week}`}</span>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-semibold text-gray-800">Midbreaks</h2>
              <p className="text-xs text-gray-500 mt-0.5">Currently on midterm break</p>
            </div>
            <span className="text-xs font-semibold bg-indigo-500 text-white px-3 py-1.5 rounded-full shadow-sm">{midbreakOngoing.length}</span>
          </div>

          <ul className="divide-y divide-gray-100">
            {midbreakOngoing.length === 0 ? (
              <li className="text-xs text-gray-400 py-3 text-center italic">No midbreaks</li>
            ) : (
              midbreakOngoing.map((item, index) => (
                <li key={index} className="flex items-center justify-between py-3 text-sm hover:bg-indigo-50 -mx-2 px-2 rounded-lg transition-colors duration-200">
                  <div>
                    <span className="font-semibold text-gray-800">{item.department}</span>
                    <div className="text-xs text-gray-500 mt-0.5">Batch {item.batch}</div>
                  </div>
                  <span className="text-xs font-medium bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-md">Mid</span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </aside>
  );
}