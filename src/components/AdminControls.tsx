import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Trash2 } from 'lucide-react';

interface AdminControlsProps {
  sessionId: string;
}

export function AdminControls({ sessionId }: AdminControlsProps) {
  const [isResetting, setIsResetting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleReset = async () => {
    setIsResetting(true);
    try {
      const { error } = await supabase
        .from('wine_ratings')
        .delete()
        .eq('session_id', sessionId);

      if (error) throw error;

      setShowConfirm(false);
    } catch (err) {
      console.error('Error resetting data:', err);
      alert('Failed to reset data. Please try again.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="flex justify-center">
      {!showConfirm ? (
        <button
          onClick={() => setShowConfirm(true)}
          className="flex items-center justify-center gap-2 text-gray-500 hover:text-gray-700 text-sm transition-colors duration-200"
        >
          <Trash2 size={16} />
          Reset Data
        </button>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-6 max-w-md w-full">
          <p className="text-sm text-gray-700 text-center mb-4">
            Are you sure? This will delete all ratings for this session.
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleReset}
              disabled={isResetting}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
            >
              {isResetting ? 'Resetting...' : 'Yes, Reset'}
            </button>
            <button
              onClick={() => setShowConfirm(false)}
              disabled={isResetting}
              className="flex-1 bg-gray-300 hover:bg-gray-400 disabled:bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
