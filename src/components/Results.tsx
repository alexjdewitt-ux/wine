import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { WineStats } from '../types';
import { TrendingUp, RotateCcw } from 'lucide-react';

interface ResultsProps {
  sessionId: string;
}

export function Results({ sessionId }: ResultsProps) {
  const [stats, setStats] = useState<WineStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const { data, error } = await supabase
        .from('wine_ratings')
        .select('wine_number, rating')
        .eq('session_id', sessionId);

      if (error) throw error;

      const statsMap = new Map<number, { total: number; count: number }>();

      data?.forEach((rating) => {
        const current = statsMap.get(rating.wine_number) || { total: 0, count: 0 };
        statsMap.set(rating.wine_number, {
          total: current.total + rating.rating,
          count: current.count + 1,
        });
      });

      const computedStats: WineStats[] = [];
      for (let i = 1; i <= 6; i++) {
        const stat = statsMap.get(i);
        if (stat && stat.count > 0) {
          computedStats.push({
            wine_number: i,
            mean_score: stat.total / stat.count,
            count: stat.count,
          });
        }
      }

      computedStats.sort((a, b) => a.wine_number - b.wine_number);
      setStats(computedStats);
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    const channelName = `wine_ratings_${sessionId}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'wine_ratings',
          filter: `session_id=eq.${sessionId}`,
        },
        () => {
          fetchStats();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'wine_ratings',
          filter: `session_id=eq.${sessionId}`,
        },
        () => {
          fetchStats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full">
        <div className="text-center text-gray-600">Loading results...</div>
      </div>
    );
  }

  if (stats.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full">
        <div className="text-center text-gray-600">
          No ratings yet. Be the first to submit!
        </div>
      </div>
    );
  }

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchStats();
    setIsRefreshing(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="text-green-600" size={28} />
          <h2 className="text-2xl font-bold text-gray-800">Current Results</h2>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="p-2 text-gray-500 hover:text-gray-700 transition-colors duration-200 disabled:opacity-50"
          title="Refresh results"
        >
          <RotateCcw size={20} className={isRefreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="space-y-4">
        {stats.map((stat) => (
          <div
            key={stat.wine_number}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
          >
            <div className="flex items-center gap-4">
              <span className="text-lg font-semibold text-gray-700 w-20">
                Wine {stat.wine_number}
              </span>
              <div className="text-sm text-gray-500">({stat.count} ratings)</div>
            </div>
            <div className="text-2xl font-bold text-blue-600">
              {stat.mean_score.toFixed(1)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
