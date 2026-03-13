# Design Document: Productivity Dashboard

## Overview

The Productivity Dashboard is a client-side web application built with vanilla HTML, CSS, and JavaScript. It provides an integrated workspace combining time awareness, Pomodoro-style focus timing, task management, and quick website access. The application runs entirely in the browser with no backend dependencies, using Local Storage for data persistence.

### Key Design Principles

- **Simplicity**: Single-page application with minimal file structure (1 HTML, 1 CSS, 1 JS)
- **Privacy**: All data stored locally in the browser, no external services
- **Performance**: Fast load times (<2 seconds) and responsive interactions (<200ms)
- **Maintainability**: Clear separation of concerns with modular JavaScript components

### Technology Stack

- **HTML5**: Semantic markup for structure
- **CSS3**: Modern styling with flexbox/grid for layout
- **Vanilla JavaScript (ES6+)**: No frameworks, using modern browser APIs
- **Local Storage API**: Client-side data persistence

## Architecture

### Component Structure

The application follows a modular component-based architecture where each major feature is encapsulated in its own module:

```
Dashboard (Main Controller)
├── GreetingDisplay
│   ├── TimeDisplay
│   └── GreetingMessage
├── PomodoroTimer
│   ├── TimerDisplay
│   └── TimerControls
├── TaskList
│   ├── TaskInput
│   ├── TaskItem[]
│   └── TaskStorage
└── QuickLinks
    ├── LinkInput
    ├── LinkItem[]
    └── LinkStorage
```

### Data Flow

1. **Initialization**: Dashboard loads → Components initialize → Data retrieved from Local Storage → UI rendered
2. **User Interaction**: User action → Component handler → State update → Local Storage update → UI update
3. **Time Updates**: setInterval → Time check → Greeting/Timer update → UI refresh

### Module Responsibilities

**Dashboard Module**
- Application initialization and coordination
- Component lifecycle management
- Global event handling

**GreetingDisplay Module**
- Current time and date display
- Time-based greeting calculation
- Automatic updates every second

**PomodoroTimer Module**
- Timer state management (idle, running, paused)
- Countdown logic with 1-second intervals
- Timer controls (start, stop, reset)
- Completion notification

**TaskList Module**
- Task CRUD operations (Create, Read, Update, Delete)
- Task state management (text, completion status, ID)
- Local Storage synchronization
- Task rendering and event delegation

**QuickLinks Module**
- Link CRUD operations
- Local Storage synchronization
- Link rendering and navigation

## Components and Interfaces

### GreetingDisplay Component

**Purpose**: Display current time, date, and time-appropriate greeting

**State**:
```javascript
{
  currentTime: Date,
  greeting: string,
  updateInterval: number
}
```

**Public Methods**:
- `init()`: Initialize component and start update interval
- `updateDisplay()`: Refresh time, date, and greeting
- `getGreeting(hour)`: Calculate greeting based on time period
- `formatTime(date)`: Format time as 12-hour with AM/PM
- `formatDate(date)`: Format date as "Day, Month Date"

**DOM Structure**:
```html
<div class="greeting-display">
  <div class="time">HH:MM AM/PM</div>
  <div class="date">Day, Month Date</div>
  <div class="greeting">Good [Morning/Afternoon/Evening]</div>
</div>
```

### PomodoroTimer Component

**Purpose**: Provide 25-minute focus timer with start/stop/reset controls

**State**:
```javascript
{
  duration: number,        // milliseconds
  remaining: number,       // milliseconds
  status: 'idle' | 'running' | 'paused' | 'complete',
  intervalId: number | null
}
```

**Public Methods**:
- `init()`: Initialize timer with default duration
- `start()`: Begin or resume countdown
- `stop()`: Pause countdown
- `reset()`: Reset to initial duration
- `tick()`: Decrement remaining time by 1 second
- `formatTime(ms)`: Convert milliseconds to MM:SS format
- `onComplete()`: Handle timer completion

**DOM Structure**:
```html
<div class="pomodoro-timer">
  <div class="timer-display">MM:SS</div>
  <div class="timer-controls">
    <button class="btn-start">Start</button>
    <button class="btn-stop">Stop</button>
    <button class="btn-reset">Reset</button>
  </div>
  <div class="timer-complete" hidden>Time's up!</div>
</div>
```

### TaskList Component

**Purpose**: Manage to-do list with persistence

**State**:
```javascript
{
  tasks: Array<{
    id: string,
    text: string,
    completed: boolean,
    createdAt: number
  }>
}
```

**Public Methods**:
- `init()`: Load tasks from storage and render
- `addTask(text)`: Create new task
- `editTask(id, newText)`: Update task text
- `toggleTask(id)`: Toggle completion status
- `deleteTask(id)`: Remove task
- `renderTasks()`: Update DOM with current tasks
- `saveToStorage()`: Persist tasks to Local Storage
- `loadFromStorage()`: Retrieve tasks from Local Storage

**DOM Structure**:
```html
<div class="task-list">
  <div class="task-input">
    <input type="text" placeholder="Add a new task...">
    <button class="btn-add">Add</button>
  </div>
  <ul class="tasks">
    <li class="task-item" data-id="...">
      <input type="checkbox" class="task-checkbox">
      <span class="task-text">Task text</span>
      <button class="btn-edit">Edit</button>
      <button class="btn-delete">Delete</button>
    </li>
  </ul>
</div>
```

### QuickLinks Component

**Purpose**: Manage favorite website shortcuts with persistence

**State**:
```javascript
{
  links: Array<{
    id: string,
    url: string,
    createdAt: number
  }>
}
```

**Public Methods**:
- `init()`: Load links from storage and render
- `addLink(url)`: Create new link
- `deleteLink(id)`: Remove link
- `openLink(url)`: Open URL in new tab
- `renderLinks()`: Update DOM with current links
- `saveToStorage()`: Persist links to Local Storage
- `loadFromStorage()`: Retrieve links from Local Storage
- `validateURL(url)`: Ensure URL is properly formatted

**DOM Structure**:
```html
<div class="quick-links">
  <div class="link-input">
    <input type="url" placeholder="Add a website URL...">
    <button class="btn-add">Add</button>
  </div>
  <ul class="links">
    <li class="link-item" data-id="...">
      <a href="..." target="_blank" class="link-url">URL</a>
      <button class="btn-delete">Delete</button>
    </li>
  </ul>
</div>
```

## Data Models

### Task Model

```javascript
{
  id: string,           // UUID or timestamp-based unique identifier
  text: string,         // Task description (1-500 characters)
  completed: boolean,   // Completion status
  createdAt: number     // Unix timestamp in milliseconds
}
```

**Validation Rules**:
- `id`: Must be unique, non-empty string
- `text`: Must be non-empty after trimming, max 500 characters
- `completed`: Must be boolean
- `createdAt`: Must be positive number

**Storage Key**: `productivity-dashboard-tasks`

**Storage Format**: JSON array of task objects

### Link Model

```javascript
{
  id: string,           // UUID or timestamp-based unique identifier
  url: string,          // Valid URL with protocol
  createdAt: number     // Unix timestamp in milliseconds
}
```

**Validation Rules**:
- `id`: Must be unique, non-empty string
- `url`: Must be valid URL format (http:// or https://)
- `createdAt`: Must be positive number

**Storage Key**: `productivity-dashboard-links`

**Storage Format**: JSON array of link objects

### Timer Configuration Model

```javascript
{
  duration: number      // Duration in minutes (1-60)
}
```

**Storage Key**: `productivity-dashboard-timer-config`

**Storage Format**: JSON object (used for optional configurable timer feature)

### Theme Preference Model

```javascript
{
  theme: 'light' | 'dark'
}
```

**Storage Key**: `productivity-dashboard-theme`

**Storage Format**: JSON object (used for optional theme switching feature)

### User Name Model

```javascript
{
  name: string          // User's custom name (1-50 characters)
}
```

**Storage Key**: `productivity-dashboard-user-name`

**Storage Format**: JSON object (used for optional custom greeting feature)


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Time Format Correctness

*For any* Date object, the time formatting function should produce a string matching the 12-hour format pattern (HH:MM AM/PM) where hours are 1-12, minutes are 00-59, and the period is either AM or PM.

**Validates: Requirements 1.1**

### Property 2: Date Format Completeness

*For any* Date object, the date formatting function should produce a string containing the day of week name, month name, and day number.

**Validates: Requirements 1.2**

### Property 3: Greeting Matches Time Period

*For any* hour value (0-23), the greeting function should return "Good Morning" for hours 5-11, "Good Afternoon" for hours 12-17, and "Good Evening" for hours 18-4.

**Validates: Requirements 2.1, 2.2, 2.3**

### Property 4: Timer Start Begins Countdown

*For any* timer state with remaining time greater than zero, starting the timer should cause the remaining time to decrease when the tick function is called.

**Validates: Requirements 3.2**

### Property 5: Timer Stop Preserves Time

*For any* running timer state, stopping the timer should preserve the current remaining time value (no further decrements occur).

**Validates: Requirements 3.3**

### Property 6: Timer Reset Returns to Initial Duration

*For any* timer state (idle, running, paused, or complete), resetting the timer should set the remaining time to the initial duration (25 minutes by default).

**Validates: Requirements 3.4**

### Property 7: Timer Format Produces MM:SS

*For any* non-negative time value in milliseconds, the timer format function should produce a string in MM:SS format where MM is zero-padded minutes and SS is zero-padded seconds.

**Validates: Requirements 3.6**

### Property 8: Adding Task Increases List Size

*For any* task list and any valid (non-empty, trimmed) task text, adding the task should increase the task list length by exactly one and the new task should contain the provided text.

**Validates: Requirements 4.1**

### Property 9: Editing Task Updates Text

*For any* existing task and any valid new text, editing the task should result in the task's text property being updated to the new value while preserving the task's ID and other properties.

**Validates: Requirements 4.2**

### Property 10: Toggle Completion Round-Trip

*For any* task, toggling the completion status twice should return the task to its original completion state.

**Validates: Requirements 4.3**

### Property 11: Deleting Task Removes From List

*For any* task in the task list, deleting that task should result in the task no longer being present in the list (filtered by ID).

**Validates: Requirements 4.4**

### Property 12: Task Rendering Contains Required Data

*For any* task, the rendered DOM element should contain the task text, a visual indicator of completion status (checkbox or CSS class), and visual distinction between completed and incomplete states.

**Validates: Requirements 4.5, 4.6**

### Property 13: Task Storage Round-Trip

*For any* valid task object, serializing it to JSON, storing in Local Storage, then retrieving and deserializing should produce an equivalent task object with the same id, text, completed status, and createdAt timestamp.

**Validates: Requirements 5.1, 5.4, 5.5**

### Property 14: Task Update Persists to Storage

*For any* task modification (text change or completion toggle), the updated task data should be reflected in Local Storage immediately after the operation.

**Validates: Requirements 5.2**

### Property 15: Task Deletion Removes From Storage

*For any* task deletion, the task should no longer exist in Local Storage after the operation (querying by ID should return null/undefined).

**Validates: Requirements 5.3**

### Property 16: Adding Link Increases List Size

*For any* link list and any valid URL (with http:// or https:// protocol), adding the link should increase the link list length by exactly one and the new link should contain the provided URL.

**Validates: Requirements 6.1**

### Property 17: Deleting Link Removes From List

*For any* link in the link list, deleting that link should result in the link no longer being present in the list (filtered by ID).

**Validates: Requirements 6.3**

### Property 18: Link Rendering Contains URL

*For any* link, the rendered DOM element should contain an anchor tag with the href attribute set to the link's URL and target="_blank" attribute for new tab opening.

**Validates: Requirements 6.4**

### Property 19: Link Storage Round-Trip

*For any* valid link object, serializing it to JSON, storing in Local Storage, then retrieving and deserializing should produce an equivalent link object with the same id, url, and createdAt timestamp.

**Validates: Requirements 6.5, 6.7**

### Property 20: Link Deletion Removes From Storage

*For any* link deletion, the link should no longer exist in Local Storage after the operation (querying by ID should return null/undefined).

**Validates: Requirements 6.6**

## Error Handling

### Input Validation

**Task Text Validation**:
- Empty or whitespace-only text: Reject with user-friendly message "Task cannot be empty"
- Text exceeding 500 characters: Truncate or reject with message "Task too long (max 500 characters)"
- Special characters: Allow all characters (no sanitization needed for Local Storage)

**URL Validation**:
- Missing protocol: Auto-prepend "https://" if not present
- Invalid URL format: Reject with message "Please enter a valid URL"
- Empty URL: Reject with message "URL cannot be empty"

**Timer Input Validation** (for optional configurable timer):
- Non-numeric input: Reject with message "Please enter a number"
- Value less than 1: Reject with message "Duration must be at least 1 minute"
- Value greater than 60: Reject with message "Duration cannot exceed 60 minutes"

### Storage Error Handling

**Local Storage Quota Exceeded**:
- Catch QuotaExceededError exception
- Display message: "Storage limit reached. Please delete some items."
- Prevent further additions until space is available

**Local Storage Unavailable**:
- Check for Local Storage support on initialization
- If unavailable (private browsing, disabled): Display warning message
- Gracefully degrade: Application functions but data doesn't persist

**Data Corruption**:
- Wrap JSON.parse in try-catch blocks
- If parsing fails: Log error, clear corrupted data, initialize with empty array
- Display message: "Data was corrupted and has been reset"

### Timer Edge Cases

**Timer at Zero**:
- Stop the interval to prevent negative values
- Display completion message
- Disable start button, enable reset button

**Multiple Start Clicks**:
- Check if timer is already running before starting
- Prevent multiple intervals from being created
- Provide visual feedback that timer is already running

**Page Visibility Changes**:
- Timer continues running when tab is inactive (no special handling needed)
- Alternative: Pause timer when page hidden, resume when visible (optional enhancement)

### UI Error States

**Network Errors** (for link opening):
- If link fails to open: No error handling needed (browser handles this)
- Invalid URLs are caught during validation before storage

**Rendering Errors**:
- Wrap rendering logic in try-catch
- If error occurs: Log to console, attempt to re-render
- Prevent entire application from crashing due to single component failure

## Testing Strategy

### Overview

The testing strategy employs a dual approach combining unit tests for specific examples and edge cases with property-based tests for comprehensive validation of universal properties. This ensures both concrete correctness and general robustness across all possible inputs.

### Property-Based Testing

**Framework**: fast-check (JavaScript property-based testing library)

**Configuration**:
- Minimum 100 iterations per property test
- Each test tagged with feature name and property reference
- Tag format: `Feature: productivity-dashboard, Property {number}: {property_text}`

**Property Test Coverage**:

1. **Time and Date Formatting** (Properties 1-2):
   - Generate random Date objects
   - Verify format patterns match specifications
   - Test edge cases: midnight, noon, month boundaries

2. **Greeting Logic** (Property 3):
   - Generate random hours (0-23)
   - Verify greeting matches expected time period
   - Test boundary hours: 4, 5, 11, 12, 17, 18

3. **Timer Operations** (Properties 4-7):
   - Generate random timer states
   - Verify start, stop, reset behaviors
   - Test format function with random millisecond values
   - Test edge case: timer at zero

4. **Task Management** (Properties 8-15):
   - Generate random task lists and task data
   - Verify CRUD operations maintain invariants
   - Test round-trip serialization with various task objects
   - Test toggle completion idempotence
   - Test storage synchronization

5. **Link Management** (Properties 16-20):
   - Generate random link lists and URLs
   - Verify CRUD operations maintain invariants
   - Test round-trip serialization with various link objects
   - Test storage synchronization

**Example Property Test Structure**:
```javascript
// Feature: productivity-dashboard, Property 3: Greeting Matches Time Period
fc.assert(
  fc.property(
    fc.integer({ min: 0, max: 23 }), // Generate random hour
    (hour) => {
      const greeting = getGreeting(hour);
      if (hour >= 5 && hour <= 11) {
        return greeting === "Good Morning";
      } else if (hour >= 12 && hour <= 17) {
        return greeting === "Good Afternoon";
      } else {
        return greeting === "Good Evening";
      }
    }
  ),
  { numRuns: 100 }
);
```

### Unit Testing

**Framework**: Jest or Vitest (modern JavaScript testing frameworks)

**Unit Test Focus Areas**:

1. **Specific Examples**:
   - Timer initializes to exactly 25 minutes (1500000 ms)
   - Greeting at 8 AM returns "Good Morning"
   - Greeting at 2 PM returns "Good Afternoon"
   - Greeting at 10 PM returns "Good Evening"
   - Link opening calls window.open with correct parameters

2. **Edge Cases**:
   - Timer reaches zero and displays completion message
   - Empty task text is rejected
   - Whitespace-only task text is rejected
   - URL without protocol gets https:// prepended
   - Invalid URL format is rejected

3. **Integration Points**:
   - Component initialization loads data from Local Storage
   - Multiple components can coexist without conflicts
   - Event delegation works correctly for dynamically added elements

4. **Error Conditions**:
   - Local Storage quota exceeded is handled gracefully
   - JSON parse errors don't crash the application
   - Missing data in storage initializes with empty arrays

**Example Unit Test Structure**:
```javascript
describe('PomodoroTimer', () => {
  test('initializes with 25 minutes', () => {
    const timer = new PomodoroTimer();
    timer.init();
    expect(timer.state.duration).toBe(25 * 60 * 1000);
    expect(timer.state.remaining).toBe(25 * 60 * 1000);
  });

  test('displays completion message when reaching zero', () => {
    const timer = new PomodoroTimer();
    timer.state.remaining = 0;
    timer.onComplete();
    const completeElement = document.querySelector('.timer-complete');
    expect(completeElement.hidden).toBe(false);
  });
});
```

### Testing Balance

- **Property tests**: Handle comprehensive input coverage through randomization
- **Unit tests**: Focus on specific examples, edge cases, and integration points
- Avoid writing too many unit tests for scenarios already covered by property tests
- Property tests verify universal correctness; unit tests verify specific behaviors

### Manual Testing Checklist

The following aspects require manual verification:

1. **Visual Design**:
   - Color scheme consistency across components
   - Font sizes meet 14px minimum requirement
   - Sufficient contrast for readability
   - Clear visual separation between components
   - Consistent spacing between elements

2. **Browser Compatibility**:
   - Test in Chrome 90+, Firefox 88+, Edge 90+, Safari 14+
   - Verify all features work across browsers
   - Check for console errors or warnings

3. **Performance**:
   - Page loads within 2 seconds
   - Interactions respond within 100-200ms
   - Smooth performance with 100 tasks and 20 links

4. **User Experience**:
   - Time updates appear smooth (no visible lag)
   - Timer countdown is accurate
   - Visual feedback is immediate and clear
   - Application works without web server (file:// protocol)

### Test Data Management

**Mock Local Storage**:
```javascript
class MockLocalStorage {
  constructor() {
    this.store = {};
  }
  
  getItem(key) {
    return this.store[key] || null;
  }
  
  setItem(key, value) {
    this.store[key] = value;
  }
  
  removeItem(key) {
    delete this.store[key];
  }
  
  clear() {
    this.store = {};
  }
}

// Use in tests
global.localStorage = new MockLocalStorage();
```

**Test Fixtures**:
- Sample tasks with various states (completed, incomplete, long text, short text)
- Sample links with different URL formats
- Edge case data (empty arrays, maximum size arrays, corrupted JSON)

### Continuous Testing

- Run unit tests on every code change
- Run property tests before commits
- Maintain test coverage above 80% for core logic
- Monitor test execution time (keep under 10 seconds total)

