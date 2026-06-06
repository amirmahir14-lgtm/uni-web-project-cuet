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

            {/* Batch buttons */}
            <div className='flex justify-center py-6 px-6 bg-gradient-to-b from-blue-50 to-white'>
              <div className='flex w-full rounded-xl shadow-md bg-white p-1.5 border border-gray-200'>
                {batchNumbers.map((batch, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedBatch(batch)}
                    className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-300 ${selectedBatch === batch
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                        : 'bg-transparent text-gray-700 hover:bg-gray-100 hover:text-blue-600'
                      }`}
                  >
                    <span className='min-[500px]:hidden'>{batch.replace('Batch', '')}</span>
                    <span className='hidden min-[500px]:inline'>{batch}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className='bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden'>

            {/* Table header */}
            <div className='grid grid-cols-2 lg:grid-cols-5 gap-2 p-4 font-bold bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm'>
              <p>Department Name</p>
              <p>Progress</p>
              <p className='hidden sm:block'>Status</p>
              <p className='hidden lg:block'>Semester Start</p>
              <p className='hidden lg:block'>Mid Start</p>
            </div>

            {/* Table rows */}
            <div>
              {allData[selectedBatch]?.map((item, index) => {
                const isEven = index % 2 === 0;
                return (
                  <div
                    key={index}
                    className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 p-4 font-medium transition-colors duration-200 hover:bg-blue-50 border-b border-gray-200/40 last:border-b-0 ${isEven ? 'bg-white' : 'bg-gray-50'}`}
                  >
                    {/* Department — with extra info below on non-lg screens */}
                    <div className='flex flex-col gap-1'>
                      <p className='font-semibold text-gray-800 truncate'>{item.department}</p>
                      {/* Mobile only: status */}
                      <div className='flex flex-col gap-1 sm:hidden'>
                        {item.midBreak ? (
                          <span className='inline-flex w-fit items-center px-2 py-0.5 rounded-full text-xs bg-indigo-100 text-indigo-700 font-medium'>Midbreak</span>
                        ) : item.isDL ? (
                          <span className='inline-flex w-fit items-center px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 font-medium'>DL</span>
                        ) : (
                          <span className='inline-flex w-fit items-center px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700 font-medium'>Active</span>
                        )}
                      </div>
                      {/* Mobile + tablet: sem and mid dates with labels */}
                      <div className='flex flex-col gap-0.5 lg:hidden'>
                        <span className='text-xs text-gray-500'><span className='font-medium text-gray-600'>Sem:</span> {item.SemesterStart}</span>
                        <span className='text-xs text-gray-500'><span className='font-medium text-gray-600'>Mid:</span> {item.midStart}</span>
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

                    {/* Status — sm and above */}
                    <p className='hidden sm:block'>
                      {item.midBreak ? (
                        <span className='inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm bg-indigo-100 text-indigo-700 font-medium'>Midbreak</span>
                      ) : item.isDL ? (
                        <span className='inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm bg-green-100 text-green-700 font-medium'>DL</span>
                      ) : (
                        <span className='inline-flex items-center px-2 py-1 rounded-full text-xs sm:text-sm bg-emerald-100 text-emerald-700 font-medium'>Active</span>
                      )}
                    </p>

                    {/* Semester Start — lg and above only */}
                    <p className='hidden lg:block text-gray-600 text-sm'>{item.SemesterStart}</p>

                    {/* Mid Start — lg and above only */}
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