import "./config/env.js";
import app from "./app.js";
import { startRecurringJob } from "./scheduler/recurringJob.js";
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


startRecurringJob();
console.log("SERVER PRIVATE_KEY:", process.env.PRIVATE_KEY);
