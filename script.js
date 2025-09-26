document.querySelectorAll(".btn").forEach(btn => {
    btn.addEventListener("click", () => {
        alert("Task moved or timer set!");
    });
});


function counttask() {
    let countCards = document.querySelectorAll("#taskList .task-card").length;
    console.log("Total task cards:", countCards);

    let countElement = document.getElementById("Ntask"); // match case
    countElement.innerHTML = countCards; // update with number
}
function inprog(){
    counttask();
    let selects = document.querySelectorAll(".select-status");
    let doneCount = 0 ;
    let progCount = 0 ;
    
    selects.forEach(select => {
        if (select.value === "done") {
            select.style.background = "red"; 
            doneCount++;
        }
        if(select.value === "progress"){
            
            select.style.background = "green";
            console.log("hey are u sure progress");
            progCount++;
        }
        if(select.value === "not-started"){
            select.style.background="grey";
        }
    });
    let improgtaskno = document.getElementById("Inprogtask");

    improgtaskno.innerHTML = progCount;

    
    let donetaskno = document.getElementById("donetask");
    donetaskno.innerHTML = doneCount;
}


document.getElementById("addTaskBtn").addEventListener("click", function () {
    // Ask user for Task Name
    let taskName = prompt("Enter Task Name:");
    if (!taskName) return; // if user cancels, do nothing

    // Ask user for Priority
    let priority = prompt("Enter Priority (High, Medium, Low):");
    if (!priority) priority = "Low"; // default if nothing entered

    // Normalize priority (capitalize first letter, lower the rest)
    priority = priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();

    // Create task card container
    let taskCard = document.createElement("div");
    taskCard.classList.add("task-card");

    // Insert the inner HTML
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
        `;
    // Append to task list
    document.getElementById("taskList").appendChild(taskCard);
    counttask();
    inprog();
});
document.querySelectorAll(".select-status").forEach(e=>{
    e.addEventListener("click",inprog)
})



// Enable drag & drop
let draggedTask = null;

// Make all existing .task-card draggable
function makeDraggable(task) {
    task.setAttribute("draggable", "true");

    task.addEventListener("dragstart", function () {
        draggedTask = task;
        setTimeout(() => (task.style.display = "none"), 0);
    });

    task.addEventListener("dragend", function () {
        draggedTask = null;
        setTimeout(() => (task.style.display = "block"), 0);
    });
}

// Apply to all current tasks
document.querySelectorAll(".task-card").forEach(makeDraggable);

// Drop zones
function enableDropZone(zone) {
    zone.addEventListener("dragover", function (e) {
        e.preventDefault();
        zone.classList.add("drag-over");
    });

    zone.addEventListener("dragleave", function () {
        zone.classList.remove("drag-over");
    });

    zone.addEventListener("drop", function () {
        zone.classList.remove("drag-over");
        if (draggedTask) {
            zone.appendChild(draggedTask);
        }
    });
}

let doNow = document.getElementById("doNow");

doNow.addEventListener("dragover", function (e) {
    e.preventDefault(); // IMPORTANT: allows dropping
    doNow.classList.add("drag-over"); // optional: highlight
});

doNow.addEventListener("dragleave", function () {
    doNow.classList.remove("drag-over"); // remove highlight
});

doNow.addEventListener("drop", function () {
    doNow.classList.remove("drag-over");
    if (draggedTask) {
        doNow.appendChild(draggedTask); // move task into Do Now section
    }
});

// Enable for both sections
enableDropZone(document.getElementById("taskList"));
enableDropZone(document.getElementById("doNow"));
 
function countDoNowTasks() {
    const doNowDiv = document.getElementById("doNow");
    const doNowTasks = doNowDiv.querySelectorAll(".task-card").length;
    console.log("Tasks in Do Now:", doNowTasks);
    const doNowCountElem = document.getElementById("doNowCount");
    if (doNowCountElem) {
        doNowCountElem.innerHTML = doNowTasks;
    }
}

// Optionally, call this after drop or when needed
doNow.addEventListener("drop", countDoNowTasks);