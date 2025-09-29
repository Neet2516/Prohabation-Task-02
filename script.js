const STORAGE_KEY = "taskManagerTasks";
window.onload = function () {
    let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    tasks.forEach(task => createTaskCard(task, false));
    counttask();
    inprog();
    updateDoNowCount();
};
let count = 0 ;

function saveTasks() {
    let allTasks = [];
    document.querySelectorAll(".task-card").forEach(card => {
        allTasks.push({
            taskName: card.querySelector("h3").innerText,
            priority: card.querySelector(".priority").innerText,
            status: card.querySelector(".select-status").value,
            parent: card.parentElement.id,
            date: card.querySelector("input[type='date']").value,
        });
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(allTasks));
    location.reload(true);

}

// Show/Hide Task Form on Button Click
document.getElementById("addTaskBtn").addEventListener("click", function () {
    document.getElementById("taskForm").classList.toggle("hidden");
});

// Handle Create Task Button
document.getElementById("createTask").addEventListener("click", function () {
    let taskName = document.getElementById("taskName").value.trim();
    let priority = document.getElementById("priority").value;
    let status = document.getElementById("status").value;
    let date = document.getElementById("dueDate").value;

    if (!taskName) {
        alert("⚠️ Please enter a task name.");
        return;
    }
    if (!date) {
        date = new Date().toISOString().split("T")[0]; // Default today
    }

    let taskData = {
        taskName,
        priority,
        status,
        parent: "taskList",
        date
    };

    createTaskCard(taskData, true);

    // Clear form after creating task
    document.getElementById("taskName").value = "";
    document.getElementById("priority").value = "low";
    document.getElementById("status").value = "not-started";
    document.getElementById("dueDate").value = "";
    document.getElementById("taskForm").classList.add("hidden");
});


// Create Task Card (same as your existing but slightly cleaned)
function createTaskCard(taskData, save = true) {
    count+=1;
    let taskCard = document.createElement("div");
    taskCard.classList.add("task-card");

    taskCard.innerHTML = `
        <div class="task-header" id ="task${count}" draggable="true">
            <h3>${taskData.taskName}</h3>
            <div>
                <select class="select-status">
                    <option value="done" ${taskData.status === "done" ? "selected" : ""}>Done</option>
                    <option value="progress" ${taskData.status === "progress" ? "selected" : ""}>In Progress</option>
                    <option value="not-started" ${taskData.status === "not-started" ? "selected" : ""}>Not Started</option>
                </select>
                <span class="priority ${taskData.priority.toLowerCase()}">${taskData.priority}</span>
                <span class ="tasktimer"></span>
            </div>
        </div>
        <input type="date" value="${taskData.date}">
        <button class="btn set-timer" >Set Timer</button>
        <button class="btn moveon">${taskData.parent === "doNow" ? "Move Back" : "Move to do NOW "}</button>
    `;

    document.getElementById(taskData.parent).appendChild(taskCard);

    // Event Listeners
    taskCard.querySelector(".set-timer").addEventListener("click", openTimerModal);

    taskCard.querySelector(".moveon").addEventListener("click", function () {
        let card = taskCard;
        if (card.parentElement.id === "doNow") {
            moveTask(card, "taskList");
            this.innerText = "Move to do NOW ";
        } else {
            moveTask(card, "doNow");
            this.innerText = "Move Back";
        }
        saveTasks();


    });

    taskCard.querySelector(".select-status").addEventListener("change", function () {
        inprog();
        saveTasks();
    });

    taskCard.querySelector("input[type='date']").addEventListener("change", saveTasks);

    enableDragAndDrop(taskCard);

    counttask();
    inprog();
    updateDoNowCount();

    if (save) saveTasks();

}

function moveTask(card, targetContainerId) {
    document.getElementById(targetContainerId).appendChild(card);
    counttask();
    inprog();
    updateDoNowCount();
    saveTasks();
}

function counttask() {
    let countCards = document.querySelectorAll("#taskList .task-card").length;
    document.getElementById("Ntask").innerHTML = countCards;
}

function inprog() {
    let selects = document.querySelectorAll(".select-status");
    let doneCount = 0, progCount = 0;

    selects.forEach(select => {
        if (select.value === "done") {
            select.style.background = "#33d145";
            doneCount++;
        } else if (select.value === "progress") {
            select.style.background = "#3348d1";
            progCount++;
        } else {
            select.style.background = "#979797";
        }
    });

    document.getElementById("Inprogtask").innerHTML = progCount;
    document.getElementById("donetask").innerHTML = doneCount;
}

function updateDoNowCount() {
    let doNowCount = document.querySelectorAll("#doNow .task-card").length;
    document.getElementById("doNowCount").innerText = doNowCount;
}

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
            saveTasks();
        }, 0);
    });
}

function enableDrop(container) {
    container.addEventListener("dragover", e => e.preventDefault());
    container.addEventListener("drop", function () {
        if (draggedCard) {
            container.appendChild(draggedCard);
            counttask();
            inprog();
            updateDoNowCount();
            saveTasks();
        }
    });
}

enableDrop(document.getElementById("taskList"));
enableDrop(document.getElementById("doNow"));

const modal = document.getElementById("timerModal");
const closeBtn = document.querySelector(".close");

function openTimerModal() {
    modal.style.display = "flex";
}


closeBtn.onclick = () => {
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
