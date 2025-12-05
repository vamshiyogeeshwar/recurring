import { ethers } from "ethers";
import fs from "fs-extra";
import path from "path";

const dataFile = path.join(process.cwd(), "src/data/recurringData.json");

const PRIVATE_KEY = process.env.PRIVATE_KEY;
const RPC_URL = process.env.RPC_URL;

console.log("PRIVATE_KEY FROM ENV:", JSON.stringify(PRIVATE_KEY));

const provider = new ethers.JsonRpcProvider(RPC_URL);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

// UTC to IST timestamp
function getISTTimestamp() {
  const date = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000; // UTC +5:30
  return new Date(date.getTime() + istOffset)
    .toISOString()
    .replace("Z", "+05:30");
}

// Date object to IST timestamp
function getISTTimestampFromDate(date) {
  const istOffset = 5.5 * 60 * 60 * 1000;
  return new Date(date.getTime() + istOffset)
    .toISOString()
    .replace("Z", "+05:30");
}

//sends crypto to receiver
export async function sendCrypto(receiver, amount) {
  try {

     const amountStr = amount.toString();
    const tx = await wallet.sendTransaction({
      to: receiver,
      value: ethers.parseEther(amount),
    });
    await tx.wait();
    return tx.hash;
  } catch (err) {
    console.error("Error sending crypto:", err);
    throw err;
  }
}

export async function updatePaymentAfterSend(payment) {
  try {
    let payments = await fs.readJson(dataFile);
    const index = payments.findIndex((p) => p.id === payment.id);
    if (index === -1) return;

    payments[index].lastRun = getISTTimestamp();

    if (payment.intervalMinutes) {
      let next = new Date(Date.now() + payment.intervalMinutes * 60 * 1000);
      payments[index].nextRun = getISTTimestampFromDate(next);
      await fs.writeJson(dataFile, payments, { spaces: 2 });
      return;
    }

    let nextRun = new Date(payment.nextRun);
    if (payment.frequency === "daily") {
      nextRun.setDate(nextRun.getDate() + 1);
    } else if (payment.frequency === "weekly") {
      nextRun.setDate(nextRun.getDate() + 7);
    } else if (payment.frequency === "monthly") {
      nextRun.setMonth(nextRun.getMonth() + 1);
    }

    payments[index].nextRun = getISTTimestampFromDate(nextRun);

    await fs.writeJson(dataFile, payments, { spaces: 2 });
  } catch (err) {
    console.error("Error updating payment JSON:", err);
  }
}
