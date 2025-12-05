const fs = require("fs-extra");
const path = require("path");
const { sendCrypto } = require("../services/paymentService");

const dataFile = path.join(process.cwd(), "src/data/recurringData.json");
const {
  getDefaultReceiver,
  setDefaultReceiver,
} = require("../services/defaultReceiverService");

// UTC time to IST timestamp
function getISTTimestamp() {
  const date = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000; // IST = UTC + 5:30
  return new Date(date.getTime() + istOffset)
    .toISOString()
    .replace("Z", "+05:30");
}

//Date object to IST timestamp
function getISTTimestampFromDate(date) {
  const istOffset = 5.5 * 60 * 60 * 1000;
  return new Date(date.getTime() + istOffset)
    .toISOString()
    .replace("Z", "+05:30");
}

//creation of payment
exports.createRecurringPayment = async (req, res) => {
  try {
    const { receiver, amount, frequency, intervalMinutes } = req.body;

    if (!receiver || !amount || !frequency) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Send FIRST payment immediately
    const txHash = await sendCrypto(receiver, amount);

    //Determine nextRun (start recurring AFTER this payment)
    let nextRun = new Date();

    
    if (frequency === "daily") {
      nextRun.setDate(nextRun.getDate() + 1);
    } else if (frequency === "weekly") {
      nextRun.setDate(nextRun.getDate() + 7);
    } else if (frequency === "monthly") {
      nextRun.setMonth(nextRun.getMonth() + 1);
    } else if (frequency === "interval" && intervalMinutes) {
      nextRun = new Date(Date.now() + intervalMinutes * 60 * 1000);
    }
    

    //Create new recurring payment entry
    const newPayment = {
      id: Date.now(),
      receiver,
      amount,
      frequency,
      intervalMinutes: intervalMinutes || null,
      lastRun: getISTTimestamp(),
      nextRun: getISTTimestampFromDate(nextRun),

      initialTxHash: txHash,
    };

    // Save default receiver if none exists
    const currentDefault = await getDefaultReceiver();
    if (!currentDefault) {
      await setDefaultReceiver(receiver);
    }

    //Save to JSON
    let payments = await fs.readJson(dataFile);
    payments.push(newPayment);
    await fs.writeJson(dataFile, payments, { spaces: 2 });

    return res.json({
      message: "Subscription created. First payment sent.",
      txHash,
      nextRun: newPayment.nextRun,
    });
  } catch (error) {
    console.error("Error creating recurring payment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

//list of subscriptions
exports.listRecurringPayments = async (req, res) => {
  const payments = await fs.readJson(dataFile);
  res.json(payments);
};

//cancel
exports.cancelRecurringPayment = async (req, res) => {
  const id = req.params.id;
  let payments = await fs.readJson(dataFile);

  const newPayments = payments.filter((p) => p.id != id);
  await fs.writeJson(dataFile, newPayments, { spaces: 2 });

  res.json({ message: "Recurring payment cancelled" });
};

//Update Paymnet
exports.updateRecurringPayment = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ error: "Request body is missing" });
    }
    const { id } = req.params;
    const { receiver, amount, frequency, intervalMinutes } = req.body;

    if (!receiver && !amount && !frequency) {
      return res.status(400).json({
        error:
          "Provide at least one field to update: receiver, amount, or frequency",
      });
    }

    let payments = await fs.readJson(dataFile);

    // Find the payment by ID
    const index = payments.findIndex((p) => p.id == id);
    if (index === -1) {
      return res.status(404).json({ error: "Subscription not found" });
    }

    if (receiver) {
      payments[index].receiver = receiver;
      await setDefaultReceiver(receiver); // update default
    }

    if (intervalMinutes) {
      payments[index].intervalMinutes = intervalMinutes;

      payments[index].nextRun = new Date(
        Date.now() + intervalMinutes * 60 * 1000
      ).toISOString();
    }

    if (amount) payments[index].amount = amount;
    
    if (frequency) {
      payments[index].frequency = frequency;

      // Handle interval frequency
      if (frequency === "interval") {
        if (!intervalMinutes) {
          return res
            .status(400)
            .json({ error: "intervalMinutes required for interval mode" });
        }

        payments[index].intervalMinutes = intervalMinutes;

        const nextRun = new Date(Date.now() + intervalMinutes * 60 * 1000);
        payments[index].nextRun = nextRun.toISOString();
      }

      // Handle daily/weekly/monthly
      else if (
        frequency === "daily" ||
        frequency === "weekly" ||
        frequency === "monthly"
      ) {
        let nextRun = new Date();

        if (frequency === "daily") nextRun.setDate(nextRun.getDate() + 1);
        if (frequency === "weekly") nextRun.setDate(nextRun.getDate() + 7);
        if (frequency === "monthly") nextRun.setMonth(nextRun.getMonth() + 1);

        payments[index].nextRun = nextRun.toISOString();
        payments[index].intervalMinutes = null;
      } else {
        return res.status(400).json({ error: "Invalid frequency" });
      }
    }

    // Save back to JSON
    await fs.writeJson(dataFile, payments, { spaces: 2 });

    const updatedSubscription = {
      ...payments[index],
      lastrun: getISTTimestampFromDate(new Date(payments[index].lastRun)),
      nextRun: getISTTimestampFromDate(new Date(payments[index].nextRun)),
    };

    return res.json({
      message: "Subscription updated successfully",
      subscription: updatedSubscription,
    });
  } catch (error) {
    console.error("Error updating subscription:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
