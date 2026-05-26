import { useCallback, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'todos'
const FILTER_OPTIONS = ['all', 'active', 'completed']
const FILTER_LABELS = {
  all: 'All',
  active: 'Active',
  completed: 'Completed',
}

function createTodoId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function normalizeTodo(todo) {
  if (!todo || typeof todo !== 'object') {
    return null
  }

  if (typeof todo.text !== 'string' || typeof todo.completed !== 'boolean') {
    return null
  }

  return {
    id: String(todo.id ?? createTodoId()),
    text: todo.text,
    completed: todo.completed,
    createdAt:
      typeof todo.createdAt === 'string' ? todo.createdAt : new Date().toISOString(),
  }
}

function getStoredTodos() {
  try {
    const savedTodos = localStorage.getItem(STORAGE_KEY)
    if (!savedTodos) {
      return []
    }

    const parsedTodos = JSON.parse(savedTodos)
    if (!Array.isArray(parsedTodos)) {
      return []
    }

    return parsedTodos.map(normalizeTodo).filter(Boolean)
  } catch {
    return []
  }
}

function App() {
  const [todos, setTodos] = useState(() => getStoredTodos())
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch {
      // Ignore storage write failures so the UI remains usable.
    }
  }, [todos])

  const handleInputChange = useCallback((event) => {
    setInput(event.target.value)
  }, [])

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault()

      const trimmedInput = input.trim()
      if (!trimmedInput) {
        window.alert('Please enter a todo')
        return
      }

      const newTodo = {
        id: createTodoId(),
        text: trimmedInput,
        completed: false,
        createdAt: new Date().toISOString(),
      }

      setTodos((currentTodos) => [...currentTodos, newTodo])
      setInput('')
    },
    [input],
  )

  const handleDelete = useCallback((event) => {
    const todoId = event.currentTarget.dataset.id
    if (!todoId) {
      return
    }

    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== todoId))
  }, [])

  const handleToggle = useCallback((event) => {
    const todoId = event.currentTarget.dataset.id
    if (!todoId) {
      return
    }

    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === todoId ? { ...todo, completed: !todo.completed } : todo,
      ),
    )
  }, [])

  const handleFilterChange = useCallback((event) => {
    const nextFilter = event.currentTarget.dataset.filter
    if (FILTER_OPTIONS.includes(nextFilter)) {
      setFilter(nextFilter)
    }
  }, [])

  const filteredTodos = useMemo(() => {
    if (filter === 'active') {
      return todos.filter((todo) => !todo.completed)
    }

    if (filter === 'completed') {
      return todos.filter((todo) => todo.completed)
    }

    return todos
  }, [filter, todos])

  const stats = useMemo(() => {
    const completed = todos.filter((todo) => todo.completed).length

    return {
      total: todos.length,
      completed,
      active: todos.length - completed,
    }
  }, [todos])

  const emptyStateMessage = useMemo(() => {
    if (filter === 'active') {
      return 'No active todos.'
    }

    if (filter === 'completed') {
      return 'No completed todos.'
    }

    return 'No todos yet.'
  }, [filter])

  return (
    <div className="app">
      <h1>My Todo List</h1>

      <form className="input-section" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="todo-input">
          Todo input
        </label>
        <input
          id="todo-input"
          type="text"
          value={input}
          onChange={handleInputChange}
          placeholder="What needs to be done?"
        />
        <button type="submit">Add</button>
      </form>

      <div className="filters" role="group" aria-label="Filter todos">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            data-filter={option}
            onClick={handleFilterChange}
            className={`filter-btn ${filter === option ? 'active' : ''}`}
            aria-pressed={filter === option}
          >
            {FILTER_LABELS[option]}
          </button>
        ))}
      </div>

      <div className="todo-list" aria-live="polite">
        {filteredTodos.length === 0 ? (
          <p className="empty-state">{emptyStateMessage}</p>
        ) : (
          filteredTodos.map((todo) => (
            <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={handleToggle}
                data-id={todo.id}
                aria-label={`Mark "${todo.text}" as ${todo.completed ? 'active' : 'completed'}`}
              />
              <span>{todo.text}</span>
              <button
                type="button"
                className="delete-btn"
                data-id={todo.id}
                onClick={handleDelete}
                aria-label={`Delete "${todo.text}"`}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>

      <div className="stats" aria-live="polite">
        <p>Total: {stats.total} | Active: {stats.active} | Completed: {stats.completed}</p>
      </div>
    </div>
  )
}

export default App
