let allTasks = JSON.parse(localStorage.getItem("taskManagerTasks")) || [];
let taskTimers = {};

let donow = [];
allTasks.forEach(element => {
    if (element.parent == "doNow") {
        donow.push(element);
    }
});

console.log("Size of donow:", donow.length);
document.getElementById("no-of-task").innerText = `${donow.length}`;

// Add global timer button first
function addGlobalTimerButton() {
    const container = document.querySelector(".container");
    const globalTimerHtml = `
        <div class="global-timer-section" style="margin-bottom: 20px; padding: 15px; background: #f5f5f5; border-radius: 8px;">
            <h3>Global Timer Control</h3>
            <button id="globalStartBtn" class="control-btn start-btn" style="margin-right: 10px;">Start All Tasks (30min intervals)</button>
            <button id="globalStopBtn" class="control-btn pause-btn">Stop Global Timer</button>
            <div id="globalTimerStatus" style="margin-top: 10px; font-weight: bold;"></div>
        </div>
    `;
    container.insertAdjacentHTML('afterbegin', globalTimerHtml);
}

// Create task cards HTML
function createTaskCards() {
    const container = document.querySelector(".container");
    
    donow.forEach(element => {
        const taskCardHtml = `<div class="task-card" id="task-${element.id}">
            <div class="task-header">
                <h2 class="task-title">${element.taskName}</h2>
                <select class="status-dropdown" id="statusDropdown-${element.id}" data-task-id="${element.id}">
                    <option value="not-started" ${(element.status || 'not-started') === 'not-started' ? 'selected' : ''}>Not Started</option>
                    <option value="in-progress" ${(element.status || 'not-started') === 'in-progress' ? 'selected' : ''}>In Progress</option>
                    <option value="completed" ${(element.status || 'not-started') === 'completed' ? 'selected' : ''}>Completed</option>
                </select>
                <select class="priority-dropdown" id="priorityDropdown-${element.id}" data-task-id="${element.id}">
                    <option value="high" ${(element.priority || 'high') === 'high' ? 'selected' : ''}>High</option>
                    <option value="medium" ${(element.priority || 'high') === 'medium' ? 'selected' : ''}>Medium</option>
                    <option value="low" ${(element.priority || 'high') === 'low' ? 'selected' : ''}>Low</option>
                </select>
            </div>

            <div class="task-details">
                <svg class="calendar-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM5 7h14v12H5V7z" />
                </svg>
                <span>Due Date</span>
                <span>${element.date}</span>
            </div>

            <div class="task-details">
                <span>Estimated Duration: ${element.estimatedDuration || '2 hours'}</span>
            </div>

            <div class="timer-section">
                <div class="timer-display" id="timerDisplay-${element.id}">00:00:00</div>
                <div class="timer-controls">
                    <button class="control-btn start-btn" id="startBtn-${element.id}" data-task-id="${element.id}">Start</button>
                    <button class="control-btn pause-btn" id="pauseBtn-${element.id}" data-task-id="${element.id}">Skip</button>
                    <button class="control-btn reset-btn" id="resetBtn-${element.id}" data-task-id="${element.id}">Reset</button>
                </div>
            </div>

            <div class="loading-bar">
                <div class="loading-progress" id="loadingProgress-${element.id}"></div>
            </div>

            <button class="mark-done-btn ${(element.status === 'completed') ? 'completed' : ''}" id="markDoneBtn-${element.id}" data-task-id="${element.id}">
                ${(element.status === 'completed') ? 'Completed ✓' : 'Mark Done'}
            </button>
        </div>`;
        
        container.innerHTML += taskCardHtml;
    });
}

// Global timer functionality
let globalTimerData = {
    isRunning: false,
    currentTaskIndex: 0,
    timeoutId: null,
    incompleteTasks: []
};

function startGlobalTimer() {
    if (globalTimerData.isRunning) return;
    
    globalTimerData.incompleteTasks = donow.filter(task => (task.status || 'not-started') !== 'completed');
    
    if (globalTimerData.incompleteTasks.length === 0) {
        alert('No incomplete tasks to start!');
        return;
    }

    globalTimerData.isRunning = true;
    globalTimerData.currentTaskIndex = 0;
    
    document.getElementById('globalStartBtn').textContent = 'Global Timer Running...';
    document.getElementById('globalStartBtn').disabled = true;
    
    startNextTaskInSequence();
}

function startNextTaskInSequence() {
    if (globalTimerData.currentTaskIndex >= globalTimerData.incompleteTasks.length) {
        document.getElementById('globalTimerStatus').textContent = 'All tasks completed in global timer!';
        stopGlobalTimer();
        return;
    }

    const currentTask = globalTimerData.incompleteTasks[globalTimerData.currentTaskIndex];
    const timer = taskTimers[currentTask.id];
    
    if (timer && !timer.isCompleted) {
        timer.start();
        document.getElementById('globalTimerStatus').textContent = 
            `Global Timer: Running "${currentTask.taskName}" (${globalTimerData.currentTaskIndex + 1}/${globalTimerData.incompleteTasks.length})`;
        
        globalTimerData.timeoutId = setTimeout(() => {
            if (timer.isRunning) {
                timer.pause();
            }
            globalTimerData.currentTaskIndex++;
            startNextTaskInSequence();
        }, 30 * 60 * 1000); // 30 minutes
    } else {
        globalTimerData.currentTaskIndex++;
        startNextTaskInSequence();
    }
}

function stopGlobalTimer() {
    globalTimerData.isRunning = false;
    
    if (globalTimerData.timeoutId) {
        clearTimeout(globalTimerData.timeoutId);
        globalTimerData.timeoutId = null;
    }
    
    // Stop all running timers
    Object.values(taskTimers).forEach(timer => {
        if (timer && timer.isRunning) {
            timer.pause();
        }
    });
    
    document.getElementById('globalStartBtn').textContent = 'Start All Tasks (30min intervals)';
    document.getElementById('globalStartBtn').disabled = false;
    document.getElementById('globalTimerStatus').textContent = 'Global timer stopped.';
}

class TaskTimer {
    constructor(taskId, taskData) {
        this.taskId = taskId;
        this.taskData = { ...taskData }; // Create a copy
        this.totalSeconds = this.loadTimerState();
        this.isRunning = false;
        this.intervalId = null;
        this.isCompleted = (taskData.status === 'completed');

        // Get DOM elements
        this.timerDisplay = document.getElementById(`timerDisplay-${taskId}`);
        this.startBtn = document.getElementById(`startBtn-${taskId}`);
        this.pauseBtn = document.getElementById(`pauseBtn-${taskId}`);
        this.resetBtn = document.getElementById(`resetBtn-${taskId}`);
        this.markDoneBtn = document.getElementById(`markDoneBtn-${taskId}`);
        this.statusDropdown = document.getElementById(`statusDropdown-${taskId}`);
        this.priorityDropdown = document.getElementById(`priorityDropdown-${taskId}`);
        this.loadingProgress = document.getElementById(`loadingProgress-${taskId}`);

        // Check if elements exist
        if (!this.timerDisplay) {
            console.error(`Timer display not found for task ${taskId}`);
            return;
        }

        this.initEventListeners();
        this.updateDisplay();
        this.updateProgress();
        this.updateButtonStates();
    }

    loadTimerState() {
        const timerStates = JSON.parse(localStorage.getItem("taskTimerStates")) || {};
        return timerStates[this.taskId] || 0;
    }

    saveTimerState() {
        const timerStates = JSON.parse(localStorage.getItem("taskTimerStates")) || {};
        timerStates[this.taskId] = this.totalSeconds;
        localStorage.setItem("taskTimerStates", JSON.stringify(timerStates));
    }

    updateTaskInStorage() {
        let allTasks = JSON.parse(localStorage.getItem("taskManagerTasks")) || [];
        const taskIndex = allTasks.findIndex(task => task.id === this.taskId);
        
        if (taskIndex !== -1) {
            allTasks[taskIndex] = { ...allTasks[taskIndex], ...this.taskData };
            localStorage.setItem("taskManagerTasks", JSON.stringify(allTasks));
        }
    }

    initEventListeners() {
        if (this.startBtn) {
            this.startBtn.addEventListener('click', () => this.start());
        }
        if (this.pauseBtn) {
            this.pauseBtn.addEventListener('click', () => this.pause());
        }
        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => this.reset());
        }
        if (this.markDoneBtn) {
            this.markDoneBtn.addEventListener('click', () => this.toggleComplete());
        }

        if (this.statusDropdown) {
            this.statusDropdown.addEventListener('change', (e) => {
                this.taskData.status = e.target.value;
                this.updateTaskInStorage();
                this.updateStatusStyle(e.target.value);
                
                if (e.target.value === 'completed') {
                    this.isCompleted = true;
                    this.pause();
                } else {
                    this.isCompleted = false;
                }
                this.updateButtonStates();
            });
        }

        if (this.priorityDropdown) {
            this.priorityDropdown.addEventListener('change', (e) => {
                this.taskData.priority = e.target.value;
                this.updateTaskInStorage();
                this.updatePriorityStyle(e.target.value);
            });
        }
    }

    start() {
        if (!this.isRunning && !this.isCompleted) {
            this.isRunning = true;
            this.startBtn.textContent = 'Running...';
            
            if (this.statusDropdown && this.statusDropdown.value !== 'completed') {
                this.statusDropdown.value = 'in-progress';
                this.taskData.status = 'in-progress';
                this.updateTaskInStorage();
            }

            this.intervalId = setInterval(() => {
                this.totalSeconds++;
                this.updateDisplay();
                this.updateProgress();
                this.saveTimerState();
            }, 1000);
        }
    }

    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            this.startBtn.textContent = 'Start';
            if (this.intervalId) {
                clearInterval(this.intervalId);
                this.intervalId = null;
            }
            this.saveTimerState();
        }
    }

    reset() {
        this.pause();
        this.totalSeconds = 0;
        this.updateDisplay();
        this.updateProgress();
        this.saveTimerState();
    }

    toggleComplete() {
        this.isCompleted = !this.isCompleted;

        if (this.isCompleted) {
            this.pause();
            this.markDoneBtn.textContent = 'Completed ✓';
            this.markDoneBtn.classList.add('completed');
            this.statusDropdown.value = 'completed';
            this.taskData.status = 'completed';
            this.loadingProgress.style.width = '100%';
        } else {
            this.markDoneBtn.textContent = 'Mark Done';
            this.markDoneBtn.classList.remove('completed');
            this.statusDropdown.value = 'in-progress';
            this.taskData.status = 'in-progress';
            this.updateProgress();
        }
        
        this.updateTaskInStorage();
        this.updateButtonStates();
    }

    updateButtonStates() {
        if (this.isCompleted) {
            if (this.startBtn) this.startBtn.disabled = true;
            if (this.pauseBtn) this.pauseBtn.disabled = true;
        } else {
            if (this.startBtn) this.startBtn.disabled = false;
            if (this.pauseBtn) this.pauseBtn.disabled = false;
        }
    }

    updateDisplay() {
        if (this.timerDisplay) {
            const hours = Math.floor(this.totalSeconds / 3600);
            const minutes = Math.floor((this.totalSeconds % 3600) / 60);
            const seconds = this.totalSeconds % 60;

            const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            this.timerDisplay.textContent = timeString;
        }
    }

    updateProgress() {
        if (this.loadingProgress && !this.isCompleted) {
            const maxSeconds = this.parseEstimatedDuration(this.taskData.estimatedDuration || '2 hours');
            const progress = Math.min((this.totalSeconds / maxSeconds) * 100, 100);
            this.loadingProgress.style.width = `${progress}%`;
        }
    }

    parseEstimatedDuration(duration) {
        const durationStr = duration.toLowerCase();
        let seconds = 7200; // Default 2 hours

        if (durationStr.includes('hour')) {
            const hours = parseFloat(durationStr.match(/(\d+(\.\d+)?)/)?.[0] || 2);
            seconds = hours * 3600;
        } else if (durationStr.includes('minute')) {
            const minutes = parseFloat(durationStr.match(/(\d+(\.\d+)?)/)?.[0] || 120);
            seconds = minutes * 60;
        }

        return seconds;
    }

    updateStatusStyle(status) {
        if (this.statusDropdown) {
            this.statusDropdown.className = 'status-dropdown';
            if (status === 'completed') {
                this.statusDropdown.classList.add('completed');
            }
        }
    }

    updatePriorityStyle(priority) {
        if (this.priorityDropdown) {
            this.priorityDropdown.className = 'priority-dropdown';
            if (priority === 'medium') {
                this.priorityDropdown.classList.add('medium');
            } else if (priority === 'low') {
                this.priorityDropdown.classList.add('low');
            }
        }
    }
}

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Add global timer controls
    addGlobalTimerButton();
    
    // Create all task cards
    createTaskCards();
    
    // Initialize timers AFTER DOM elements are created
    donow.forEach(element => {
        taskTimers[element.id] = new TaskTimer(element.id, element);
    });
    
    // Add global timer event listeners
    document.getElementById('globalStartBtn').addEventListener('click', startGlobalTimer);
    document.getElementById('globalStopBtn').addEventListener('click', stopGlobalTimer);
    
    // Add back arrow functionality
    const backArrow = document.querySelector('.back-arrow');
    if (backArrow) {
        backArrow.addEventListener('click', () => {
            window.location.href = 'index.html';
        });
    }
    
    console.log('Task Manager initialized with', Object.keys(taskTimers).length, 'timers');
});

// Save timer states before page unload
window.addEventListener('beforeunload', () => {
    Object.values(taskTimers).forEach(timer => {
        if (timer && timer.saveTimerState) {
            timer.saveTimerState();
        }
    });
});