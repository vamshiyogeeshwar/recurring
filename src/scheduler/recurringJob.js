
import cron from "node-cron";
import fs from "fs-extra";
import path from "path";
import { sendCrypto, updatePaymentAfterSend } from "../services/paymentService.js";

const dataFile = path.join(process.cwd(), "src/data/recurringData.json");

// Cron job: run every minute
export function startRecurringJob() {
  console.log("Starting recurring payment job...");

  cron.schedule("* * * * *", async () => {
    try {
      let payments = await fs.readJson(dataFile);

      const now = new Date();

      for (const payment of payments) {
        const nextRun = new Date(payment.nextRun);
        if (nextRun <= now) {
          console.log(`Triggering payment to ${payment.receiver}, amount: ${payment.amount}`);
 try {
            const txHash = await sendCrypto(payment.receiver, payment.amount);
            console.log(`Payment sent! Tx Hash: ${txHash}`);

            await updatePaymentAfterSend(payment);
          } catch (err) {
            console.error("Payment failed:", err);
          }
        }
      }
    } catch (err) {
      console.error("Error reading payments JSON:", err);
    }
  });
}

























// // src/scheduler/recurringJob.js
// import cron from "node-cron";
// import fs from "fs-extra";
// import path from "path";
// import { sendCrypto, updatePaymentAfterSend } from "../services/paymentService.js";

// const dataFile = path.join(process.cwd(), "src/data/recurringData.json");

// // Cron job: run every minute
// export function startRecurringJob() {
//   console.log("Starting recurring payment job...");

//   cron.schedule("* * * * *", async () => {
//     try {
//       let payments = await fs.readJson(dataFile);

//       const now = new Date();

//       for (const payment of payments) {
//         const nextRun = new Date(payment.nextRun);
//         if (nextRun <= now) {
//           console.log(`Triggering payment to ${payment.receiver}, amount: ${payment.amount}`);

//           try {
//             const txHash = await sendCrypto(payment.receiver, payment.amount);
//             console.log(`Payment sent! Tx Hash: ${txHash}`);

//             await updatePaymentAfterSend(payment);
//           } catch (err) {
//             console.error("Payment failed:", err);
//           }
//         }
//       }
//     } catch (err) {
//       console.error("Error reading payments JSON:", err);
//     }
//   });
// }
