import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE } from "../config";

// SVG Icons
const CheckIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const CircleIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" strokeWidth={2} />
  </svg>
);

const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const EditIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

const CalendarIcon = () => (
  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const ClockIcon = () => (
  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const SearchIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const RefreshIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
);

export default function TodoList() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const loadTodos = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      setError('');
      console.log('🔄 Loading todos from:', API_BASE);
      
      const response = await axios.get(API_BASE, {
        timeout: 10000
      });
      
      console.log('✅ Todos loaded:', response.data.length, 'items');
      setTodos(response.data);
    } catch (error) {
      console.error('❌ Error loading todos:', error);
      setError('Failed to load todos. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTodos();
    
    const handleTodoUpdate = () => {
      console.log('📢 Todo update event received');
      loadTodos(false);
    };
    
    window.addEventListener("todo-updated", handleTodoUpdate);
    
    return () => {
      window.removeEventListener("todo-updated", handleTodoUpdate);
    };
  }, []);

  const toggleComplete = async (todo) => {
    try {
      console.log('🔄 Toggling todo completion:', todo._id);
      await axios.put(`${API_BASE}/${todo._id}`, {
        completed: !todo.completed,
        title: todo.title // Include title to prevent data loss
      }, {
        timeout: 10000
      });
      
      console.log('✅ Todo updated successfully');
      loadTodos(false);
    } catch (error) {
      console.error('❌ Error updating todo:', error);
      alert('Failed to update todo. Please try again.');
    }
  };

  const deleteTodo = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        console.log('🗑️ Deleting todo:', id);
        await axios.delete(`${API_BASE}/${id}`, {
          timeout: 10000
        });
        
        console.log('✅ Todo deleted successfully');
        loadTodos(false);
      } catch (error) {
        console.error('❌ Error deleting todo:', error);
        alert('Failed to delete todo. Please try again.');
      }
    }
  };

  const startEditing = (todo) => {
    setEditingId(todo._id);
    setEditTitle(todo.title);
  };

  const saveEdit = async (id) => {
    if (!editTitle.trim()) {
      alert('Todo title cannot be empty');
      return;
    }

    try {
      console.log('💾 Saving edit for todo:', id);
      await axios.put(`${API_BASE}/${id}`, {
        title: editTitle.trim()
      }, {
        timeout: 10000
      });
      
      console.log('✅ Todo edited successfully');
      setEditingId(null);
      setEditTitle('');
      loadTodos(false);
    } catch (error) {
      console.error('❌ Error updating todo:', error);
      alert('Failed to update todo. Please try again.');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadTodos(false);
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Invalid date';
    }
  };

  const isRecentlyUpdated = (todo) => {
    if (!todo.updatedAt || !todo.createdAt) return false;
    return new Date(todo.updatedAt).getTime() - new Date(todo.createdAt).getTime() > 1000;
  };

  // Filter and search todos
  const filteredTodos = todos.filter(todo => {
    const matchesFilter = 
      filter === 'all' || 
      (filter === 'active' && !todo.completed) ||
      (filter === 'completed' && todo.completed);
    
    const matchesSearch = todo.title?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: todos.length,
    active: todos.filter(todo => !todo.completed).length,
    completed: todos.filter(todo => todo.completed).length
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12" role="status" aria-label="Loading todos">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" aria-hidden="true"></div>
        <span className="sr-only">Loading todos...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Error Message */}
      {error && (
        <div 
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center justify-between"
          role="alert"
          aria-live="polite"
        >
          <span>{error}</span>
          <button 
            onClick={() => setError('')}
            className="text-red-500 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 rounded"
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6" aria-label="Todo statistics">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-4 rounded-2xl shadow-lg">
          <div className="text-2xl font-bold" aria-label={`Total tasks: ${stats.total}`}>
            {stats.total}
          </div>
          <div className="text-blue-100">Total Tasks</div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-4 rounded-2xl shadow-lg">
          <div className="text-2xl font-bold" aria-label={`Active tasks: ${stats.active}`}>
            {stats.active}
          </div>
          <div className="text-green-100">Active</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-4 rounded-2xl shadow-lg">
          <div className="text-2xl font-bold" aria-label={`Completed tasks: ${stats.completed}`}>
            {stats.completed}
          </div>
          <div className="text-purple-100">Completed</div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 relative">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none transition-all duration-200"
              aria-label="Search todos"
            />
          </div>
          <div className="flex gap-2" role="group" aria-label="Filter todos">
            {['all', 'active', 'completed'].map((filterType) => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType)}
                className={`px-4 py-2 rounded-xl font-medium capitalize transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  filter === filterType
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                aria-pressed={filter === filterType}
              >
                {filterType}
              </button>
            ))}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="px-4 py-2 rounded-xl font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
              aria-label="Refresh todos"
            >
              <RefreshIcon />
            </button>
          </div>
        </div>
      </div>

      {/* Todo List */}
      <div className="space-y-3" aria-label="Todo list">
        {filteredTodos.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4" aria-hidden="true">📝</div>
            <p className="text-gray-500 text-lg">
              {searchTerm ? 'No tasks found matching your search.' : 'No tasks yet. Add one above!'}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="mt-4 text-blue-500 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg px-3 py-1"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          filteredTodos.map((todo) => (
            <div
              key={todo._id}
              className={`group bg-white/90 backdrop-blur-sm border-2 rounded-2xl p-4 shadow-lg transition-all duration-300 hover:shadow-xl focus-within:ring-4 focus-within:ring-blue-500/20 ${
                todo.completed 
                  ? 'border-green-200 bg-green-50/50' 
                  : 'border-gray-200 hover:border-blue-200'
              }`}
              tabIndex={0}
              role="article"
              aria-label={`Todo: ${todo.title}, ${todo.completed ? 'completed' : 'active'}`}
            >
              <div className="flex items-center gap-4">
                {/* Checkbox */}
                <button
                  onClick={() => toggleComplete(todo)}
                  className={`flex-shrink-0 w-6 h-6 rounded-full transition-all duration-300 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
                    todo.completed
                      ? 'bg-green-500 text-white'
                      : 'border-2 border-gray-300 hover:border-green-500 text-transparent'
                  }`}
                  aria-label={todo.completed ? `Mark ${todo.title} as incomplete` : `Mark ${todo.title} as complete`}
                >
                  {todo.completed ? <CheckIcon /> : <CircleIcon />}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  {editingId === todo._id ? (
                    <div className="flex gap-2 items-center">
                      <input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(todo._id);
                          if (e.key === 'Escape') cancelEdit();
                        }}
                        className="flex-1 border-b-2 border-blue-500 bg-transparent focus:outline-none text-lg font-medium py-1"
                        autoFocus
                        aria-label="Edit todo title"
                        maxLength={100}
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => saveEdit(todo._id)}
                          className="text-green-600 hover:text-green-700 font-medium px-2 py-1 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                          aria-label="Save changes"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="text-gray-500 hover:text-gray-700 font-medium px-2 py-1 rounded focus:outline-none focus:ring-2 focus:ring-gray-500"
                          aria-label="Cancel editing"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="cursor-pointer" onClick={() => toggleComplete(todo)}>
                      <div 
                        className={`font-medium text-lg break-words transition-all duration-300 ${
                          todo.completed
                            ? 'text-gray-500 line-through'
                            : 'text-gray-800 hover:text-gray-900'
                        }`}
                      >
                        {todo.title}
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <CalendarIcon />
                          {formatDate(todo.createdAt)}
                        </div>
                        {isRecentlyUpdated(todo) && (
                          <div className="flex items-center gap-1">
                            <ClockIcon />
                            Updated {formatDate(todo.updatedAt)}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                {editingId !== todo._id && (
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={() => startEditing(todo)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      aria-label={`Edit ${todo.title}`}
                    >
                      <EditIcon />
                    </button>
                    <button
                      onClick={() => deleteTodo(todo._id, todo.title)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500"
                      aria-label={`Delete ${todo.title}`}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Stats */}
      {todos.length > 0 && (
        <div className="text-center text-gray-500 text-sm" aria-live="polite">
          {stats.completed === stats.total && stats.total > 0 ? (
            <div className="animate-bounce" role="alert">🎉 All tasks completed! Great job!</div>
          ) : (
            `Showing ${filteredTodos.length} of ${todos.length} tasks`
          )}
        </div>
      )}
    </div>
  );
}