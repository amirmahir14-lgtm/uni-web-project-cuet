import React from 'react'
import { useState , useEffect} from 'react'
import { batch20, batch21, batch22, batch23, batch24 } from './data.jsx';

export default function  SideBar() {

const [weekOnRest, setWeekOnRest] = useState([]);
const [dlOngoing, setDlOngoing] = useState([]);
const [weekONRush, setWeekONRush] = useState([]);
const [midbreakOngoing, setMidbreakOngoing] = useState([]);

const batches = [batch20, batch21, batch22, batch23, batch24];

useEffect(() => {
  const rest = [];
  const dl = [];
  const rush = [];
  const mid = [];

  batches.forEach(batchArray => {
    batchArray.forEach(dept => {
      if (dept.week < 7) rest.push({ batch: dept.batch, department: dept.department, week: dept.week });
      if (dept.DLStart) dl.push({ batch: dept.batch, department: dept.department, week: dept.week });
      if (dept.week > 7) rush.push({ batch: dept.batch, department: dept.department, week: dept.week });
      if (dept.midtermStart) mid.push({ batch: dept.batch, department: dept.department, week: dept.week });
    });
  });


 setWeekOnRest(rest);
 setDlOngoing(dl);
  setWeekONRush(rush); 
  setMidbreakOngoing(mid);




}, []); // run once on mount










  return (
<div className='side-bar w-90 h-screen border border-dark overflow-x-hidden'>


{/* sidebar tittle  */}
<div className='p-4 border-b border-gray-300 mb-4'>
  <h1 className='text-2xl font-semibold '>Quick Status </h1>
  <h3>Overview of all batches </h3>

</div>

{/* before 7 week  */}
<div className='p-4 m-3 border border-gray-300'>
  <h2 className='text-lg font-semibold'>Early semester</h2>
  <p className='text-sm text-gray-600'>Before 7 weeks</p>

  <div>
    <ul className=' list-inside text-gray-800 mt-2'>
    {weekOnRest.map((item,index)=>{
      return(
        <li key={index} className='flex w-full justify-between '> {item.department} -{item.batch} <span>Week {item.week} </span></li>
      )
    })}


   

</ul>

  </div>


</div>



{/* ONgoungDL */}
<div className='p-4 m-3 border border-gray-300'>

  <h2 className='text-lg font-semibold'>Ongoing DL</h2>
  <p className='text-sm text-gray-600'>Departments with ongoing DL</p>

  <div>
    <ul className=' list-inside text-gray-800 mt-2'>
      {dlOngoing.map((item, index) => {
        return (
          <li key={index} className='flex w-full justify-between '> {item.department} -{item.batch} </li>
        )
      })}
    </ul>

  </div>
</div>


{/* Department after 7 week */}
<div className='p-4 m-3 border border-gray-300'>
  <h2 className='text-lg font-semibold'>Late semester</h2>
  <p className='text-sm text-gray-600'>After 7 weeks</p>
  <div>
    <ul className=' list-inside text-gray-800 mt-2'>
      {weekONRush.map((item, index) => {
        return (
          <li key={index} className='flex w-full justify-between '> {item.department} -{item.batch} <span>Week {item.week} </span></li>
        )
      })}
    </ul>

  </div> 





</div>

</div>




  )
}




