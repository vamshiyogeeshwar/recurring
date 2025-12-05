const BASE_URL = "http://localhost:5000/api/recurring";
let selectedSubscriptionId = null;
let currentModalSubscriptionId = null;

function setDefaultReceiver() {
  const receiverInput = document.getElementById("receiver");
  const defaultReceiver = localStorage.getItem("defaultReceiver");
  if (receiverInput && defaultReceiver) {
    receiverInput.value = defaultReceiver;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setDefaultReceiver();

  const modeElement = document.getElementById("mode");
  const intervalElement = document.getElementById("intervalMinutes");

  if (modeElement) {
    modeElement.addEventListener("change", () => {
      const mode = modeElement.value;
      if (mode === "interval") {
        document.getElementById("frequencySection").style.display = "none";
        document.getElementById("intervalSection").style.display = "block";
      } else {
        document.getElementById("frequencySection").style.display = "block";
        document.getElementById("intervalSection").style.display = "none";
      }
    });
  }

  if (intervalElement) {
    intervalElement.addEventListener("change", () => {
      const val = intervalElement.value;
      const customInterval = document.getElementById("customInterval");
      if (customInterval) {
        customInterval.style.display = val === "custom" ? "block" : "none";
      }
    });
  }
  listSubscriptions();
});

function goToSubscription() {
  window.location.href = "subscription.html";
}
function goHome() {
  window.location.href = "/fronetnd/index.html";
}

function closeProfileMenu() {
  document.getElementById("profileDropdown").style.display = "none";
}

// Profile menu
function toggleProfileMenu() {
  const menu = document.getElementById("profileDropdown");
  menu.style.display = menu.style.display === "block" ? "none" : "block";
}

function goToPersonalInfo() {
  window.location.href = "personalinfo.html";
}



function showModifyForm() {
  const modifyForm = document.getElementById("modifyForm");
  if (modifyForm) modifyForm.classList.remove("hidden");

}

// Convert ISO → IST string
function convertToIST(iso) {
  const date = new Date(iso);
  return date.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
}



//create
async function createSubscription() {
  const receiverInput = document.getElementById("receiver");
  const amountInput = document.getElementById("amount");
  const modeElement = document.getElementById("mode");

  if (!receiverInput || !amountInput || !modeElement)
    return alert("Required input elements missing");

  const receiver = receiverInput.value;
  const amount = amountInput.value;
  const mode = modeElement.value;

  let frequency = null;
  let intervalMinutes = null;

  if (!receiver || !amount) return alert("Receiver and amount required");

  if (mode === "frequency") {
    const frequencyElement = document.getElementById("frequency");
    if (!frequencyElement) return alert("Frequency input missing");
    frequency = frequencyElement.value;
  } else {
    let val = document.getElementById("intervalMinutes")?.value;
    if (val === "custom") {
      val = document.getElementById("customInterval")?.value;
      if (!val || val <= 0) return alert("Enter valid custom minutes");
    }
    intervalMinutes = Number(val);
    frequency = "interval"; 
  }

  localStorage.setItem("defaultReceiver", receiver);

  try {
    const res = await fetch(`${BASE_URL}/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiver, amount, frequency, intervalMinutes }),
    });
    const data = await res.json();
    if (data.message) alert(data.message);
    selectedSubscriptionId = data.txHash;
    listSubscriptions();
  } catch (err) {
    console.error("Error creating subscription:", err);
    alert("Failed to create subscription");
  }
}

// List subscriptions
async function listSubscriptions() {
  try {
    const res = await fetch(`${BASE_URL}/list`);
    const data = await res.json();
    const tbody = document.querySelector("#subscriptionsTable tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    data.forEach((sub) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${sub.id}</td>
        <td>${sub.receiver || localStorage.getItem("defaultReceiver")}</td>
        <td>${sub.amount}</td>
        <td>${sub.frequency}</td>
        <td>${convertToIST(sub.lastRun)}</td>
        <td>${convertToIST(sub.nextRun)}</td>
      `;

      tr.addEventListener("click", () => openModal(sub));

      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("Error fetching subscriptions:", err);
  }
}

function openModal(subscription) {
  const modal = document.getElementById("subscriptionModal");
  if(!modal) return;

  document.getElementById("modal-id").textContent = subscription.id;
  document.getElementById("modal-receiver").textContent =
    subscription.receiver || localStorage.getItem("defaultReceiver") || "N/A";
  document.getElementById("modal-amount").textContent = subscription.amount;
  document.getElementById("modal-frequency").textContent =
    subscription.frequency;
  document.getElementById("modal-lastRun").textContent = convertToIST(
    subscription.lastRun
  );
  document.getElementById("modal-nextRun").textContent = convertToIST(
    subscription.nextRun
  );

  currentModalSubscriptionId = subscription.id;
  selectedSubscriptionId = subscription.id;
  modal.style.display = "block";
}


function closeModal() {
  const modal = document.getElementById("subscriptionModal");
  modal.style.display = "none";
  currentModalSubscriptionId = null;
}

async function cancelFromModal() {
  if (!currentModalSubscriptionId) return;
try{
    await fetch(`${BASE_URL}/cancel/${currentModalSubscriptionId}`, {
    method: "DELETE",
  });
  alert("Subscription canceled");
  closeModal();

  listSubscriptions();

  window.location.href = "personalinfo.html";
}
catch (err) {
    console.error("Error canceling subscription:", err);
    alert("Failed to cancel subscription");
  }
}

