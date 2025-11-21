import { useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../config';

export default function TodoForm({ onTodoAdded }) {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent event bubbling
    
    if (!title.trim()) {
      alert('Please enter a todo title');
      return;
    }

    setLoading(true);
    try {
      console.log('🔄 Sending POST request to:', `${API_BASE}/new`);
      console.log('📦 Request data:', { title: title.trim(), completed: false });

      const response = await axios.post(`${API_BASE}/new`, { 
        title: title.trim(),
        completed: false 
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000 // 10 second timeout
      });

      console.log('✅ Todo created successfully:', response.data);
      
      setTitle('');
      // Dispatch custom event to refresh the todo list
      window.dispatchEvent(new CustomEvent('todo-updated', { 
        detail: { action: 'created', todo: response.data }
      }));
      
      if (onTodoAdded) onTodoAdded();
      
    } catch (error) {
      console.error('❌ Error adding todo:', error);
      
      if (error.response) {
        // Server responded with error status
        console.error('📡 Server response:', error.response.data);
        console.error('📡 Status code:', error.response.status);
        alert(`Failed to add todo: ${error.response.data.message || 'Server error'}`);
      } else if (error.request) {
        // Request was made but no response received
        console.error('📡 No response received:', error.request);
        alert('Failed to add todo: No response from server. Please check your connection.');
      } else {
        // Something else happened
        console.error('📡 Error message:', error.message);
        alert(`Failed to add todo: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Enter key press in input field
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading) {
      handleSubmit(e);
    }
  };

  // SVG Icons
  const PlusIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  );

  const LoadingSpinner = () => (
    <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2v4m0 12v4m8-10h-4M6 12H2" />
    </svg>
  );

  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <form 
        onSubmit={handleSubmit} 
        className="relative group"
        noValidate // Prevent browser validation
      >
        <div className="relative">
          <input
            className="w-full bg-white/90 backdrop-blur-sm border-2 border-gray-200 rounded-2xl p-4 pl-6 pr-12 text-lg font-medium shadow-lg transition-all duration-300 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 focus:shadow-2xl focus:scale-[1.02] hover:shadow-xl hover:border-gray-300 disabled:opacity-60 disabled:cursor-not-allowed"
            placeholder="What needs to be done?... ✨"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            maxLength={100}
            minLength={1}
            aria-label="Add a new todo"
            aria-describedby="todo-help"
            name="todoTitle"  
            id="todoTitle" 
            required
          />
          <button 
            type="submit"
            disabled={loading || !title.trim()}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-blue-500 to-purple-600 text-white p-2 rounded-xl shadow-lg transition-all duration-300 hover:shadow-2xl hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 group-hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label={loading ? "Adding todo..." : "Add todo"}
          >
            {loading ? <LoadingSpinner /> : <PlusIcon />}
          </button>
        </div>
        
        {/* Animated background effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl blur-xl -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" aria-hidden="true"></div>
      </form>
      
      {/* Help text and character counter */}
      <div className="flex justify-between items-center mt-2">
        <span id="todo-help" className="text-sm text-gray-500">
          {loading ? 'Adding todo...' : 'Press Enter to add quickly'}
        </span>
        <div className={`text-sm ${title.length > 80 ? 'text-orange-500' : 'text-gray-500'}`}>
          {title.length}/100
        </div>
      </div>

      {/* Quick tips */}
      <div className="mt-4 text-center">
        <div className="inline-flex gap-4 text-xs text-gray-400">
          <span>✨ Be specific</span>
          <span>•</span>
          <span>⏰ Set priorities</span>
          <span>•</span>
          <span>🎯 Stay focused</span>
        </div>
      </div>
    </div>
  );
}