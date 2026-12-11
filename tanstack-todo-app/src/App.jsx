import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createTodo, deleteTodo, getTodos, updateTodo } from './api.js'

const filters = ['all', 'active', 'completed']

function App() {
  const queryClient = useQueryClient()
  const [newTitle, setNewTitle] = useState('')
  const [filter, setFilter] = useState('all')

  const todosQuery = useQuery({
    queryKey: ['todos'],
    queryFn: getTodos,
  })

  const refreshTodos = () => queryClient.invalidateQueries({ queryKey: ['todos'] })

  const createMutation = useMutation({
    mutationFn: createTodo,
    onSuccess: refreshTodos,
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }) => updateTodo(id, updates),
    onSuccess: refreshTodos,
  })

  const deleteMutation = useMutation({
    mutationFn: deleteTodo,
    onSuccess: refreshTodos,
  })

  function handleAdd(event) {
    event.preventDefault()
    const title = newTitle.trim()
    if (!title) return

    createMutation.mutate(title, {
      onSuccess: () => setNewTitle(''),
    })
  }

  const todos = todosQuery.data ?? []
  const activeCount = todos.filter((todo) => !todo.completed).length
  const completedCount = todos.length - activeCount
  const visibleTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed
    if (filter === 'completed') return todo.completed
    return true
  })
  const actionError =
    createMutation.error || updateMutation.error || deleteMutation.error

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Daylight home">
          <span className="brand-mark" aria-hidden="true">d</span>
          <span>daylight</span>
        </a>
        <span className="topbar-note">A little more focus, every day</span>
      </header>

      <section className="todo-panel" aria-labelledby="page-title">
        <div className="intro">
          <div className="eyebrow"><span /> YOUR PERSONAL SPACE</div>
          <h1 id="page-title">Make room for <em>today.</em></h1>
          <p>Small steps add up. What would you like to get done?</p>
        </div>

        <div className="summary" aria-label="Task summary">
          <div className="summary-item">
            <span className="summary-number">{activeCount}</span>
            <span className="summary-label">to do</span>
          </div>
          <span className="summary-divider" />
          <div className="summary-item">
            <span className="summary-number">{completedCount}</span>
            <span className="summary-label">done</span>
          </div>
        </div>

        <form className="add-form" onSubmit={handleAdd}>
          <label className="visually-hidden" htmlFor="new-todo">
            Add a to-do
          </label>
          <input
            id="new-todo"
            type="text"
            placeholder="e.g. Take a short walk"
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            maxLength={120}
          />
          <button
            className="add-button"
            type="submit"
            disabled={!newTitle.trim() || createMutation.isPending}
          >
            {createMutation.isPending ? 'Adding…' : <><span aria-hidden="true">+</span> Add task</>}
          </button>
        </form>

        {(todosQuery.isError || actionError) && (
          <div className="error-message" role="alert">
            <span>{todosQuery.error?.message || actionError?.message}</span>
            {todosQuery.isError && (
              <button type="button" onClick={() => todosQuery.refetch()}>
                Try again
              </button>
            )}
          </div>
        )}

        <div className="list-heading">
          <h2>Your tasks</h2>
          <div className="filters" aria-label="Filter tasks">
            {filters.map((option) => (
              <button
                className={filter === option ? 'filter-button is-selected' : 'filter-button'}
                key={option}
                type="button"
                aria-pressed={filter === option}
                onClick={() => setFilter(option)}
              >
                {option[0].toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {todosQuery.isLoading ? (
          <div className="loading-state" role="status">
            <span className="spinner" />
            Loading your tasks…
          </div>
        ) : !todosQuery.isError && visibleTodos.length === 0 ? (
          <div className="empty-state">
            <span className="empty-sun" aria-hidden="true">☼</span>
            <p>{todos.length === 0 ? 'A fresh start.' : `No ${filter} tasks right now.`}</p>
            <span>
              {todos.length === 0
                ? 'Add your first task above and take it one step at a time.'
                : 'Try another filter or add a new task.'}
            </span>
          </div>
        ) : (
          <ul className="todo-list">
            {visibleTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onUpdate={(id, updates, onSuccess) =>
                  updateMutation.mutate({ id, updates }, { onSuccess })
                }
                onDelete={(id) => deleteMutation.mutate(id)}
                isUpdating={updateMutation.isPending}
                isDeleting={
                  deleteMutation.isPending && deleteMutation.variables === todo.id
                }
              />
            ))}
          </ul>
        )}

        <footer className="panel-footer">
          <span><span className="footer-spark" aria-hidden="true">✳</span> One thing at a time.</span>
          <span>Your tasks are saved automatically</span>
        </footer>
      </section>

      <p className="page-caption">A calmer way to get things done.</p>
    </main>
  )
}

function TodoItem({ todo, onUpdate, onDelete, isUpdating, isDeleting }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(todo.title)

  function handleSave(event) {
    event.preventDefault()
    const title = editTitle.trim()
    if (!title) return

    onUpdate(todo.id, { title }, () => setIsEditing(false))
  }

  return (
    <li className={todo.completed ? 'todo-item is-completed' : 'todo-item'}>
      <input
        className="complete-checkbox"
        type="checkbox"
        checked={todo.completed}
        onChange={(event) =>
          onUpdate(todo.id, { completed: event.target.checked })
        }
        aria-label={`Mark "${todo.title}" as ${todo.completed ? 'pending' : 'completed'}`}
        disabled={isUpdating || isDeleting}
      />
      {isEditing ? (
        <form className="edit-form" onSubmit={handleSave}>
          <label className="visually-hidden" htmlFor={`edit-${todo.id}`}>
            Edit task
          </label>
          <input
            id={`edit-${todo.id}`}
            value={editTitle}
            onChange={(event) => setEditTitle(event.target.value)}
            maxLength={120}
            autoFocus
          />
          <button className="text-button save-button" type="submit" disabled={!editTitle.trim() || isUpdating}>
            Save
          </button>
          <button className="text-button" type="button" onClick={() => setIsEditing(false)}>
            Cancel
          </button>
        </form>
      ) : (
        <>
          <span className="todo-title">{todo.title}</span>
          <div className="todo-actions">
            <button
              className="icon-button"
              type="button"
              aria-label={`Edit "${todo.title}"`}
              onClick={() => {
                setEditTitle(todo.title)
                setIsEditing(true)
              }}
              disabled={isUpdating || isDeleting}
            >
              Edit
            </button>
            <button
              className="icon-button delete-button"
              type="button"
              aria-label={`Delete "${todo.title}"`}
              onClick={() => onDelete(todo.id)}
              disabled={isDeleting || isUpdating}
            >
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </>
      )}
    </li>
  )
}

export default App
