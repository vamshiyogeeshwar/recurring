// Update subscription function
async function updateSubscription() {
  const receiver = document.getElementById("newReceiver")?.value;
  const amount = document.getElementById("newAmount")?.value;
  const mode = document.getElementById("newMode")?.value;

  let frequency = null;
  let intervalMinutes = null;

  if (mode === "frequency") {
    frequency = document.getElementById("newFrequency").value;
  }

  if (mode === "interval") {
    let val = document.getElementById("newIntervalMinutes").value;

    if (val === "custom") {
      val = document.getElementById("newCustomInterval").value;
      if (!val || val <= 0) {
        alert("Enter valid custom minutes");
        return;
      }
    }

    intervalMinutes = Number(val);
    frequency = "interval";
  }

  if (!receiver && !amount && !frequency && !intervalMinutes) {
    alert("Provide at least one field to update");
    return;
  }

  if (receiver) {
    localStorage.setItem("defaultReceiver", receiver);
  }

  const resList = await fetch("http://localhost:5000/api/recurring/list");
  const subscriptions = await resList.json();

  if (!subscriptions || subscriptions.length === 0) {
    alert("No subscription found to update");
    return;
  }

  const subscriptionId = subscriptions[0].id; // automatically pick the first subscription

  const body = {
    receiver: receiver || undefined,
    amount: amount || undefined,
    frequency: frequency || undefined,
    intervalMinutes: intervalMinutes || undefined,
  };

  const res = await fetch(
    `http://localhost:5000/api/recurring/update/${subscriptionId}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );

  const data = await res.json();
  if (data.error) {
    alert(data.error);
  } else {
    alert(data.message);
    document.getElementById("modifyForm").classList.add("hidden");
  }
}

document.getElementById("newMode").addEventListener("change", () => {
  const mode = document.getElementById("newMode").value;

  if (mode === "interval") {
    document.getElementById("newFrequencySection").style.display = "none";
    document.getElementById("newIntervalSection").style.display = "block";
  } else {
    document.getElementById("newFrequencySection").style.display = "block";
    document.getElementById("newIntervalSection").style.display = "none";
  }
});

document.getElementById("newIntervalMinutes").addEventListener("change", () => {
  const val = document.getElementById("newIntervalMinutes").value;
  document.getElementById("newCustomInterval").style.display =
    val === "custom" ? "block" : "none";
});

function goBack() {
  window.location.href = "./subscription.html";
}
