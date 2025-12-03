import { useState } from 'react';
import { supabase } from '../lib/supabase';

interface RatingFormProps {
  userId: string;
  sessionId: string;
  onSubmit: () => void;
  onViewResults: () => void;
}

export function RatingForm({ userId, sessionId, onSubmit, onViewResults }: RatingFormProps) {
  const [ratings, setRatings] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>('');

  const handleRatingChange = (wineNumber: number, value: string) => {
    setRatings((prev) => ({ ...prev, [wineNumber]: value }));
    setError('');
  };

  const validateRating = (value: string): boolean => {
    if (value === '') return false;
    const num = parseFloat(value);
    if (isNaN(num)) return false;
    if (num < 0 || num > 10) return false;
    const decimalPlaces = (value.split('.')[1] || '').length;
    if (decimalPlaces > 1) return false;
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    for (let i = 1; i <= 6; i++) {
      if (!ratings[i] || !validateRating(ratings[i])) {
        setError(`Please enter a valid rating (0-10 in 0.1 increments) for Wine ${i}`);
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const ratingsData = Object.entries(ratings).map(([wineNumber, rating]) => ({
        user_id: userId,
        wine_number: parseInt(wineNumber),
        rating: parseFloat(rating),
        session_id: sessionId,
      }));

      const { error: insertError } = await supabase
        .from('wine_ratings')
        .insert(ratingsData);

      if (insertError) throw insertError;

      setRatings({});
      onSubmit();
    } catch (err) {
      setError('Failed to submit ratings. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-8 max-w-md w-full">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Rate the Wines</h2>

      <div className="space-y-5">
        {[1, 2, 3, 4, 5, 6].map((wineNumber) => (
          <div key={wineNumber} className="flex items-center justify-between">
            <label htmlFor={`wine-${wineNumber}`} className="text-lg font-medium text-gray-700 w-24">
              Wine {wineNumber}
            </label>
            <input
              id={`wine-${wineNumber}`}
              type="text"
              inputMode="decimal"
              value={ratings[wineNumber] || ''}
              onChange={(e) => handleRatingChange(wineNumber, e.target.value)}
              className="w-32 px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-lg text-center"
              disabled={isSubmitting}
            />
          </div>
        ))}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Ratings'}
      </button>

      <div className="text-sm text-gray-500 mt-4 text-center space-y-2">
        <p>Rate wines from 0 - 10 (1 decimal place)</p>
        <button
          type="button"
          onClick={onViewResults}
          className="text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
        >
          View results
        </button>
      </div>
    </form>
  );
}
