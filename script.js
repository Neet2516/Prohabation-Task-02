document.getElementById("addTaskBtn").addEventListener("click", function () {
  
    let taskName = prompt("Enter Task Name:");
    if (!taskName) return;

    // Ask user for Priority
    let priority = prompt("Enter Priority (High, Medium, Low):");
    if (!priority) priority = "Low"; 

    priority = priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();

    let taskCard = document.createElement("div");
    taskCard.classList.add("task-card");

    taskCard.innerHTML = `
            <div class="task-header" draggable="true">
                <h3>${taskName}</h3>
                <div>
                    <select class ="select-status">
                        <option value="done">Done</option>
                        <option value="progress">In Progress</option>
                        <option value="not-started">Not Started</option>
                    </select>
                    <span class="priority ${priority.toLowerCase()}">${priority}</span>
                    
                
                </div>
            </div>
            <input type="date">
            <button class="btn set-timer" >Set Timer</button>
            <button class ="btn moveon">Move to do NOW -></button>
        `;
    document.getElementById("taskList").appendChild(taskCard);
    taskCard.querySelector(".set-timer").addEventListener("click", openTimerModal);
    counttask();
    enableDragAndDrop(taskCard);
    inprog();
});


function counttask() {
    let countCards = document.querySelectorAll("#taskList .task-card").length;
    console.log("Total task cards:", countCards);

    let countElement = document.getElementById("Ntask"); 
    countElement.innerHTML = countCards;
}
function inprog() {
    counttask();
    let selects = document.querySelectorAll(".select-status");
    let doneCount = 0;
    let progCount = 0;

    selects.forEach(select => {
        if (select.value === "done") {
            select.style.background = "#33d145";
            doneCount++;
        }
        if (select.value === "progress") {

            select.style.background = "#3348d1";
            console.log("hey are u sure progress");
            progCount++;
        }
        if (select.value === "not-started") {
            select.style.background = "#979797";
        }
    });
    let improgtaskno = document.getElementById("Inprogtask");

    improgtaskno.innerHTML = progCount;


    let donetaskno = document.getElementById("donetask");
    donetaskno.innerHTML = doneCount;
}

document.querySelectorAll(".select-status").forEach(e => {
    e.addEventListener("click", inprog)
})

function moveTask(card, targetContainerId) {
    document.getElementById(targetContainerId).appendChild(card);
    counttask();
    inprog();
    updateDoNowCount();
}

// Sirf existing buttons ke liye
document.querySelectorAll(".moveon").forEach(btn => {
    btn.addEventListener("click", function() {
        let card = btn.closest(".task-card");
        if (card.parentElement.id === "doNow") {
            moveTask(card, "taskList");
            btn.innerText = "Move to do now";
        } else {
            moveTask(card, "doNow");
            btn.innerText = "Move Back";
        }
    });
});

function updateDoNowCount() {
    let doNowCount = document.querySelectorAll("#doNow .task-card").length;
    document.getElementById("doNowCount").innerText = doNowCount;
}

const modal = document.getElementById("timerModal");
const closeBtn = document.querySelector(".close");

function openTimerModal() {
    console.log("FOund");
    modal.style.display = "flex";
}
let btnsettimers = document.querySelectorAll(".set-timer");
btnsettimers.forEach(e => {
    e.onclick = openTimerModal;
});



closeBtn.onclick = function () {
    modal.style.display = "none";
}
let timerInterval;

document.getElementById("startTimerBtn").addEventListener("click", () => {
    let hrs = parseInt(document.getElementById("hrs").value) || 0;
    let min = parseInt(document.getElementById("min").value) || 0;
    let sec = parseInt(document.getElementById("sec").value) || 0;

    let totalSeconds = hrs * 3600 + min * 60 + sec;

    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (totalSeconds <= 0) {
            clearInterval(timerInterval);
            alert("Time's up!");
            return;
        }

        totalSeconds--;

        let displayHrs = Math.floor(totalSeconds / 3600);
        let displayMin = Math.floor((totalSeconds % 3600) / 60);
        let displaySec = totalSeconds % 60;

        document.getElementById("countdownDisplay").innerText =
            `${String(displayHrs).padStart(2, '0')} : ${String(displayMin).padStart(2, '0')} : ${String(displaySec).padStart(2, '0')}`;
    }, 1000);
});

let draggedCard = null;

function enableDragAndDrop(card) {
    card.addEventListener("dragstart", function () {
        draggedCard = card;
        setTimeout(() => card.style.display = "none", 0); 
    });

    card.addEventListener("dragend", function () {
        setTimeout(() => {
            draggedCard.style.display = "block";
            draggedCard = null;
        }, 0);
    });
}
function enableDrop(container) {
    container.addEventListener("dragover", function (e) {
        e.preventDefault(); 
    });

    container.addEventListener("drop", function () {
        if (draggedCard) {
            container.appendChild(draggedCard);
            counttask();
            inprog();     
            updateDoNowCount(); 
        }
    });
}

// Apply to existing cards
document.querySelectorAll(".task-card").forEach(enableDragAndDrop);

// Apply to containers
enableDrop(document.getElementById("taskList"));
enableDrop(document.getElementById("doNow"));

// Update Do Now count
function updateDoNowCount() {
    let doNowCount = document.querySelectorAll("#doNow .task-card").length;
    document.getElementById("doNowCount").innerText = doNowCount;
}


