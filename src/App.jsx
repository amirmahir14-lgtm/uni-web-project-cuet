import React from 'react'
import { db } from "./firebase";
import { collection, getDocs } from "firebase/firestore";
import { useState, useEffect } from 'react'
import LoadingScreen from './LoadingScreen';


export default function App({ onMenuClick }) {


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
      <div className="flex-1 min-w-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 overflow-auto">



        <div className='max-w-7xl mx-auto p-6 space-y-6' >
         <div className='bg-gradient-to-r from-blue-600 to-indigo-600 p-8 flex items-center gap-4'>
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
    <h1 className='text-4xl font-bold text-white'>Batch Analysis</h1>
    <p className='mt-2 text-blue-100'>Welcome to the batch analysis dashboard. Here you can get information about each batch's progress and status.</p>
  </div>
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
