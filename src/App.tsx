import { useState } from 'react';
import { useUserId } from './hooks/useUserId';
import { RatingForm } from './components/RatingForm';
import { Results } from './components/Results';
import { AdminControls } from './components/AdminControls';
import { Wine, ArrowLeft } from 'lucide-react';

function App() {
  const userId = useUserId();
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [currentPage, setCurrentPage] = useState<'form' | 'results'>('form');
  const sessionId = 'default';

  const handleSubmit = () => {
    setHasSubmitted(true);
    setCurrentPage('results');
  };

  const handleRateAgain = () => {
    setHasSubmitted(false);
    setCurrentPage('form');
  };

  const handleViewResults = () => {
    setCurrentPage('results');
  };

  const handleBackToForm = () => {
    setCurrentPage('form');
    setHasSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Wine className="text-rose-700" size={40} />
            <h1 className="text-4xl font-bold text-gray-800">Risborough wine club</h1>
          </div>
        </div>

        <div className="flex flex-col items-center gap-6">
          {currentPage === 'form' && !hasSubmitted && userId && (
            <RatingForm userId={userId} sessionId={sessionId} onSubmit={handleSubmit} onViewResults={handleViewResults} />
          )}

          {currentPage === 'form' && hasSubmitted && (
            <div className="w-full max-w-md space-y-4">
              <div className="text-center">
                <div className="inline-block bg-green-100 text-green-800 px-6 py-3 rounded-lg font-semibold">
                  Thank you! Your ratings have been submitted.
                </div>
              </div>

              <button
                onClick={handleRateAgain}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
              >
                <ArrowLeft size={20} />
                Submit More Ratings
              </button>
            </div>
          )}

          {currentPage === 'results' && (
            <div className="w-full max-w-md space-y-4">
              <Results sessionId={sessionId} />
              <button
                onClick={handleBackToForm}
                className="w-full flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
              >
                <ArrowLeft size={20} />
                Back to Form
              </button>
            </div>
          )}

          <AdminControls sessionId={sessionId} />
        </div>
      </div>
    </div>
  );
}

export default App;
