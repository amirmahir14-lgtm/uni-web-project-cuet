import * as functions from "firebase-functions";
import admin from "firebase-admin";

admin.initializeApp();

export const autoIncrementWeek = functions.pubsub
  .schedule("every monday 00:00")
  .timeZone("Asia/Dhaka")
  .onRun(async () => {
    const firestore = admin.firestore();
    
    try {
      // Reference to the sub-collection where your departments are stored
      const departmentsRef = firestore
        .collection("Batches")
        .doc("20Batch")
        .collection("department");

      const snapshot = await departmentsRef.get();

      if (snapshot.empty) {
        console.log("No departments found in 20Batch.");
        return null;
      }

      const now = new Date();
      const batch = firestore.batch(); // Using a batch for efficiency
      let updateCount = 0;

      snapshot.docs.forEach((doc) => {
        const data = doc.data();

        // Safety Checks
        const hasWeek = typeof data.week !== "undefined";
        const hasTimestamp = data.timeStamp;
        const isMidBreak = data.midBreak === true;
        const isBelowMaxWeek = data.week < 14;

        if (hasWeek && hasTimestamp && !isMidBreak && isBelowMaxWeek) {
          const lastUpdate = data.timeStamp.toDate();
          // Calculate if 7 days (604800000 ms) have passed
          const diffMs = now.getTime() - lastUpdate.getTime();
          const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;

          if (diffMs >= sevenDaysInMs) {
            batch.update(doc.ref, {
              week: admin.firestore.FieldValue.increment(1),
              timeStamp: admin.firestore.Timestamp.now()
            });
            updateCount++;
          }
        }
      });

      if (updateCount > 0) {
        await batch.commit();
        console.log(`Successfully incremented week for ${updateCount} departments.`);
      } else {
        console.log("No departments met the criteria for incrementing this week.");
      }

      return null;
    } catch (error) {
      console.error("Error running autoIncrementWeek:", error);
      return null;
    }
  });