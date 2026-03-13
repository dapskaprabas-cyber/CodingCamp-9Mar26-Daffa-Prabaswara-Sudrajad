// Productivity Dashboard Application

// ========================================
// GreetingDisplay Module
// ========================================
const GreetingDisplay = {
  // State
  currentTime: null,
  greeting: '',
  updateInterval: null,

  /**
   * Format time as 12-hour format with AM/PM
   * @param {Date} date - Date object to format
   * @returns {string} Formatted time string (e.g., "3:45 PM")
   */
  formatTime(date) {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const period = hours >= 12 ? 'PM' : 'AM';
    
    // Convert to 12-hour format
    hours = hours % 12;
    hours = hours === 0 ? 12 : hours; // 0 should be 12
    
    // Pad minutes with leading zero
    const minutesStr = minutes.toString().padStart(2, '0');
    
    return `${hours}:${minutesStr} ${period}`;
  },

  /**
   * Format date as "Day, Month Date"
   * @param {Date} date - Date object to format
   * @returns {string} Formatted date string (e.g., "Monday, January 1")
   */
  formatDate(date) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    const dayName = days[date.getDay()];
    const monthName = months[date.getMonth()];
    const dayNumber = date.getDate();
    
    return `${dayName}, ${monthName} ${dayNumber}`;
  },

  /**
   * Get greeting based on hour
   * Morning: 5-11, Afternoon: 12-17, Evening: 18-4
   * @param {number} hour - Hour in 24-hour format (0-23)
   * @returns {string} Greeting message
   */
  getGreeting(hour) {
    if (hour >= 5 && hour <= 11) {
      return 'Good Morning';
    } else if (hour >= 12 && hour <= 17) {
      return 'Good Afternoon';
    } else {
      return 'Good Evening';
    }
  },

  /**
   * Update the display with current time, date, and greeting
   */
  updateDisplay() {
    this.currentTime = new Date();
    const hour = this.currentTime.getHours();
    this.greeting = this.getGreeting(hour);
    
    // Update DOM elements
    const timeElement = document.getElementById('time-display');
    const dateElement = document.getElementById('date-display');
    const greetingElement = document.getElementById('greeting-message');
    
    if (timeElement) {
      timeElement.textContent = this.formatTime(this.currentTime);
    }
    
    if (dateElement) {
      dateElement.textContent = this.formatDate(this.currentTime);
    }
    
    if (greetingElement) {
      greetingElement.textContent = this.greeting;
    }
  },

  /**
   * Initialize the GreetingDisplay component
   * Sets up interval to update every second
   */
  init() {
    // Initial update
    this.updateDisplay();
    
    // Set up interval to update every second (1000ms)
    this.updateInterval = setInterval(() => {
      this.updateDisplay();
    }, 1000);
  }
};

// ========================================
// PomodoroTimer Module
// ========================================
const PomodoroTimer = {
  // State
  state: {
    duration: 0,        // Total duration in milliseconds
    remaining: 0,       // Remaining time in milliseconds
    status: 'idle',     // 'idle' | 'running' | 'paused' | 'complete'
    intervalId: null    // Reference to setInterval
  },

  // Storage key for timer duration
  STORAGE_KEY: 'productivity-dashboard-timer-duration',

  /**
   * Load timer duration from Local Storage
   * @returns {number} Duration in milliseconds (defaults to 25 minutes)
   */
  loadDurationFromStorage() {
    try {
      const storedDuration = localStorage.getItem(this.STORAGE_KEY);
      if (storedDuration) {
        const minutes = parseInt(storedDuration, 10);
        if (minutes >= 1 && minutes <= 120) {
          return minutes * 60 * 1000;
        }
      }
    } catch (error) {
      console.error('Error loading timer duration from storage:', error);
    }
    return 25 * 60 * 1000; // Default 25 minutes
  },

  /**
   * Save timer duration to Local Storage
   * @param {number} minutes - Duration in minutes
   */
  saveDurationToStorage(minutes) {
    try {
      localStorage.setItem(this.STORAGE_KEY, minutes.toString());
    } catch (error) {
      console.error('Error saving timer duration to storage:', error);
    }
  },

  /**
   * Initialize timer with stored or default duration
   */
  init() {
    this.state.duration = this.loadDurationFromStorage();
    this.state.remaining = this.state.duration;
    this.state.status = 'idle';
    this.state.intervalId = null;
    
    // Update display
    this.updateDisplay();
    
    // Update duration input field
    this.updateDurationInput();
    
    // Hide completion message
    const completeElement = document.getElementById('timer-complete');
    if (completeElement) {
      completeElement.hidden = true;
    }
    
    // Set up event listeners
    this.setupEventListeners();
  },

  /**
   * Update the duration input field to match current duration
   */
  updateDurationInput() {
    const inputField = document.getElementById('timer-duration-input');
    if (inputField) {
      const minutes = Math.floor(this.state.duration / 60000);
      inputField.value = minutes;
    }
  },

  /**
   * Set custom timer duration
   * @param {number} minutes - Duration in minutes (1-120)
   * @returns {boolean} True if duration was set successfully
   */
  setDuration(minutes) {
    // Validate input
    if (typeof minutes !== 'number' || minutes < 1 || minutes > 120) {
      return false;
    }

    // Don't allow changing duration while timer is running
    if (this.state.status === 'running') {
      return false;
    }

    // Set new duration
    this.state.duration = minutes * 60 * 1000;
    this.state.remaining = this.state.duration;
    this.state.status = 'idle';

    // Save to storage
    this.saveDurationToStorage(minutes);

    // Update display
    this.updateDisplay();

    // Hide completion message
    const completeElement = document.getElementById('timer-complete');
    if (completeElement) {
      completeElement.hidden = true;
    }

    return true;
  },

  /**
   * Format milliseconds to MM:SS format
   * @param {number} ms - Time in milliseconds
   * @returns {string} Formatted time string (e.g., "25:00")
   */
  formatTime(ms) {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    
    // Pad with leading zeros
    const minutesStr = minutes.toString().padStart(2, '0');
    const secondsStr = seconds.toString().padStart(2, '0');
    
    return `${minutesStr}:${secondsStr}`;
  },

  /**
   * Update the timer display
   */
  updateDisplay() {
    const displayElement = document.getElementById('timer-display');
    if (displayElement) {
      displayElement.textContent = this.formatTime(this.state.remaining);
    }
  },

  /**
   * Decrement remaining time by 1 second
   */
  tick() {
    if (this.state.remaining > 0) {
      this.state.remaining -= 1000; // Decrement by 1 second (1000ms)
      this.updateDisplay();
      
      // Check if timer reached zero
      if (this.state.remaining <= 0) {
        this.onComplete();
      }
    }
  },

  /**
   * Handle timer completion
   */
  onComplete() {
    this.state.status = 'complete';
    this.state.remaining = 0;
    
    // Clear interval
    if (this.state.intervalId) {
      clearInterval(this.state.intervalId);
      this.state.intervalId = null;
    }
    
    // Update display
    this.updateDisplay();
    
    // Show completion message
    const completeElement = document.getElementById('timer-complete');
    if (completeElement) {
      completeElement.hidden = false;
    }
  },

  /**
   * Start or resume the timer countdown
   */
  start() {
    // Only start if not already running
    if (this.state.status === 'running') {
      return;
    }
    
    // If completed, reset first
    if (this.state.status === 'complete') {
      this.reset();
    }
    
    // Hide completion message
    const completeElement = document.getElementById('timer-complete');
    if (completeElement) {
      completeElement.hidden = true;
    }
    
    // Update status
    this.state.status = 'running';
    
    // Prevent multiple intervals
    if (this.state.intervalId) {
      clearInterval(this.state.intervalId);
    }
    
    // Start countdown with setInterval
    this.state.intervalId = setInterval(() => {
      this.tick();
    }, 1000);
  },

  /**
   * Stop (pause) the timer countdown
   */
  stop() {
    if (this.state.status === 'running') {
      this.state.status = 'paused';
      
      // Clear interval
      if (this.state.intervalId) {
        clearInterval(this.state.intervalId);
        this.state.intervalId = null;
      }
    }
  },

  /**
   * Reset timer to initial duration
   */
  reset() {
    // Clear any running interval
    if (this.state.intervalId) {
      clearInterval(this.state.intervalId);
      this.state.intervalId = null;
    }
    
    // Reset state
    this.state.remaining = this.state.duration;
    this.state.status = 'idle';
    
    // Update display
    this.updateDisplay();
    
    // Hide completion message
    const completeElement = document.getElementById('timer-complete');
    if (completeElement) {
      completeElement.hidden = true;
    }
  },

  /**
   * Set up event listeners for control buttons
   */
  setupEventListeners() {
    const startButton = document.getElementById('btn-timer-start');
    const stopButton = document.getElementById('btn-timer-stop');
    const resetButton = document.getElementById('btn-timer-reset');
    const setDurationButton = document.getElementById('btn-set-duration');
    const durationInput = document.getElementById('timer-duration-input');
    
    if (startButton) {
      startButton.addEventListener('click', () => {
        this.start();
      });
    }
    
    if (stopButton) {
      stopButton.addEventListener('click', () => {
        this.stop();
      });
    }
    
    if (resetButton) {
      resetButton.addEventListener('click', () => {
        this.reset();
      });
    }

    if (setDurationButton) {
      setDurationButton.addEventListener('click', () => {
        this.handleSetDuration();
      });
    }

    if (durationInput) {
      durationInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
          this.handleSetDuration();
        }
      });
    }
  },

  /**
   * Handle set duration button click
   */
  handleSetDuration() {
    const inputField = document.getElementById('timer-duration-input');
    
    if (!inputField) {
      return;
    }

    const minutes = parseInt(inputField.value, 10);

    if (isNaN(minutes) || minutes < 1 || minutes > 120) {
      alert('Please enter a valid duration between 1 and 120 minutes');
      return;
    }

    if (this.state.status === 'running') {
      alert('Cannot change duration while timer is running. Please stop the timer first.');
      return;
    }

    const success = this.setDuration(minutes);
    
    if (success) {
      console.log(`Timer duration set to ${minutes} minutes`);
    }
  }
};

// ========================================
// TaskList Module
// ========================================
const TaskList = {
  // State
  state: {
    tasks: [],
    isSorted: false  // Track if tasks are sorted alphabetically
  },

  // Storage key constant
  STORAGE_KEY: 'productivity-dashboard-tasks',
  SORT_STATE_KEY: 'productivity-dashboard-tasks-sorted',

  /**
   * Generate unique ID for a task using timestamp
   * @returns {string} Unique identifier
   */
  generateId() {
    return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  },

  /**
   * Validate task text
   * @param {string} text - Task text to validate
   * @returns {Object} Validation result with isValid boolean and error message
   */
  validateTaskText(text) {
    // Check if text is a string
    if (typeof text !== 'string') {
      return {
        isValid: false,
        error: 'Task must be a string'
      };
    }

    // Trim whitespace
    const trimmedText = text.trim();

    // Check if empty after trimming
    if (trimmedText.length === 0) {
      return {
        isValid: false,
        error: 'Task cannot be empty'
      };
    }

    // Check maximum length
    if (trimmedText.length > 500) {
      return {
        isValid: false,
        error: 'Task too long (max 500 characters)'
      };
    }

    return {
      isValid: true,
      text: trimmedText
    };
  },

  /**
   * Create a new task object
   * @param {string} text - Task text
   * @returns {Object} Task object with id, text, completed, createdAt
   */
  createTask(text) {
    const validation = this.validateTaskText(text);
    
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    return {
      id: this.generateId(),
      text: validation.text,
      completed: false,
      createdAt: Date.now()
    };
  },

  /**
   * Save tasks to Local Storage
   * Serializes tasks array to JSON and stores it
   */
  saveToStorage() {
    try {
      const tasksJSON = JSON.stringify(this.state.tasks);
      localStorage.setItem(this.STORAGE_KEY, tasksJSON);
      
      // Save sort state
      localStorage.setItem(this.SORT_STATE_KEY, this.state.isSorted.toString());
    } catch (error) {
      // Handle QuotaExceededError
      if (error.name === 'QuotaExceededError') {
        console.error('Storage limit reached. Please delete some items.');
        alert('Storage limit reached. Please delete some items.');
      } else {
        console.error('Error saving tasks to storage:', error);
      }
      throw error;
    }
  },

  /**
   * Load tasks from Local Storage
   * Retrieves and deserializes tasks from storage
   * @returns {Array} Array of task objects
   */
  loadFromStorage() {
    try {
      const tasksJSON = localStorage.getItem(this.STORAGE_KEY);
      
      // Load sort state
      const sortState = localStorage.getItem(this.SORT_STATE_KEY);
      this.state.isSorted = sortState === 'true';
      
      // If no data exists, return empty array
      if (!tasksJSON) {
        return [];
      }

      // Parse JSON
      const tasks = JSON.parse(tasksJSON);

      // Validate that it's an array
      if (!Array.isArray(tasks)) {
        console.warn('Stored tasks data is not an array, initializing with empty array');
        return [];
      }

      return tasks;
    } catch (error) {
      // Handle JSON parse errors (data corruption)
      console.error('Error loading tasks from storage (data may be corrupted):', error);
      console.warn('Data was corrupted and has been reset');
      
      // Clear corrupted data
      localStorage.removeItem(this.STORAGE_KEY);
      localStorage.removeItem(this.SORT_STATE_KEY);
      
      // Return empty array
      return [];
    }
  },

  /**
   * Add a new task to the list
   * @param {string} text - Task text
   * @returns {Object} The created task object
   */
  addTask(text) {
    // Create task (includes validation)
    const task = this.createTask(text);
    
    // Add to tasks array
    this.state.tasks.push(task);
    
    // Save to storage
    this.saveToStorage();
    
    // Re-render tasks
    this.renderTasks();
    
    return task;
  },

  /**
   * Edit an existing task's text
   * @param {string} id - Task ID
   * @param {string} newText - New task text
   * @returns {Object|null} Updated task object or null if not found
   */
  editTask(id, newText) {
    // Validate new text
    const validation = this.validateTaskText(newText);
    
    if (!validation.isValid) {
      throw new Error(validation.error);
    }
    
    // Find task by ID
    const task = this.state.tasks.find(t => t.id === id);
    
    if (!task) {
      console.warn(`Task with id ${id} not found`);
      return null;
    }
    
    // Update task text
    task.text = validation.text;
    
    // Save to storage
    this.saveToStorage();
    
    // Re-render tasks
    this.renderTasks();
    
    return task;
  },

  /**
   * Toggle task completion status
   * @param {string} id - Task ID
   * @returns {Object|null} Updated task object or null if not found
   */
  toggleTask(id) {
    // Find task by ID
    const task = this.state.tasks.find(t => t.id === id);
    
    if (!task) {
      console.warn(`Task with id ${id} not found`);
      return null;
    }
    
    // Toggle completion status
    task.completed = !task.completed;
    
    // Save to storage
    this.saveToStorage();
    
    // Re-render tasks
    this.renderTasks();
    
    return task;
  },

  /**
   * Delete a task from the list
   * @param {string} id - Task ID
   * @returns {boolean} True if task was deleted, false if not found
   */
  deleteTask(id) {
    // Find task index
    const index = this.state.tasks.findIndex(t => t.id === id);
    
    if (index === -1) {
      console.warn(`Task with id ${id} not found`);
      return false;
    }
    
    // Remove task from array
    this.state.tasks.splice(index, 1);
    
    // Save to storage
    this.saveToStorage();
    
    // Re-render tasks
    this.renderTasks();
    
    // Update button states
    this.updateButtonStates();
    
    return true;
  },

  /**
   * Sort tasks alphabetically by text (case-insensitive)
   */
  sortTasksAlphabetically() {
    this.state.tasks.sort((a, b) => {
      return a.text.toLowerCase().localeCompare(b.text.toLowerCase());
    });
    
    this.state.isSorted = true;
    
    // Save to storage
    this.saveToStorage();
    
    // Re-render tasks
    this.renderTasks();
    
    // Update button states
    this.updateButtonStates();
  },

  /**
   * Clear all tasks from the list
   */
  clearAllTasks() {
    // Request confirmation
    if (this.state.tasks.length === 0) {
      return;
    }

    const confirmed = confirm(`Are you sure you want to delete all ${this.state.tasks.length} tasks? This cannot be undone.`);
    
    if (!confirmed) {
      return;
    }

    // Clear tasks array
    this.state.tasks = [];
    this.state.isSorted = false;
    
    // Save to storage
    this.saveToStorage();
    
    // Re-render tasks
    this.renderTasks();
    
    // Update button states
    this.updateButtonStates();
  },

  /**
   * Update button states (enable/disable, active states)
   */
  updateButtonStates() {
    const clearAllButton = document.getElementById('btn-clear-all-tasks');
    const sortButton = document.getElementById('btn-sort-tasks');
    
    // Disable clear all button if no tasks
    if (clearAllButton) {
      clearAllButton.disabled = this.state.tasks.length === 0;
    }
    
    // Show active state on sort button if sorted
    if (sortButton) {
      if (this.state.isSorted) {
        sortButton.classList.add('active');
      } else {
        sortButton.classList.remove('active');
      }
    }
  },

  /**
   * Render all tasks to the DOM
   * Creates task item HTML with checkbox, text, edit, and delete buttons
   */
  renderTasks() {
    const container = document.getElementById('task-list-container');
    
    if (!container) {
      console.warn('Task list container not found');
      return;
    }
    
    // Clear existing content
    container.innerHTML = '';
    
    // If no tasks, show empty state
    if (this.state.tasks.length === 0) {
      container.innerHTML = '<li class="empty-state">No tasks yet. Add one above!</li>';
      this.updateButtonStates();
      return;
    }
    
    // Render each task
    this.state.tasks.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task-item';
      if (task.completed) {
        li.classList.add('completed');
      }
      li.dataset.id = task.id;
      
      // Create checkbox
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checkbox';
      checkbox.checked = task.completed;
      checkbox.setAttribute('aria-label', `Mark task "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`);
      
      // Create task text span
      const textSpan = document.createElement('span');
      textSpan.className = 'task-text';
      textSpan.textContent = task.text;
      
      // Create edit button
      const editButton = document.createElement('button');
      editButton.className = 'btn-edit';
      editButton.textContent = 'Edit';
      editButton.setAttribute('aria-label', `Edit task "${task.text}"`);
      
      // Create delete button
      const deleteButton = document.createElement('button');
      deleteButton.className = 'btn-delete';
      deleteButton.textContent = 'Delete';
      deleteButton.setAttribute('aria-label', `Delete task "${task.text}"`);
      
      // Append elements to list item
      li.appendChild(checkbox);
      li.appendChild(textSpan);
      li.appendChild(editButton);
      li.appendChild(deleteButton);
      
      // Append list item to container
      container.appendChild(li);
    });
    
    // Update button states
    this.updateButtonStates();
  },

  /**
   * Handle task interactions using event delegation
   * @param {Event} event - Click event
   */
  handleTaskInteraction(event) {
    const taskItem = event.target.closest('.task-item');

    if (!taskItem) return;

    const taskId = taskItem.dataset.id;

    if (event.target.closest('.task-checkbox')) {
      this.toggleTask(taskId);
    }

    if (event.target.closest('.btn-edit')) {
      const task = this.state.tasks.find(t => t.id === taskId);

      if (task) {
        const newText = prompt('Edit task:', task.text);

        if (newText !== null && newText.trim() !== '') {
          try {
            this.editTask(taskId, newText);
          } catch (error) {
            alert(error.message);
          }
        }
      }
    }

    if (event.target.closest('.btn-delete')) {
      const task = this.state.tasks.find(t => t.id === taskId);

      if (task) {
        const confirmed = confirm(`Delete task: "${task.text}"?`);

        if (confirmed) {
          this.deleteTask(taskId);
        }
      }
    }
  },
  /**
   * Handle add task button click
   */
  handleAddTask() {
    const inputField = document.getElementById('task-input-field');
    
    if (!inputField) {
      console.warn('Task input field not found');
      return;
    }
    
    const text = inputField.value;
    
    if (text.trim() === '') {
      alert('Task cannot be empty');
      return;
    }
    
    try {
      this.addTask(text);
      
      // Clear input field
      inputField.value = '';
      
      // Focus back on input for quick entry
      inputField.focus();
    } catch (error) {
      alert(error.message);
    }
  },

  /**
   * Set up event listeners for task interactions
   */
  setupEventListeners() {
    // Event delegation for task list interactions
    const container = document.getElementById('task-list-container');
    
    if (container) {
      container.addEventListener('click', (event) => {
        this.handleTaskInteraction(event);
      });
    }
    
    // Add task button
    const addButton = document.getElementById('btn-add-task');
    
    if (addButton) {
      addButton.addEventListener('click', () => {
        this.handleAddTask();
      });
    }
    
    // Enter key in input field
    const inputField = document.getElementById('task-input-field');
    
    if (inputField) {
      inputField.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
          this.handleAddTask();
        }
      });
    }

    // Sort button
    const sortButton = document.getElementById('btn-sort-tasks');
    
    if (sortButton) {
      sortButton.addEventListener('click', () => {
        this.sortTasksAlphabetically();
      });
    }

    // Clear all button
    const clearAllButton = document.getElementById('btn-clear-all-tasks');
    
    if (clearAllButton) {
      clearAllButton.addEventListener('click', () => {
        this.clearAllTasks();
      });
    }
  },

  /**
   * Initialize the TaskList component
   * Loads tasks from storage and sets up the component
   */
  init() {
    // Load tasks from Local Storage
    this.state.tasks = this.loadFromStorage();
    
    // Render tasks
    this.renderTasks();
    
    // Set up event listeners
    this.setupEventListeners();
    
    console.log('TaskList initialized with', this.state.tasks.length, 'tasks');
  }
};
// ========================================
// QuickLinks Module
// ========================================
const QuickLinks = {
  // State
  state: {
    links: []
  },

  // Storage key constant
  STORAGE_KEY: 'productivity-dashboard-links',

  /**
   * Generate unique ID for a link using timestamp
   * @returns {string} Unique identifier
   */
  generateId() {
    return `link-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  },

  /**
   * Validate and normalize URL
   * Ensures URL has http:// or https:// protocol
   * Auto-prepends "https://" if protocol is missing
   * @param {string} url - URL to validate
   * @returns {Object} Validation result with isValid boolean, normalized URL, and error message
   */
  validateURL(url) {
    // Check if url is a string
    if (typeof url !== 'string') {
      return {
        isValid: false,
        error: 'URL must be a string'
      };
    }

    // Trim whitespace
    const trimmedUrl = url.trim();

    // Check if empty after trimming
    if (trimmedUrl.length === 0) {
      return {
        isValid: false,
        error: 'URL cannot be empty'
      };
    }

    // Check if URL has http:// or https:// protocol
    const hasProtocol = /^https?:\/\//i.test(trimmedUrl);

    // Auto-prepend "https://" if protocol is missing
    const normalizedUrl = hasProtocol ? trimmedUrl : `https://${trimmedUrl}`;

    return {
      isValid: true,
      url: normalizedUrl
    };
  },

  /**
   * Create a new link object
   * @param {string} url - Link URL
   * @returns {Object} Link object with id, url, createdAt
   */
  createLink(url) {
    const validation = this.validateURL(url);

    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    return {
      id: this.generateId(),
      url: validation.url,
      createdAt: Date.now()
    };
  },

  /**
   * Save links to Local Storage
   * Serializes links array to JSON and stores it
   */
  saveToStorage() {
    try {
      const linksJSON = JSON.stringify(this.state.links);
      localStorage.setItem(this.STORAGE_KEY, linksJSON);
    } catch (error) {
      // Handle QuotaExceededError
      if (error.name === 'QuotaExceededError') {
        console.error('Storage limit reached. Please delete some items.');
        alert('Storage limit reached. Please delete some items.');
      } else {
        console.error('Error saving links to storage:', error);
      }
      throw error;
    }
  },

  /**
   * Load links from Local Storage
   * Retrieves and deserializes links from storage
   * @returns {Array} Array of link objects
   */
  loadFromStorage() {
    try {
      const linksJSON = localStorage.getItem(this.STORAGE_KEY);

      // If no data exists, return empty array
      if (!linksJSON) {
        return [];
      }

      // Parse JSON
      const links = JSON.parse(linksJSON);

      // Validate that it's an array
      if (!Array.isArray(links)) {
        console.warn('Stored links data is not an array, initializing with empty array');
        return [];
      }

      return links;
    } catch (error) {
      // Handle JSON parse errors (data corruption)
      console.error('Error loading links from storage (data may be corrupted):', error);
      console.warn('Data was corrupted and has been reset');

      // Clear corrupted data
      localStorage.removeItem(this.STORAGE_KEY);

      // Return empty array
      return [];
    }
  },

  /**
   * Add a new link to the list
   * @param {string} url - Link URL
   * @returns {Object} The created link object
   */
  addLink(url) {
    // Create link (includes validation)
    const link = this.createLink(url);

    // Add to links array
    this.state.links.push(link);

    // Save to storage
    this.saveToStorage();

    // Re-render links
    this.renderLinks();

    return link;
  },

  /**
   * Delete a link from the list
   * @param {string} id - Link ID
   * @returns {boolean} True if link was deleted, false if not found
   */
  deleteLink(id) {
    // Find link index
    const index = this.state.links.findIndex(l => l.id === id);

    if (index === -1) {
      console.warn(`Link with id ${id} not found`);
      return false;
    }

    // Remove link from array
    this.state.links.splice(index, 1);

    // Save to storage
    this.saveToStorage();

    // Re-render links
    this.renderLinks();

    return true;
  },

  /**
   * Open a link in a new browser tab
   * @param {string} url - URL to open
   */
  openLink(url) {
    window.open(url, '_blank');
  },

  /**
   * Render all links to the DOM
   * Creates link item HTML with anchor tags and delete buttons
   */
  renderLinks() {
    const container = document.getElementById('link-list-container');

    if (!container) {
      console.warn('Link list container not found');
      return;
    }

    // Clear existing content
    container.innerHTML = '';

    // If no links, show empty state
    if (this.state.links.length === 0) {
      container.innerHTML = '<li class="empty-state">No links yet. Add one above!</li>';
      return;
    }

    // Render each link
    this.state.links.forEach(link => {
      const li = document.createElement('li');
      li.className = 'link-item';
      li.dataset.id = link.id;

      // Create anchor tag
      const anchor = document.createElement('a');
      anchor.href = link.url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.className = 'link-anchor';
      anchor.textContent = link.url;
      anchor.setAttribute('aria-label', `Open ${link.url} in new tab`);

      // Create delete button
      const deleteButton = document.createElement('button');
      deleteButton.className = 'btn-delete';
      deleteButton.textContent = 'Delete';
      deleteButton.setAttribute('aria-label', `Delete link ${link.url}`);

      // Append elements to list item
      li.appendChild(anchor);
      li.appendChild(deleteButton);

      // Append list item to container
      container.appendChild(li);
    });
  },

  /**
   * Handle link interactions using event delegation
   * @param {Event} event - Click event
   */
  handleLinkInteraction(event) {
    const target = event.target;

    // Find the link item element
    const linkItem = target.closest('.link-item');

    if (!linkItem) {
      return;
    }

    const linkId = linkItem.dataset.id;

    // Handle delete button
    if (target.classList.contains('btn-delete')) {
      const link = this.state.links.find(l => l.id === linkId);

      if (link) {
        const confirmed = confirm(`Delete link: "${link.url}"?`);

        if (confirmed) {
          this.deleteLink(linkId);
        }
      }
    }
  },

  /**
   * Handle add link button click
   */
  handleAddLink() {
    const inputField = document.getElementById('link-input-field');

    if (!inputField) {
      console.warn('Link input field not found');
      return;
    }

    const url = inputField.value;

    if (url.trim() === '') {
      alert('URL cannot be empty');
      return;
    }

    try {
      this.addLink(url);

      // Clear input field
      inputField.value = '';

      // Focus back on input for quick entry
      inputField.focus();
    } catch (error) {
      alert(error.message);
    }
  },

  /**
   * Set up event listeners for link interactions
   */
  setupEventListeners() {
    // Event delegation for link list interactions
    const container = document.getElementById('link-list-container');

    if (container) {
      container.addEventListener('click', (event) => {
        this.handleLinkInteraction(event);
      });
    }

    // Add link button
    const addButton = document.getElementById('btn-add-link');

    if (addButton) {
      addButton.addEventListener('click', () => {
        this.handleAddLink();
      });
    }

    // Enter key in input field
    const inputField = document.getElementById('link-input-field');

    if (inputField) {
      inputField.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
          this.handleAddLink();
        }
      });
    }
  },

  /**
   * Initialize the QuickLinks component
   * Loads links from storage and sets up the component
   */
  init() {
    // Load links from Local Storage
    this.state.links = this.loadFromStorage();

    // Render links
    this.renderLinks();

    // Set up event listeners
    this.setupEventListeners();

    console.log('QuickLinks initialized with', this.state.links.length, 'links');
  }
};

// ========================================
// ThemeManager Module
// ========================================
const ThemeManager = {
  // Storage key for theme preference
  STORAGE_KEY: 'productivity-dashboard-theme',

  /**
   * Load theme preference from Local Storage
   * @returns {string} 'light' or 'dark' (defaults to 'light')
   */
  loadThemeFromStorage() {
    try {
      const storedTheme = localStorage.getItem(this.STORAGE_KEY);
      if (storedTheme === 'dark' || storedTheme === 'light') {
        return storedTheme;
      }
    } catch (error) {
      console.error('Error loading theme from storage:', error);
    }
    return 'light'; // Default to light theme
  },

  /**
   * Save theme preference to Local Storage
   * @param {string} theme - 'light' or 'dark'
   */
  saveThemeToStorage(theme) {
    try {
      localStorage.setItem(this.STORAGE_KEY, theme);
    } catch (error) {
      console.error('Error saving theme to storage:', error);
    }
  },

  /**
   * Apply theme to the document
   * @param {string} theme - 'light' or 'dark'
   */
  applyTheme(theme) {
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
    
    // Update theme toggle icon
    this.updateThemeIcon(theme);
  },

  /**
   * Update the theme toggle button icon
   * @param {string} theme - 'light' or 'dark'
   */
  updateThemeIcon(theme) {
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
      themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
  },

  /**
   * Toggle between light and dark themes
   */
  toggleTheme() {
    const currentTheme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    this.applyTheme(newTheme);
    this.saveThemeToStorage(newTheme);
  },

  /**
   * Set up event listener for theme toggle button
   */
  setupEventListener() {
    const toggleButton = document.getElementById('theme-toggle');
    
    if (toggleButton) {
      toggleButton.addEventListener('click', () => {
        this.toggleTheme();
      });
    }
  },

  /**
   * Initialize the ThemeManager
   */
  init() {
    // Load and apply stored theme
    const theme = this.loadThemeFromStorage();
    this.applyTheme(theme);
    
    // Set up event listener
    this.setupEventListener();
    
    console.log('ThemeManager initialized with theme:', theme);
  }
};

// ========================================
// Dashboard Module (Main Controller)
// ========================================
const Dashboard = {
  /**
   * Check if Local Storage is supported and available
   * @returns {boolean} True if Local Storage is available, false otherwise
   */
  checkLocalStorageSupport() {
    try {
      const testKey = '__localStorage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (error) {
      return false;
    }
  },

  /**
   * Display warning message for Local Storage unavailability
   */
  displayStorageWarning() {
    const warningMessage = document.createElement('div');
    warningMessage.className = 'storage-warning';
    warningMessage.style.cssText = 'background-color: #fff3cd; color: #856404; padding: 12px; margin: 10px; border: 1px solid #ffeaa7; border-radius: 4px; text-align: center;';
    warningMessage.textContent = 'Warning: Local Storage is not available. Your data will not be saved between sessions.';
    
    // Insert at the top of the body
    document.body.insertBefore(warningMessage, document.body.firstChild);
  },

  /**
   * Initialize a component with error handling
   * @param {Object} component - Component object with init() method
   * @param {string} componentName - Name of the component for logging
   * @returns {boolean} True if initialization succeeded, false otherwise
   */
  initializeComponent(component, componentName) {
    try {
      console.log(`Initializing ${componentName}...`);
      component.init();
      console.log(`${componentName} initialized successfully`);
      return true;
    } catch (error) {
      console.error(`Error initializing ${componentName}:`, error);
      
      // Display user-friendly error message
      this.displayComponentError(componentName, error);
      
      return false;
    }
  },

  /**
   * Display user-friendly error message for component initialization failure
   * @param {string} componentName - Name of the component that failed
   * @param {Error} error - Error object
   */
  displayComponentError(componentName, error) {
    // Check if it's a storage quota exceeded error
    if (error.name === 'QuotaExceededError') {
      alert(`Storage quota exceeded while initializing ${componentName}. Please delete some items to free up space.`);
    } else {
      // Generic error message
      console.warn(`${componentName} failed to initialize but the application will continue running.`);
    }
  },

  /**
   * Handle data corruption by clearing and reinitializing with empty arrays
   * This is called when JSON parsing fails during component initialization
   */
  handleDataCorruption() {
    console.warn('Detected data corruption. Clearing corrupted data and reinitializing...');
    
    try {
      // Clear all application storage keys
      localStorage.removeItem('productivity-dashboard-tasks');
      localStorage.removeItem('productivity-dashboard-links');
      
      console.log('Corrupted data cleared successfully');
    } catch (error) {
      console.error('Error clearing corrupted data:', error);
    }
  },

  /**
   * Initialize all components in the correct order
   * Components are initialized with error handling to prevent cascading failures
   */
  init() {
    console.log('Productivity Dashboard initializing...');
    
    // Check for Local Storage support
    const hasLocalStorage = this.checkLocalStorageSupport();
    
    if (!hasLocalStorage) {
      console.warn('Local Storage is not available');
      this.displayStorageWarning();
    } else {
      console.log('Local Storage is available');
    }
    
    // Initialize components in order
    // Each component initialization is wrapped in try-catch to prevent one failure from crashing the entire app
    
    // 0. Initialize ThemeManager (should be first for visual consistency)
    this.initializeComponent(ThemeManager, 'ThemeManager');
    
    // 1. Initialize GreetingDisplay (no storage dependency)
    this.initializeComponent(GreetingDisplay, 'GreetingDisplay');
    
    // 2. Initialize PomodoroTimer (depends on Local Storage for duration)
    this.initializeComponent(PomodoroTimer, 'PomodoroTimer');
    
    // 3. Initialize TaskList (depends on Local Storage)
    this.initializeComponent(TaskList, 'TaskList');
    
    // 4. Initialize QuickLinks (depends on Local Storage)
    this.initializeComponent(QuickLinks, 'QuickLinks');
    
    console.log('Productivity Dashboard initialization complete');
  }
};

// ========================================
// Dashboard Initialization
// ========================================
document.addEventListener('DOMContentLoaded', () => {
  Dashboard.init();
});
