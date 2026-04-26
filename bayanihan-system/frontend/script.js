const API = "http://127.0.0.1:8000/api/tasks/";

/* -----------------------------
   USER SYSTEM (FIXED)
------------------------------*/
let currentUserId;

function initUser() {

  let saved = sessionStorage.getItem("userId");

  if (!saved) {
    saved = prompt("Enter User ID (1 or 2):");

    if (saved !== "1" && saved !== "2") {
      alert("Invalid user. Defaulting to User 1.");
      saved = "1";
    }

    sessionStorage.setItem("userId", saved);
  }

  currentUserId = Number(saved);

  document.getElementById("userDisplay").innerText =
    "Current User: User " + currentUserId;
}

function switchUser() {

  sessionStorage.removeItem("userId");

  let newUser = prompt("Enter User ID (1 or 2):");

  if (newUser === "1" || newUser === "2") {
    sessionStorage.setItem("userId", newUser);
    currentUserId = Number(newUser);
    document.getElementById("userDisplay").innerText =
      "Current User: User " + currentUserId;
    loadTasks();
  } else {
    alert("Only 1 or 2 allowed.");
  }
}

/* -----------------------------
   OFFER HANDLER
------------------------------*/
function handleOfferType() {

  let type = document.getElementById("offerType").value;

  document.getElementById("cashInput").style.display =
    type === "cash" ? "block" : "none";

  document.getElementById("goodsInput").style.display =
    type === "goods" ? "block" : "none";
}

/* -----------------------------
   LOAD TASKS (MAIN FIX HERE)
------------------------------*/
function loadTasks() {

  fetch(API)
    .then(res => res.json())
    .then(data => {

      let list = document.getElementById("taskList");
      list.innerHTML = "";

      let total = 0, ongoing = 0, completed = 0;

      data.forEach(task => {

        total++;

        if (task.status === "ongoing") ongoing++;
        if (task.status === "completed") completed++;

        let isOwner =
          Number(task.created_by) === currentUserId;

        let buttons = "";

        /* ---------------- OWNER VIEW ---------------- */
        if (isOwner) {

          if (task.status === "completed") {
            buttons = `<span style="color:green;">✔ Completed</span>`;
          } else {
            buttons = `
              <button onclick="deleteTask(${task.id})">Delete</button>
              <button onclick="completeTask(${task.id})">Complete</button>
            `;
          }

        }

        /* ---------------- OTHER USER VIEW ---------------- */
        else {

          if (task.status === "completed") {
            buttons = `<span style="color:green;">✔ Task already completed</span>`;
          }
          else if (task.status === "ongoing") {
            buttons = `<span style="color:orange;">🔒 Already accepted</span>`;
          }
          else {
            buttons = `
              <button onclick="acceptTask(${task.id})">Accept</button>
            `;
          }
        }

        let div = document.createElement("div");
        div.className = "task";

        div.innerHTML = `
          <b>${task.title}</b><br>
          ${task.description}<br>
          <small>Offer: ${task.exchange_offer || "None"}</small><br>
          <small>Status: ${task.status}</small><br><br>
          ${buttons}
        `;

        list.appendChild(div);
      });

      document.getElementById("total").innerText = total;
      document.getElementById("ongoing").innerText = ongoing;
      document.getElementById("completed").innerText = completed;
    });
}

/* -----------------------------
   ADD TASK
------------------------------*/
function addTask() {

  let type = document.getElementById("offerType").value;
  let cash = document.getElementById("cashInput").value;
  let goods = document.getElementById("goodsInput").value;

  let offer = "";

  if (type === "cash") offer = "Cash: ₱" + cash;
  if (type === "goods") offer = "Goods: " + goods;

  fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: document.getElementById("title").value,
      description: document.getElementById("desc").value,
      exchange_offer: offer,
      created_by: currentUserId,
      status: "pending"
    })
  })
  .then(() => loadTasks());
}

/* -----------------------------
   DELETE TASK
------------------------------*/
function deleteTask(id) {
  fetch(API + id + "/", { method: "DELETE" })
    .then(() => loadTasks());
}

/* -----------------------------
   ACCEPT TASK
------------------------------*/
function acceptTask(id) {
  fetch(API + id + "/", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "ongoing" })
  })
  .then(() => loadTasks());
}

/* -----------------------------
   COMPLETE TASK
------------------------------*/
function completeTask(id) {
  fetch(API + id + "/", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "completed" })
  })
  .then(() => loadTasks());
}

/* -----------------------------
   INIT
------------------------------*/
initUser();
loadTasks();