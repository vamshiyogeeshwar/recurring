
const express = require("express");
const router = express.Router();
const {
  createRecurringPayment,
  listRecurringPayments,
  cancelRecurringPayment,
  updateRecurringPayment,
} = require("../controllers/recurringController");

//Creation
router.post("/create", createRecurringPayment);

router.get("/defaultReceiver", async (req, res) => {
  const { getDefaultReceiver } = require("../services/defaultReceiverService");
  const receiver = await getDefaultReceiver();
  res.json({ receiver });
});


//Listing
router.get("/list", listRecurringPayments);

//Cancel or delete by ID
router.delete("/cancel/:id", cancelRecurringPayment);

//Update a recurring payment by ID
router.put("/update/:id", updateRecurringPayment);


module.exports = router;
