import React, { useState, useEffect } from 'react'
import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";


export default function SideBar() {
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
    <aside className="w-72 md:w-80 lg:w-72 h-screen bg-white border border-gray-200 shadow-sm overflow-auto">
      <div className="sticky top-0 bg-white z-10 p-4 border-b border-gray-100">
        <h1 className="text-xl font-semibold">Quick Status</h1>
        <p className="text-sm text-gray-500">Overview of all batches</p>
      </div>

      <div className="p-4 space-y-4">
        <section className="bg-gray-50 p-3 rounded-md border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-medium">Early semester</h2>
              <p className="text-xs text-gray-500">Before 7 weeks</p>
            </div>
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{weekOnRest.length}</span>
          </div>

          <ul className="divide-y divide-gray-100">
            {weekOnRest.length === 0 ? (
              <li className="text-xs text-gray-400 py-2">No items</li>
            ) : (
              weekOnRest.map((item, index) => (
                <li key={index} className="flex items-center justify-between py-2 text-sm">
                  <div className="flex flex-col">
                    <span className="font-medium">{item.department}</span>
                    <span className="text-xs text-gray-500">Batch {item.batch}</span>
                  </div>
                  <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">{`W${item.week}`}</span>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="bg-gray-50 p-3 rounded-md border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-medium">Ongoing DL</h2>
              <p className="text-xs text-gray-500">Departments with ongoing DL</p>
            </div>
            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">{dlOngoing.length}</span>
          </div>

          <ul className="divide-y divide-gray-100">
            {dlOngoing.length === 0 ? (
              <li className="text-xs text-gray-400 py-2">No DL ongoing</li>
            ) : (
              dlOngoing.map((item, index) => (
                <li key={index} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <span className="font-medium">{item.department}</span>
                    <div className="text-xs text-gray-500">Batch {item.batch}</div>
                  </div>
                  <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">DL</span>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="bg-gray-50 p-3 rounded-md border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-medium">Late semester</h2>
              <p className="text-xs text-gray-500">After 7 weeks</p>
            </div>
            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">{weekONRush.length}</span>
          </div>

          <ul className="divide-y divide-gray-100">
            {weekONRush.length === 0 ? (
              <li className="text-xs text-gray-400 py-2">No items</li>
            ) : (
              weekONRush.map((item, index) => (
                <li key={index} className="flex items-center justify-between py-2 text-sm">
                  <div className="flex flex-col">
                    <span className="font-medium">{item.department}</span>
                    <span className="text-xs text-gray-500">Batch {item.batch}</span>
                  </div>
                  <span className="text-xs bg-yellow-50 text-yellow-700 px-2 py-1 rounded">{`W${item.week}`}</span>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="bg-gray-50 p-3 rounded-md border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-medium">Midbreaks</h2>
              <p className="text-xs text-gray-500">Currently on midterm break</p>
            </div>
            <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">{midbreakOngoing.length}</span>
          </div>

          <ul className="divide-y divide-gray-100">
            {midbreakOngoing.length === 0 ? (
              <li className="text-xs text-gray-400 py-2">No midbreaks</li>
            ) : (
              midbreakOngoing.map((item, index) => (
                <li key={index} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <span className="font-medium">{item.department}</span>
                    <div className="text-xs text-gray-500">Batch {item.batch}</div>
                  </div>
                  <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded">Mid</span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </aside>
  );
}
