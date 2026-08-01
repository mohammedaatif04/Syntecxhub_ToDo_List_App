// --- STATE & DOM ELEMENTS ---
let todos = JSON.parse(localStorage.getItem('syntecxhub_todos')) || [];
let currentFilter = 'all';

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const taskCounter = document.getElementById('task-counter');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const filterBtns = document.querySelectorAll('.filter-btn');
const progressFill = document.getElementById('progress-fill');
const progressPercent = document.getElementById('progress-percent');

// --- FUNCTIONS ---

// 1. Save to localStorage
function saveTodos() {
  localStorage.setItem('syntecxhub_todos', JSON.stringify(todos));
}

// 2. Render UI
function render() {
  // Clear container
  todoList.innerHTML = '';

  // Filter tasks
  const filteredTodos = todos.filter(todo => {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true; // 'all'
  });

  // Toggle Empty State
  if (filteredTodos.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
  }

  // Create Task Elements
  filteredTodos.forEach(todo => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.setAttribute('data-id', todo.id);

    li.innerHTML = `
      <div class="todo-content">
        <button class="checkbox-btn" aria-label="Toggle Complete">
          ${todo.completed ? '✓' : ''}
        </button>
        <span class="task-text">${escapeHTML(todo.text)}</span>
      </div>
      <button class="delete-btn" aria-label="Delete Task" title="Delete">🗑️</button>
    `;

    // Toggle Complete event
    li.querySelector('.checkbox-btn').addEventListener('click', () => toggleTodo(todo.id));
    li.querySelector('.task-text').addEventListener('click', () => toggleTodo(todo.id));

    // Delete event
    li.querySelector('.delete-btn').addEventListener('click', () => deleteTodo(todo.id));

    todoList.appendChild(li);
  });

  updateStats();
}

// 3. Update Progress Bar & Remaining Counter
function updateStats() {
  const total = todos.length;
  const completed = todos.filter(t => t.completed).length;
  const activeCount = total - completed;

  // Counter text
  taskCounter.textContent = `${activeCount} task${activeCount === 1 ? '' : 's'} remaining`;

  // Progress Bar
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  progressFill.style.width = `${percentage}%`;
  progressPercent.textContent = `${percentage}%`;

  // Show/Hide Clear Completed button
  if (completed > 0) {
    clearCompletedBtn.classList.remove('hidden');
  } else {
    clearCompletedBtn.classList.add('hidden');
  }
}

// 4. Add Task
function addTodo(text) {
  const newTodo = {
    id: Date.now(),
    text: text.trim(),
    completed: false
  };

  todos.unshift(newTodo); // Add to the top
  saveTodos();
  render();
}

// 5. Toggle Complete State
function toggleTodo(id) {
  todos = todos.map(todo => {
    if (todo.id === id) {
      return { ...todo, completed: !todo.completed };
    }
    return todo;
  });
  saveTodos();
  render();
}

// 6. Delete Task
function deleteTodo(id) {
  todos = todos.filter(todo => todo.id !== id);
  saveTodos();
  render();
}

// 7. Clear Completed Tasks
function clearCompleted() {
  todos = todos.filter(todo => !todo.completed);
  saveTodos();
  render();
}

// Helper: Prevent HTML Injection
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

// --- EVENT LISTENERS ---

// Form Submit
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const value = todoInput.value.trim();
  if (value) {
    addTodo(value);
    todoInput.value = '';
  }
});

// Clear Completed
clearCompletedBtn.addEventListener('click', clearCompleted);

// Filter Buttons
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

// Initial Render on Page Load
render();