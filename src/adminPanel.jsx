import React from 'react'
import { batch20,batch21,batch22,batch23,batch24 } from './data'
import { useState } from 'react';

export default function AdminPanel() {


const [selectedBatch, setSelectedBatch] = useState(0)
const batches = [batch20,batch21,batch22,batch23,batch24];



const batchNumbers = [20,21,22,23,24];

const updateBatch = (index) => {{}


}

  return (
    <div className="admin-panel">
     <div className='container h-70 border border-gray-300 mx-auto' >
      <div  className='p-6'>


         <h1 className='text-3xl font-bold'>Admin Dashboard</h1>
       <p className='mt-2 text-sm text-gray-500'>Welcome to the admin dashboard. Here you can manage users, settings, and more.</p>
      </div>
      


      {/* for batch button  */}
      <div className='flex justify-center mt-10 mb-6'>   
      {batchNumbers.map((batch,index)=>{
        return(
          <button 
          key={index} 
          onClick={() => setSelectedBatch(index)}
          className={`p-3 ${index === 0 ? 'rounded-l-lg' : index === batchNumbers.length - 1 ? 'rounded-r-lg' : ''} font-bold ${selectedBatch === index ? 'bg-blue-500 text-white' : 'bg-gray-200 text-black'}`} >
            Batch {batch}
          </button>
        )
      })}

      </div>


      

     </div>
   


  {/* this section is for department information display */}
  <div className='lg:text-lg  md:text-md  sm:text-sm  '>
      <div  className='container mx-auto  border border-gray-300 rounded-2xl  p-6 '>
        <div className='titlebar grid grid-cols-6 gap-4 p-4 font-bold bg-blue-300 border-b-2 border-gray-300 rounded-t-2xl p-4  font-bold   bg-blue-300'>
          <p>Department Name </p>
          <p>Progress</p>
          <p>Status</p>
          <p>Semester Start</p>
          <p>Mid start</p>
          <p>Actions</p>
        </div>
           
       {batches[selectedBatch].map((item,index)=>{
    return(
    <div key={index} className='statusItem grid grid-cols-6 gap-4 border-2 border-t-0 border-gray-200  p-4  font-medium   '>
     <p>{item.department}</p>
      <p>Week {item.week}</p>
      <p>{item.midtermStart? "midbreak": item.DLStart?"DL":"active"}</p> 
      <p>{item.semesterStart}</p>
      <p>{item.midStart}</p>
      <button className='bg-blue-500 text-white p-2 rounded-lg'>Edit</button>
        </div>
    )})}
       
      </div>
 


  </div>






  


    </div>
  )
}
