'use client';
import { useState } from 'react';
import { Search, Activity, CheckCircle, AlertTriangle } from 'lucide-react';

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [plan, setPlan] = useState('free'); // 'free' or 'growth'

  const runAudit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResults(null);

    // Add https:// if user forgets
    let targetUrl = url;
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = 'https://' + targetUrl;
    }

    const res = await fetch('/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: targetUrl, plan }),
    });

    const data = await res.json();
    if (data.success) {
      setResults(data.data);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-gray-800">
      {/* Minimal Input Area */}
      <div
        className={`transition-all duration-500 w-full max-w-2xl ${
          results ? 'mb-12 mt-10' : 'mt-32'
        }`}
      >
        <h1 className="text-4xl font-bold text-center mb-2">
          Instant SEO Audit
        </h1>
        <p className="text-center text-gray-500 mb-8">
          Enter your URL to get an actionable optimization checklist.
        </p>

        <form
          onSubmit={runAudit}
          className="relative shadow-sm rounded-full bg-white border border-gray-200 flex items-center p-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent"
        >
          <Search className="text-gray-400 ml-4" size={20} />
          <input
            type="text"
            placeholder="example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            className="flex-1 px-4 py-3 outline-none text-lg rounded-full"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition disabled:opacity-70"
          >
            {loading ? 'Scanning...' : 'Audit Now'}
          </button>
        </form>

        {/* Plan Toggles for Testing purposes */}
        <div className="flex justify-center gap-4 mt-6 text-sm">
          <button
            onClick={() => setPlan('free')}
            className={`px-4 py-1 rounded-full ${
              plan === 'free' ? 'bg-gray-200 font-bold' : ''
            }`}
          >
            Free Plan
          </button>
          <button
            onClick={() => setPlan('growth')}
            className={`px-4 py-1 rounded-full ${
              plan === 'growth' ? 'bg-blue-100 text-blue-700 font-bold' : ''
            }`}
          >
            Growth Plan
          </button>
        </div>
      </div>

      {/* Actionable Output Area */}
      {results && (
        <div className="w-full max-w-3xl bg-white p-8 rounded-2xl border border-gray-100 shadow-xl">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Activity className="text-blue-500" /> Actionable Checklist
          </h2>

          <div className="space-y-4">
            {Object.keys(results).map((key) => {
              const item = results[key];
              const isGood = item.status === 'Good';
              return (
                <div
                  key={key}
                  className={`p-4 rounded-xl border ${
                    isGood
                      ? 'border-green-100 bg-green-50'
                      : 'border-red-100 bg-red-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isGood ? (
                      <CheckCircle className="text-green-500" size={24} />
                    ) : (
                      <AlertTriangle className="text-red-500" size={24} />
                    )}
                    <div>
                      <p className="font-semibold capitalize text-lg">{key}</p>
                      <p className="text-gray-600">{item.value}</p>
                    </div>
                  </div>
                  {/* Actionable tip for bad results */}
                  {!isGood && (
                    <div className="mt-3 ml-9 p-3 bg-white rounded-lg border border-red-100 text-sm text-red-800">
                      <strong>Action Required:</strong>{' '}
                      {item.action ||
                        `Ensure your ${key} follows best SEO practices to improve search visibility.`}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {plan === 'free' && (
            <div className="mt-8 p-6 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl text-center text-white">
              <h3 className="text-xl font-bold mb-2">Unlock the Growth Plan</h3>
              <p className="mb-4 opacity-90">
                Get advanced performance metrics, broken link checking, and
                image ALT tag analysis.
              </p>
              <button className="bg-white text-blue-700 px-6 py-2 rounded-full font-bold shadow hover:bg-gray-50">
                Upgrade Now
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
