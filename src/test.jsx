
import React, { useState, useEffect } from 'react'
import { db } from "./firebase";
import { collection, getDocs } from "firebase/firestore";

import { doc, updateDoc , serverTimestamp } from "firebase/firestore";

export default function AdminPanel() {
 
  
   const [allData, setAllData] = useState({});
  const [batchesState, setBatchesState] = useState({});
  const [selectedBatch, setSelectedBatch] = useState(20)
  const [editing, setEditing] = useState(null) // { batchIdx, deptIdx, values }

  const batchNumbers = [20,21,22,23,24];


   const role = localStorage.getItem('userRole'); // 'admin' or 'user'
   console.log("User role in AdminPanel:", role);




  // fetch data from server to populate initialBatches



 
  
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
        setBatchesState(organizedData)
       
        console.log("Your formatted data:", organizedData);
      };
  
      fetchEverything();
    
  
}, []);
  

  const startEdit = (batchIdx, deptIdx) => {
    setEditing({
      batchIdx,
      deptIdx,
      values: { ...batchesState[`${batchIdx}Batch`][deptIdx] }
    })
  }

  const applyEdit = (key, val) => {
    setEditing(e => ({ ...e, values: { ...e.values, [key]: val } }))
  }

 
    



const saveToFirestore = async () => {
    if (!editing) return;

    const { batchIdx, deptIdx, values } = editing;
    const batchId = `${batchIdx}Batch`;
    const deptId = values.department;

    try {
     
      const docRef = doc(db, "Batches", batchId, "department", deptId);

      
      const updateData = {
        week: Number(values.week),
        timeStamp: serverTimestamp(),
        SemesterStart: values.SemesterStart ||  "",
        midStart: values.midStart || "",
        isDL: !!values.isDL,
        midBreak: !!values.midBreak
      };

      await updateDoc(docRef, updateData);

      
      setBatchesState(prev => {
        const copy = { ...prev };
        copy[batchId][editing.deptIdx] = { ...values, ...updateData };
        return copy;
      });

      setEditing(null);
      
    } catch (err) {

      console.error("Error updating Firestore: ", err);
      // alert("Error updating Firestore: " + err.message);
    }
  };




  // //  i should make a fuction whcih will update week automatically every week for all departments
  // const updateWeekAutomatically = async () => {
  //   const now = new Date();
  //   const currentWeek = Math.floor((now - new Date(now.getFullYear(), 0, 1)) / (7 * 24 * 60 * 60 * 1000)) + 1;

  //   for (const batchId in batchesState) {
  //     for (const dept of batchesState[batchId]) {
  //       if (dept.week < currentWeek) {
  //         try {
  //           const docRef = doc(db, "Batches", batchId, "department", dept.department);
  //           await updateDoc(docRef, { week: currentWeek });
  //         } catch (err) {
  //           console.error("Error updating week in Firestore: ", err);
  //         }
  //       }
  //     }
  //   }
  // };

         

  

   

  return (
    <div className="admin-panel">
      <div className='container h-70 border border-gray-300 mx-auto' >
        <div className='p-6'>
          <h1 className='text-3xl font-bold'>Admin Dashboard</h1>
          <p className='mt-2 text-sm text-gray-500'>Welcome to the admin dashboard.</p>
        </div>

        <div className='flex justify-center mt-10 mb-6'>   
          {batchNumbers.map((batch, index) => (
            <button
              key={index}
              onClick={() => setSelectedBatch(batch)}
              className={`p-3 ${index === 0 ? 'rounded-l-lg' : index === batchNumbers.length - 1 ? 'rounded-r-lg' : ''} font-bold ${selectedBatch === batch ? 'bg-blue-500 text-white' : 'bg-gray-200 text-black'}`}
            >
              Batch {batch}
            </button>
          ))}
        </div>
      </div>

      <div className='lg:text-lg md:text-md sm:text-sm'>
        <div className='container mx-auto border border-gray-300 rounded-2xl p-6'>
          <div className='titlebar grid grid-cols-6 gap-4 p-4 font-bold bg-blue-300 border-b-2 border-gray-300 rounded-t-2xl'>
            <p>Department Name</p>
            <p>Progress</p>
            <p>Status</p>
            <p>Semester Start</p>
            <p>Mid start</p>
            <p>Actions</p>
          </div>

          {batchesState[`${selectedBatch}Batch`]?.map((item, index) => (
            <div key={index} className='statusItem grid grid-cols-6 gap-4 border-2 border-t-0 border-gray-200 p-4 font-medium'>
              <p>{item.department}</p>
              <p>Week {item.week}</p>
              <p>{item.midBreak ? "midbreak" : item.isDL ? "DL" : "active"}</p>
              <p>{item.SemesterStart}</p>
              <p>{item.midStart}</p>
              <div className="flex gap-2">
                {role === `mainadmin` || role.toLowerCase() === item.department.toLowerCase()? (
  <button
    className="bg-blue-500 text-white p-2 rounded-lg"
    onClick={() => startEdit(selectedBatch, index)}
  >
    Edit
  </button>
) : (
  <button
    className="bg-gray-300 text-black p-2 rounded-lg"
    disabled
  >
    No Access
  </button>
)}

              </div>
            </div>
          ))}

        </div>
      </div>

      {/* Inline editor modal */}
      {editing && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h3 className="font-semibold mb-2">Edit {editing.values.department}</h3>

            <label className="block text-sm">Week</label>
            <input className="w-full mb-2 p-2 border rounded" type="number" value={editing.values.week} onChange={e => applyEdit('week', Number(e.target.value))} />

            <label className="block text-sm">Semester Start</label>
            <input className="w-full mb-2 p-2 border rounded" type="text" value={editing.values.SemesterStart || ''} onChange={e => applyEdit('SemesterStart', e.target.value)} />
            <label className="block text-sm">MID Start</label>
            <input className="w-full mb-2 p-2 border rounded" type="text" value={editing.values.midStart || ''} onChange={e => applyEdit('midStart', e.target.value)} />

            <label className="inline-flex items-center gap-2 mt-2">
              <input type="checkbox" checked={editing.values.isDL} onChange={e => applyEdit('isDL', e.target.checked)} />
              DL Start
            </label>

            <label className="inline-flex items-center gap-2 mt-2 ml-4">
              <input type="checkbox" checked={editing.values.midBreak} onChange={e => applyEdit('midBreak', e.target.checked)} />
              Midterm Start
            </label>

            <div className="mt-4 flex justify-end gap-2">
              <button className="px-3 py-1 rounded border" onClick={() => setEditing(null)}>Cancel</button>
              <button className="px-3 py-1 rounded bg-blue-600 text-white" onClick={() => { saveToFirestore(); }}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}