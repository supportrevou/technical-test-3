import { useState, useEffect, useMemo, useCallback } from 'react'

const STORAGE_KEY = 'todos'

function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function createTodoId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function App() {
  const [todos, setTodos] = useState(loadTodos)
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch {
    }
  }, [todos])

  const addTodo = useCallback(() => {
    const text = input.trim()
    if (!text) {
      alert('Please enter a todo')
      return
    }

    const newTodo = {
      id: createTodoId(),
      text,
      completed: false,
      createdAt: new Date().toISOString()
    }

    setTodos((currentTodos) => [...currentTodos, newTodo])
    setInput('')
  }, [input])

  const deleteTodo = useCallback((id) => {
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id))
  }, [])

  const toggleTodo = useCallback((id) => {
    setTodos((currentTodos) => currentTodos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }, [])

  const filteredTodos = useMemo(() => {
    if (filter === 'active') return todos.filter((todo) => !todo.completed)
    if (filter === 'completed') return todos.filter((todo) => todo.completed)
    return todos
  }, [filter, todos])

  const stats = useMemo(() => ({
    total: todos.length,
    completed: todos.filter((todo) => todo.completed).length,
    active: todos.filter((todo) => !todo.completed).length
  }), [todos])

  const handleInputKeyDown = (event) => {
    if (event.key === 'Enter') addTodo()
  }

  return (
    <div className="app">
      <h1>My Todo List</h1>

      <div className="input-section">
        <label htmlFor="todo-input" className="visually-hidden">New todo</label>
        <input 
          id="todo-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleInputKeyDown}
          placeholder="What needs to be done?"
        />
        <button onClick={addTodo}>Add</button>
      </div>

      <div className="filter-controls" role="group" aria-label="Filter todos">
        <button 
          onClick={() => setFilter('all')}
          className={filter === 'all' ? 'filter-button selected' : 'filter-button'}
        >
          All
        </button>
        <button 
          onClick={() => setFilter('active')}
          className={filter === 'active' ? 'filter-button selected' : 'filter-button'}
        >
          Active
        </button>
        <button 
          onClick={() => setFilter('completed')}
          className={filter === 'completed' ? 'filter-button selected' : 'filter-button'}
        >
          Completed
        </button>
      </div>

      <div className="todo-list">
        {filteredTodos.length === 0 ? <p className="empty-state">No todos found.</p> : filteredTodos.map((todo) => (
          <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <input 
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
              aria-label={`Mark ${todo.text} as ${todo.completed ? 'active' : 'completed'}`}
            />
            <span>{todo.text}</span>
            <button 
              className="delete-btn"
              onClick={() => deleteTodo(todo.id)}
              aria-label={`Delete ${todo.text}`}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
      
      <div className="stats">
        <p>Total: {stats.total} | Active: {stats.active} | Completed: {stats.completed}</p>
      </div>
    </div>
  )
}

export default App
