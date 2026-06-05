const admin = require("firebase-admin");

// load service account
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function incrementWeeks() {

  const batchesRef = db.collection("Batches");

  const batches = await batchesRef.get();

  for (const batchDoc of batches.docs) {

    const batchId = batchDoc.id;

    const deptSnapshot = await db
      .collection("Batches")
      .doc(batchId)
      .collection("department")
      .get();

    for (const dept of deptSnapshot.docs) {

      const data = dept.data();

      const currentWeek = data.week || 0;

      // stop after week 14
      if (currentWeek >= 14) {

        await dept.ref.update({
          DL: true
        });

        console.log(`${batchId} -> ${dept.id} reached week 14. DL activated.`);
        continue;
      }

      const nextWeek = currentWeek + 1;

      await dept.ref.update({
        week: nextWeek
      });

      console.log(`Updated ${batchId} -> ${dept.id} to week ${nextWeek}`);
    }
  }

  console.log("All weeks processed");
}

incrementWeeks().catch(console.error);