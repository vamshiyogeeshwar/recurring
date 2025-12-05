const fs = require("fs-extra");
const path = require("path");
const { v4: uuidv4 } = require("uuid");


const filePath = path.join(__dirname, "../data/recurringData.json");


async function getAllRecurringPayments() {
  try {
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading recurringData.json:", err);
    return [];
  }
}


async function saveAllRecurringPayments(data) {
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error writing recurringData.json:", err);
  }
}

async function addRecurringPayment(payment) {
  const allPayments = await getAllRecurringPayments();
  const newPayment = {
    id: uuidv4(),           
    receiver: payment.receiver,
    amount: payment.amount,
    frequency: payment.frequency,
    nextRun: payment.nextRun,
    lastRun: null
  };
  allPayments.push(newPayment);
  await saveAllRecurringPayments(allPayments);
  return newPayment;
}


async function deleteRecurringPayment(id) {
  let allPayments = await getAllRecurringPayments();
  const filtered = allPayments.filter(p => p.id !== id);
  await saveAllRecurringPayments(filtered);
  return filtered;
}


async function updateRecurringPayment(id, updates) {
  let allPayments = await getAllRecurringPayments();
  allPayments = allPayments.map(p => {
    if (p.id === id) {
      return { ...p, ...updates };
    }
    return p;
  });
  await saveAllRecurringPayments(allPayments);
  return allPayments.find(p => p.id === id);
}

module.exports = {
  getAllRecurringPayments,
  addRecurringPayment,
  deleteRecurringPayment,
  updateRecurringPayment
};
