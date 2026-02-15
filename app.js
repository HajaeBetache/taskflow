// Task Manager Application
class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.editingId = null;
        
        this.initElements();
        this.initEventListeners();
        this.render();
    }
    
    initElements() {
        this.taskInput = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.countAll = document.getElementById('countAll');
        this.countActive = document.getElementById('countActive');
        this.countCompleted = document.getElementById('countCompleted');
        this.itemsLeft = document.getElementById('itemsLeft');
        this.clearCompleted = document.getElementById('clearCompleted');
    }
    
    initEventListeners() {
        // Add task
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        
        // Filter tabs
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.filter;
                this.render();
            });
        });
        
        // Clear completed
        this.clearCompleted.addEventListener('click', () => this.clearCompletedTasks());
    }
    
    loadTasks() {
        try {
            const stored = localStorage.getItem('tasks');
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Error loading tasks:', e);
            return [];
        }
    }
    
    saveTasks() {
        try {
            localStorage.setItem('tasks', JSON.stringify(this.tasks));
        } catch (e) {
            console.error('Error saving tasks:', e);
        }
    }
    
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    addTask() {
        const text = this.taskInput.value.trim();
        if (!text) return;
        
        const task = {
            id: this.generateId(),
            text: text,
            completed: false,
            createdAt: Date.now()
        };
        
        this.tasks.unshift(task);
        this.saveTasks();
        this.taskInput.value = '';
        this.render();
    }
    
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }
    
    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.render();
    }
    
    startEdit(id) {
        this.editingId = id;
        this.render();
        const input = document.getElementById(`edit-${id}`);
        if (input) {
            input.focus();
            input.select();
        }
    }
    
    saveEdit(id) {
        const input = document.getElementById(`edit-${id}`);
        const newText = input.value.trim();
        
        if (newText) {
            const task = this.tasks.find(t => t.id === id);
            if (task) {
                task.text = newText;
                this.saveTasks();
            }
        }
        
        this.editingId = null;
        this.render();
    }
    
    cancelEdit() {
        this.editingId = null;
        this.render();
    }
    
    clearCompletedTasks() {
        this.tasks = this.tasks.filter(t => !t.completed);
        this.saveTasks();
        this.render();
    }
    
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(t => !t.completed);
            case 'completed':
                return this.tasks.filter(t => t.completed);
            default:
                return this.tasks;
        }
    }
    
    updateCounts() {
        const all = this.tasks.length;
        const active = this.tasks.filter(t => !t.completed).length;
        const completed = this.tasks.filter(t => t.completed).length;
        
        this.countAll.textContent = all;
        this.countActive.textContent = active;
        this.countCompleted.textContent = completed;
        
        this.itemsLeft.textContent = `${active} item${active !== 1 ? 's' : ''} left`;
        
        if (completed > 0) {
            this.clearCompleted.classList.remove('hidden');
        } else {
            this.clearCompleted.classList.add('hidden');
        }
    }
    
    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        if (this.editingId === task.id) {
            // Edit mode
            li.innerHTML = `
                <div class="checkbox ${task.completed ? 'checked' : ''}" data-id="${task.id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                <input 
                    type="text" 
                    id="edit-${task.id}" 
                    class="task-input-edit" 
                    value="${this.escapeHtml(task.text)}"
                >
                <div class="task-actions">
                    <button class="action-btn save" data-save="${task.id}" title="Save">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </button>
                    <button class="action-btn cancel" data-cancel="${task.id}" title="Cancel">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
            `;
            
            // Edit mode event listeners
            const input = li.querySelector('.task-input-edit');
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.saveEdit(task.id);
                if (e.key === 'Escape') this.cancelEdit();
            });
            
            li.querySelector('[data-save]').addEventListener('click', () => this.saveEdit(task.id));
            li.querySelector('[data-cancel]').addEventListener('click', () => this.cancelEdit());
            
        } else {
            // View mode
            li.innerHTML = `
                <div class="checkbox ${task.completed ? 'checked' : ''}" data-id="${task.id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                <span class="task-text" data-id="${task.id}">${this.escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="action-btn edit" data-edit="${task.id}" title="Edit">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button class="action-btn delete" data-delete="${task.id}" title="Delete">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            `;
            
            // View mode event listeners
            li.querySelector('.checkbox').addEventListener('click', () => this.toggleTask(task.id));
            li.querySelector('.task-text').addEventListener('click', () => this.toggleTask(task.id));
            li.querySelector('[data-edit]').addEventListener('click', () => this.startEdit(task.id));
            li.querySelector('[data-delete]').addEventListener('click', () => this.deleteTask(task.id));
        }
        
        return li;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    render() {
        const filteredTasks = this.getFilteredTasks();
        
        // Update counts
        this.updateCounts();
        
        // Show/hide empty state
        if (filteredTasks.length === 0) {
            this.taskList.innerHTML = '';
            this.emptyState.classList.add('show');
            
            // Update empty state message based on filter
            const emptyTitle = this.emptyState.querySelector('.empty-title');
            const emptyText = this.emptyState.querySelector('.empty-text');
            
            if (this.tasks.length === 0) {
                emptyTitle.textContent = 'No tasks yet';
                emptyText.textContent = 'Add a task above to get started';
            } else if (this.currentFilter === 'completed') {
                emptyTitle.textContent = 'No completed tasks';
                emptyText.textContent = 'Complete some tasks to see them here';
            } else if (this.currentFilter === 'active') {
                emptyTitle.textContent = 'No active tasks';
                emptyText.textContent = 'All tasks are completed!';
            }
        } else {
            this.emptyState.classList.remove('show');
            this.taskList.innerHTML = '';
            filteredTasks.forEach(task => {
                this.taskList.appendChild(this.createTaskElement(task));
            });
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new TaskManager();
});
