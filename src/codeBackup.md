code of appshow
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





code of app:
import React from 'react'
import { db } from "./firebase";
import { collection, getDocs } from "firebase/firestore";
import { useState, useEffect } from 'react'
import LoadingScreen from './LoadingScreen';


export default function App() {


  // fetch data from firestore
  const [allData, setAllData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEverything = async () => {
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

      setAllData(organizedData);
      console.log("Your formatted data:", organizedData);
      setLoading(false);
    };

    fetchEverything();
  }, []);






  const [selectedBatch, setSelectedBatch] = useState("20Batch");
  const batchNumbers = ["20Batch", "21Batch", "22Batch", "23Batch", "24Batch"];

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <>
      <div className="flex-1 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 overflow-auto"  >



        <div className='max-w-7xl mx-auto p-6 space-y-6' >
          <div className='bg-gradient-to-r from-blue-600 to-indigo-600 p-8'>
            <h1 className='text-4xl font-bold text-white'>Batch Analysis</h1>
            <p className='mt-2 text-blue-100'>Welcome to the batch analysis dashboard. Here you can get information about each batch's progress and status.</p>
          </div>



          {/* for batch button  */}
          <div className='flex  flex-wrap justify-center'>
            {batchNumbers.map((batch, index) => {
              return (
                <button
                  key={index}
                  onClick={() => setSelectedBatch(batch)}
                  className={`p-3 ${index === 0 ? 'rounded-l-lg' : index === batchNumbers.length - 1 ? 'rounded-r-lg' : ''} font-bold ${selectedBatch === batch ? 'bg-blue-500 text-white' : 'bg-gray-200 text-black'}`} >
                  {batch}
                </button>
              )
            })}
          </div>




        </div>

        <div className='bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden'>




          <div className='grid grid-cols-5 gap-4 p-5 font-bold bg-gradient-to-r from-blue-500 to-indigo-500 text-white'>
            <p>Department Name </p>
            <p>Progress</p>
            <p>Status</p>
            <p>Semester Start</p>
            <p>Mid Start</p>



          </div>


          {allData[selectedBatch]?.map((item, index) => {
            return (
              <div key={index} className='grid grid-cols-5 gap-4 p-5 font-medium hover:bg-slate-50 transition-colors  '>
                <p>{item.department}</p>
                <p className = {item.week ===14? "text-gray-400": ""}> Week {item.week}</p>
                <p>{item.midBreak ? "midbreak" : item.isDL ? "DL" : "active"}</p>
                <p>{item.SemesterStart}</p>
                <p>{item.midStart}</p>
              </div>


            )

          })}

        </div>



      </div>





    </>
  )
}










code of sidebar :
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






code for apptest :
import React from 'react'
import { db } from "./firebase";
import { collection, getDocs } from "firebase/firestore";
import { useState, useEffect } from 'react'
import LoadingScreen from './LoadingScreen';

export default function App() {
  // fetch data from firestore
  const [allData, setAllData] = useState({});
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchEverything = async () => {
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
      setAllData(organizedData);
      console.log("Your formatted data:", organizedData);
      setLoading(false);
    };
    fetchEverything();
  }, []);
    
  const [selectedBatch, setSelectedBatch] = useState("20Batch");
  const batchNumbers = ["20Batch", "21Batch", "22Batch", "23Batch", "24Batch"];
  
  // Function to get progress bar color based on week
  const getProgressColor = (week) => {
    const weekNum = Number(week);
    if (weekNum < 7) {
      return 'bg-green-500';
    } else if (weekNum >= 7 && weekNum < 10) {
      return 'bg-yellow-500';
    } else {
      return 'bg-red-500';
    }
  };
  
  // Function to get progress percentage (assuming max 15 weeks)
  const getProgressPercentage = (week) => {
    const weekNum = Number(week);
    const maxWeeks = 15;
    return Math.min((weekNum / maxWeeks) * 100, 100);
  };
  
  if (loading) {
    return <LoadingScreen />;
  }
  
  return (
    <>
      <div className="flex-1 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 min-h-screen p-6">
        <div className='container mx-auto max-w-7xl'>
          <div className='bg-white rounded-2xl shadow-lg border border-gray-200 mb-6 overflow-hidden'>
            <div className='bg-gradient-to-r from-blue-500 to-blue-600 p-8'>
              <h1 className='text-4xl font-bold text-white'>Batch Analysis</h1>
              <p className='mt-2 text-blue-100'>Welcome to the batch analysis dashboard. Here you can get information about each batch's progress and status.</p>
            </div>
            
            {/* for batch button  */}
            <div className='flex justify-center py-8 px-6 bg-gradient-to-b from-blue-50 to-white'>
              <div className='inline-flex rounded-xl shadow-md bg-white p-1.5 border border-gray-200'>
                {batchNumbers.map((batch, index) => {
                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedBatch(batch)}
                      className={`px-6 py-3 font-semibold transition-all duration-300 ${
                        index === 0 ? 'rounded-l-lg' : index === batchNumbers.length - 1 ? 'rounded-r-lg' : ''
                      } ${
                        selectedBatch === batch 
                          ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg scale-105 transform' 
                          : 'bg-transparent text-gray-700 hover:bg-gray-100 hover:text-blue-600'
                      }`}
                    >
                      {batch}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
          
          <div className='bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden'>
            <div className='grid grid-cols-5 gap-4 p-6 font-bold bg-gradient-to-r from-blue-500 to-blue-600 text-white'>
              <p>Department Name</p>
              <p>Progress</p>
              <p>Status</p>
              <p>Semester Start</p>
              <p>Mid Start</p>
            </div>
            
            <div className='divide-y divide-gray-100'>
              {allData[selectedBatch]?.map((item, index) => {
                const isEven = index % 2 === 0;
                return (
                  <div 
                    key={index} 
                    className={`grid grid-cols-5 gap-4 p-6 font-medium transition-colors duration-200 hover:bg-blue-50 ${
                      isEven ? 'bg-white' : 'bg-gray-50'
                    }`}
                  >
                    <p className='font-semibold text-gray-800'>{item.department}</p>
                    <div className='flex flex-col gap-2'>
                      <div className='flex items-center gap-2'>
                        <span className='inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-700 font-medium'>
                          Week {item.week}
                        </span>
                      </div>
                      <div className='w-3/4  bg-gray-200 rounded-full h-2 overflow-hidden'>
                        <div 
                          className={`h-full ${getProgressColor(item.week)} transition-all duration-500 rounded-full`}
                          style={{ width: `${getProgressPercentage(item.week)}%` }}
                        />
                      </div>
                    </div>
                    <p>
                      {item.midBreak ? (
                        <span className='inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-700 font-medium'>
                          Midbreak
                        </span>
                      ) : item.isDL ? (
                        <span className='inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-700 font-medium'>
                          DL
                        </span>
                      ) : (
                        <span className='inline-flex items-center px-3 py-1 rounded-full text-sm bg-emerald-100 text-emerald-700 font-medium'>
                          Active
                        </span>
                      )}
                    </p>
                    <p className='text-gray-600'>{item.SemesterStart}</p>
                    <p className='text-gray-600'>{item.midStart}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}








updated apptest :
import React from 'react'
import { db } from "./firebase";
import { collection, getDocs } from "firebase/firestore";
import { useState, useEffect } from 'react'
import LoadingScreen from './LoadingScreen';

export default function App({ onMenuClick }) {
  const [allData, setAllData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEverything = async () => {
      const batchesCol = collection(db, "Batches");
      const batchSnapshot = await getDocs(batchesCol);
      const organizedData = {};
      for (const batchDoc of batchSnapshot.docs) {
        const batchId = batchDoc.id;
        const deptCol = collection(db, "Batches", batchId, "department");
        const deptSnapshot = await getDocs(deptCol);
        const departmentsArray = deptSnapshot.docs.map(doc => ({
          department: doc.id,
          ...doc.data()
        }));
        organizedData[batchId] = departmentsArray;
      }
      setAllData(organizedData);
      setLoading(false);
    };
    fetchEverything();
  }, []);

  const [selectedBatch, setSelectedBatch] = useState("20Batch");
  const batchNumbers = ["20Batch", "21Batch", "22Batch", "23Batch", "24Batch"];

  const getProgressColor = (week) => {
    const weekNum = Number(week);
    if (weekNum < 7) return 'bg-green-500';
    else if (weekNum >= 7 && weekNum < 10) return 'bg-yellow-500';
    else return 'bg-red-500';
  };

  const getProgressPercentage = (week) => {
    return Math.min((Number(week) / 15) * 100, 100);
  };

  if (loading) return <LoadingScreen />;

  return (
    <>
      <div className="flex-1 min-w-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 overflow-auto">
        <div className='container mx-auto max-w-7xl p-3 sm:p-6 space-y-4'>

          {/* Header */}
          <div className='bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden'>
            <div className='bg-gradient-to-r from-blue-600 to-indigo-600 p-6 sm:p-8 flex items-center gap-4'>
              <button
                onClick={onMenuClick}
                className="lg:hidden flex-shrink-0 text-white p-1.5 rounded-md hover:bg-white/20 transition-colors"
                aria-label="Open sidebar"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <h1 className='text-2xl sm:text-4xl font-bold text-white'>Batch Analysis</h1>
                <p className='mt-2 text-blue-100 text-sm sm:text-base'>Welcome to the batch analysis dashboard. Here you can get information about each batch's progress and status.</p>
              </div>
            </div>

            {/* Batch buttons — only ONE set */}
            <div className='flex justify-center py-6 px-4 bg-gradient-to-b from-blue-50 to-white'>
              <div className='inline-flex rounded-xl shadow-md bg-white p-1 border border-gray-200 flex-nowrap'>
                {batchNumbers.map((batch, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedBatch(batch)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-300 ${selectedBatch === batch
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                        : 'bg-transparent text-gray-700 hover:bg-gray-100 hover:text-blue-600'
                      }`}
                  >
                    <span className='sm:hidden'>{batch.replace('Batch', '')}</span>
                    <span className='hidden sm:inline'>{batch}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Table — only ONE header */}
          <div className='bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden'>
            <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 p-4 font-bold bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm'>
              <p>Department Name</p>
              <p>Progress</p>
              <p className='hidden sm:block'>Status</p>
              <p className='hidden lg:block'>Semester Start</p>
              <p className='hidden lg:block'>Mid Start</p>
            </div>

            {/* <div className='divide-y divide-gray-100'>
              {allData[selectedBatch]?.map((item, index) => {
                const isEven = index % 2 === 0;
                return (
                  <div
                    key={index}
                    className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 p-4 font-medium transition-colors duration-200 hover:bg-blue-50 ${isEven ? 'bg-white' : 'bg-gray-50'}`}
                  >
                    <p className='font-semibold text-gray-800 truncate'>{item.department}</p>
                    <div className='flex flex-col gap-2'>
                      <span className='inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm bg-blue-100 text-blue-700 font-medium w-fit'>
                        Week {item.week}
                      </span>
                      <div className='w-3/4 bg-gray-200 rounded-full h-2 overflow-hidden'>
                        <div
                          className={`h-full ${getProgressColor(item.week)} transition-all duration-500 rounded-full`}
                          style={{ width: `${getProgressPercentage(item.week)}%` }}
                        />
                      </div>
                    </div>
                    <p className='hidden sm:block'>
                      {item.midBreak ? (
                        <span className='inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm bg-indigo-100 text-indigo-700 font-medium'>Midbreak</span>
                      ) : item.isDL ? (
                        <span className='inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm bg-green-100 text-green-700 font-medium'>DL</span>
                      ) : (
                        <span className='inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm bg-emerald-100 text-emerald-700 font-medium'>Active</span>
                      )}
                    </p>
                    <p className='hidden lg:block text-gray-600 text-sm'>{item.SemesterStart}</p>
                    <p className='hidden lg:block text-gray-600 text-sm'>{item.midStart}</p>
                  </div>
                )
              })}
            </div> */}




            <div className='divide-y divide-gray-100'>
              {allData[selectedBatch]?.map((item, index) => {
                const isEven = index % 2 === 0;
                return (
                  <div
                    key={index}
                    className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 p-4 font-medium transition-colors duration-200 hover:bg-blue-50 ${isEven ? 'bg-white' : 'bg-gray-50'}`}
                  >
                    {/* Department — with extra info shown only on mobile */}
                    <div className='flex flex-col gap-1'>
                      <p className='font-semibold text-gray-800 truncate'>{item.department}</p>
                      {/* Mobile only extra info */}
                      <div className='flex flex-col gap-1 sm:hidden'>
                        {item.midBreak ? (
                          <span className='inline-flex w-fit items-center px-2 py-0.5 rounded-full text-xs bg-indigo-100 text-indigo-700 font-medium'>Midbreak</span>
                        ) : item.isDL ? (
                          <span className='inline-flex w-fit items-center px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 font-medium'>DL</span>
                        ) : (
                          <span className='inline-flex w-fit items-center px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700 font-medium'>Active</span>
                        )}
                        <span className='text-xs text-gray-500'>Sem: {item.SemesterStart}</span>
                        <span className='text-xs text-gray-500'>Mid: {item.midStart}</span>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className='flex flex-col gap-2'>
                      <span className='inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm bg-blue-100 text-blue-700 font-medium w-fit'>
                        Week {item.week}
                      </span>
                      <div className='w-3/4 bg-gray-200 rounded-full h-2 overflow-hidden'>
                        <div
                          className={`h-full ${getProgressColor(item.week)} transition-all duration-500 rounded-full`}
                          style={{ width: `${getProgressPercentage(item.week)}%` }}
                        />
                      </div>
                    </div>

                    {/* Status — tablet and above */}
                    <p className='hidden sm:block'>
                      {item.midBreak ? (
                        <span className='inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm bg-indigo-100 text-indigo-700 font-medium'>Midbreak</span>
                      ) : item.isDL ? (
                        <span className='inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm bg-green-100 text-green-700 font-medium'>DL</span>
                      ) : (
                        <span className='inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm bg-emerald-100 text-emerald-700 font-medium'>Active</span>
                      )}
                    </p>

                    {/* Semester Start — desktop only */}
                    <p className='hidden lg:block text-gray-600 text-sm'>{item.SemesterStart}</p>

                    {/* Mid Start — desktop only */}
                    <p className='hidden lg:block text-gray-600 text-sm'>{item.midStart}</p>
                  </div>
                )
              })}
            </div>

















          </div>

        </div>
      </div>
    </>
  )
}