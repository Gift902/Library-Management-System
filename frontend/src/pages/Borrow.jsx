import React, { useState, useEffect } from 'react';
import { SendToBack, BookmarkCheck, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../api';

const Borrow = () => {
  const [students, setStudents] = useState([]);
  const [books, setBooks] = useState([]);
  const [activeBorrows, setActiveBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ student_id: '', book_id: '', return_date: '' });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, booksRes, borrowsRes] = await Promise.all([
        api.get('/students'), api.get('/books'), api.get('/borrow')
      ]);
      setStudents(studentsRes.data);
      setBooks(booksRes.data.filter(b => b.quantity > 0));
      setActiveBorrows(borrowsRes.data.filter(b => b.status === 'borrowed'));
    } catch (err) { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  const handleIssueBook = async (e) => {
    e.preventDefault();
    if (!formData.student_id || !formData.book_id) { toast.warning('Please select both a student and a book'); return; }
    setSubmitting(true);
    try {
      await api.post('/borrow', formData);
      toast.success('Book issued successfully');
      setFormData({ student_id: '', book_id: '', return_date: '' });
      fetchData();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to issue book'); }
    finally { setSubmitting(false); }
  };

  const handleReturnBook = async (borrow_id) => {
    if (window.confirm('Mark this book as returned?')) {
      try { await api.put(`/borrow/return/${borrow_id}`); toast.success('Book returned successfully'); fetchData(); }
      catch (err) { toast.error('Failed to return book'); }
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-brand-600" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Issue & Return Books</h1>
        <p className="text-slate-500 text-sm mt-1">Manage library circulation</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white border border-amber-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-amber-100 bg-amber-50">
              <h3 className="text-lg font-bold text-amber-900 flex items-center"><SendToBack className="mr-2" size={20} />Issue a Book</h3>
            </div>
            <form onSubmit={handleIssueBook} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Student</label>
                <select value={formData.student_id} onChange={(e) => setFormData({...formData, student_id: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all bg-white">
                  <option value="">-- Choose a student --</option>
                  {students.map(s => <option key={s.student_id} value={s.student_id}>{s.name} ({s.stud_class || 'No class'})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Book</label>
                <select value={formData.book_id} onChange={(e) => setFormData({...formData, book_id: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all bg-white">
                  <option value="">-- Choose a book --</option>
                  {books.map(b => <option key={b.book_id} value={b.book_id}>{b.title} - Qty: {b.quantity}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Expected Return Date</label>
                <input type="date" required value={formData.return_date} onChange={(e) => setFormData({...formData, return_date: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all" />
              </div>
              <button type="submit" disabled={submitting} className="w-full py-2.5 bg-amber-500 text-white font-medium rounded-xl hover:bg-amber-600 transition-colors flex justify-center items-center mt-6">
                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Issue Book'}
              </button>
            </form>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden h-full flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">Unreturned Books</h3>
              <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{activeBorrows.length} active</span>
            </div>
            <div className="flex-1 overflow-auto p-0">
              {activeBorrows.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center h-full">
                  <BookmarkCheck className="w-16 h-16 text-slate-200 mb-4" />
                  <p className="text-slate-500 font-medium text-lg">All books are returned!</p>
                  <p className="text-slate-400 text-sm mt-1">No pending active borrowings found.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {activeBorrows.map((record) => (
                    <li key={record.borrow_id} className="p-4 sm:p-6 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center mb-1"><span className="font-bold text-slate-800 text-lg mr-2">{record.book_title}</span></div>
                        <div className="flex items-center text-sm text-slate-500 flex-wrap gap-y-1">
                          <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 mr-2 border border-slate-200">Borrowed by: <span className="font-semibold">{record.student_name}</span></span>
                          <span className="mr-3">Date: {new Date(record.borrow_date).toLocaleDateString()}</span>
                          <span className={`font-medium ${new Date(record.return_date) < new Date() ? 'text-red-600' : 'text-amber-600'}`}>Due: {new Date(record.return_date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <button onClick={() => handleReturnBook(record.borrow_id)} className="px-4 py-2 bg-emerald-50 text-emerald-700 font-medium rounded-xl border border-emerald-200 hover:bg-emerald-100 transition-colors whitespace-nowrap self-start sm:self-center">Mark Returned</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Borrow;
