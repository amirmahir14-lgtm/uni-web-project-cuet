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