import React, { useEffect, useState } from 'react';
import { BookOpen, Users, TrendingUp, Clock, SendToBack } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalStudents: 0,
    borrowedBooks: 0
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [dashRes, activitiesRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/activities')
      ]);
      setStats({
        totalBooks: dashRes.data.totalBooks,
        totalStudents: dashRes.data.totalStudents,
        borrowedBooks: dashRes.data.borrowedBooks
      });
      setActivities(activitiesRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Books',
      value: stats.totalBooks,
      icon: <BookOpen className="w-8 h-8 text-blue-600" />,
      bg: 'bg-blue-50',
      border: 'border-blue-100'
    },
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: <Users className="w-8 h-8 text-emerald-600" />,
      bg: 'bg-emerald-50',
      border: 'border-emerald-100'
    },
    {
      title: 'Borrowed Books',
      value: stats.borrowedBooks,
      icon: <SendToBack className="w-8 h-8 text-amber-600" />,
      bg: 'bg-amber-50',
      border: 'border-amber-100'
    }
  ];

  if (loading) {
    return <div className="animate-pulse space-y-6">
      <div className="h-8 bg-slate-200 w-1/4 rounded"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>)}
      </div>
    </div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 text-sm mt-1">Here's what's happening in your library today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((card, idx) => (
          <div key={idx} className={`${card.bg} ${card.border} border rounded-2xl p-6 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow`}>
            <div>
              <p className="text-sm font-medium text-slate-600 mb-1">{card.title}</p>
              <h3 className="text-3xl font-bold text-slate-900">{card.value}</h3>
            </div>
            <div className="p-3 bg-white rounded-xl shadow-sm">
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Activity Overview */}
      <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-2 mb-6">
          <TrendingUp className="text-brand-600" size={20} />
          <h2 className="text-lg font-bold text-slate-800">Activity Overview</h2>
        </div>
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {activities.length === 0 ? (
            <div className="h-48 flex items-center justify-center bg-slate-50 border border-dashed border-slate-300 rounded-xl">
              <p className="text-slate-400">Library activity will appear here.</p>
            </div>
          ) : (
            activities.map((act) => (
              <div key={act.activity_id} className="flex items-start space-x-3 p-3 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                <div className="w-8 h-8 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 mt-0.5 shrink-0">
                  <Clock size={16} />
                </div>
                <div>
                  <p className="text-slate-800 font-medium text-sm">{act.action}</p>
                  <p className="text-slate-400 text-xs mt-0.5">
                    {new Date(act.timestamp).toLocaleString(undefined, {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
