let allTasks =  JSON.parse(localStorage.getItem("taskManagerTasks"));

let donow=[];
allTasks.forEach(element => {
    if(element.parent == "doNow"){
        donow.push(element);
    }
});
console.log(donow);
donow.forEach(element=>{
    let container = document.querySelector(".container");
    container.innerHTML+=`<div class="task-card">
            <div class="task-header">
                <h2 class="task-title">${element.taskName}</h2>
                <select class="status-dropdown" id="statusDropdown">
                    <option value="not-started">Not Started</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>
                <select class="priority-dropdown" id="priorityDropdown">
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                </select>
            </div>


            <div class="task-details">
                <svg class="calendar-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path
                        d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM5 7h14v12H5V7z" />
                </svg>
                <span>Due Date</span>
                <span>${element.date}</span>
            </div>

            <div class="timer-section">
                <div class="timer-display" id="timerDisplay">00:00:00</div>

                <div class="timer-controls">
                    <button class="control-btn start-btn" id="startBtn">Start</button>
                    <button class="control-btn pause-btn" id="pauseBtn">Pause</button>
                    <button class="control-btn reset-btn" id="resetBtn">Reset</button>
                </div>
            </div>

            <div class="loading-bar">
                <div class="loading-progress" id="loadingProgress"></div>
            </div>

            <button class="mark-done-btn" id="markDoneBtn">Mark Done</button>
        </div>`

})






class TaskTimer {
    constructor() {
        this.totalSeconds = 0; 
        this.isRunning = false;
        this.intervalId = null;
        this.isCompleted = false;

        this.timerDisplay = document.getElementById('timerDisplay');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.markDoneBtn = document.getElementById('markDoneBtn');
        this.statusDropdown = document.getElementById('statusDropdown');
        this.priorityDropdown = document.getElementById('priorityDropdown');
        this.loadingProgress = document.getElementById('loadingProgress');

        this.initEventListeners();
        this.updateDisplay();
        this.updateProgress();
    }

    initEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.markDoneBtn.addEventListener('click', () => this.toggleComplete());

        this.statusDropdown.addEventListener('change', (e) => {
            this.updateStatusStyle(e.target.value);
        });

        this.priorityDropdown.addEventListener('change', (e) => {
            this.updatePriorityStyle(e.target.value);
        });

        // Back arrow functionality
        document.querySelector('.back-arrow').addEventListener('click', () => {
            alert('Navigating back to task list');
        });
    }

    start() {
        if (!this.isRunning && !this.isCompleted) {
            this.isRunning = true;
            this.startBtn.textContent = 'Running...';
            this.statusDropdown.value = 'in-progress';
            this.updateStatusStyle('in-progress');

            this.intervalId = setInterval(() => {
                this.totalSeconds++;
                this.updateDisplay();
                this.updateProgress();
            }, 1000);
        }
    }

    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            this.startBtn.textContent = 'Start';
            clearInterval(this.intervalId);
        }
    }

    reset() {
        this.pause();
        this.totalSeconds = 5090; // Reset to initial time
        this.updateDisplay();
        this.updateProgress();
        this.startBtn.textContent = 'Start';
    }

    toggleComplete() {
        this.isCompleted = !this.isCompleted;

        if (this.isCompleted) {
            this.pause();
            this.markDoneBtn.textContent = 'Completed ✓';
            this.markDoneBtn.classList.add('completed');
            this.statusDropdown.value = 'completed';
            this.updateStatusStyle('completed');
            this.loadingProgress.style.width = '100%';
        } else {
            this.markDoneBtn.textContent = 'Mark Done';
            this.markDoneBtn.classList.remove('completed');
            this.statusDropdown.value = 'in-progress';
            this.updateStatusStyle('in-progress');
            this.updateProgress();
        }
    }

    updateDisplay() {
        const hours = Math.floor(this.totalSeconds / 3600);
        const minutes = Math.floor((this.totalSeconds % 3600) / 60);
        const seconds = this.totalSeconds % 60;

        const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        this.timerDisplay.textContent = timeString;
    }

    updateProgress() {
        if (!this.isCompleted) {
            // Simulate progress based on time worked (assuming 2 hours = 100%)
            const maxSeconds = 7200; // 2 hours
            const progress = Math.min((this.totalSeconds / maxSeconds) * 100, 100);
            this.loadingProgress.style.width = `${progress}%`;
        }
    }

    updateStatusStyle(status) {
        this.statusDropdown.className = 'status-dropdown';
        if (status === 'completed') {
            this.statusDropdown.classList.add('completed');
        }
    }

    updatePriorityStyle(priority) {
        this.priorityDropdown.className = 'priority-dropdown';
        if (priority === 'medium') {
            this.priorityDropdown.classList.add('medium');
        } else if (priority === 'low') {
            this.priorityDropdown.classList.add('low');
        }
    }
}

// Initialize the timer when page loads
document.addEventListener('DOMContentLoaded', () => {
    new TaskTimer();
});
