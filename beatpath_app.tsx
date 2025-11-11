import React, { useState, useEffect, useRef } from 'react';
import { 
  Fingerprint, Shield, Activity, TrendingUp, AlertTriangle,
  CheckCircle, XCircle, Clock, User, Key, BarChart3, Zap,
  Eye, Target, Brain, Lock, Unlock, Download, RefreshCw
} from 'lucide-react';

const BeatPath = () => {
  const [view, setView] = useState('enroll');
  const [typingData, setTypingData] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [keystrokeTimings, setKeystrokeTimings] = useState([]);
  const [testInput, setTestInput] = useState('');
  const [enrollInput, setEnrollInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [sessions, setSessions] = useState([]);
  const lastKeyTime = useRef(null);
  const keyDownTimes = useRef({});

  const samplePhrase = "The quick brown fox jumps over the lazy dog";

  useEffect(() => {
    loadUserProfile();
    loadSessions();
  }, []);

  const loadUserProfile = async () => {
    try {
      const result = await window.storage.get('profile');
      if (result) {
        setUserProfile(JSON.parse(result.value));
      }
    } catch (error) {
      setUserProfile(null);
    }
  };

  const loadSessions = async () => {
    try {
      const result = await window.storage.list('session:');
      if (result && result.keys) {
        const loaded = await Promise.all(
          result.keys.map(async (key) => {
            try {
              const data = await window.storage.get(key);
              return data ? JSON.parse(data.value) : null;
            } catch (err) {
              return null;
            }
          })
        );
        setSessions(loaded.filter(s => s).sort((a, b) => b.timestamp - a.timestamp));
      }
    } catch (error) {
      setSessions([]);
    }
  };

  const handleKeyDown = (e, isEnrollment = false) => {
    const key = e.key;
    if (key.length === 1) {
      keyDownTimes.current[key] = Date.now();
    }
  };

  const handleKeyUp = (e, isEnrollment = false) => {
    const key = e.key;
    const currentTime = Date.now();

    if (key.length === 1 && keyDownTimes.current[key]) {
      const dwellTime = currentTime - keyDownTimes.current[key];
      const flightTime = lastKeyTime.current ? currentTime - lastKeyTime.current : 0;

      const timing = {
        key: key,
        dwellTime: dwellTime,
        flightTime: flightTime,
        timestamp: currentTime
      };

      if (isEnrollment) {
        setTypingData(prev => [...prev, timing]);
      } else {
        setKeystrokeTimings(prev => [...prev, timing]);
      }

      lastKeyTime.current = currentTime;
      delete keyDownTimes.current[key];
    }
  };

  const analyzeTypingPattern = (timings) => {
    if (timings.length < 10) return null;

    const dwellTimes = timings.map(t => t.dwellTime).filter(t => t > 0);
    const flightTimes = timings.map(t => t.flightTime).filter(t => t > 0);

    const avgDwell = dwellTimes.reduce((a, b) => a + b, 0) / dwellTimes.length;
    const avgFlight = flightTimes.reduce((a, b) => a + b, 0) / flightTimes.length;

    const dwellVariance = dwellTimes.reduce((sum, time) => 
      sum + Math.pow(time - avgDwell, 2), 0) / dwellTimes.length;
    const flightVariance = flightTimes.reduce((sum, time) => 
      sum + Math.pow(time - avgFlight, 2), 0) / flightTimes.length;

    const dwellStdDev = Math.sqrt(dwellVariance);
    const flightStdDev = Math.sqrt(flightVariance);

    const typingSpeed = 60000 / avgFlight;
    const consistency = 1 / (1 + (dwellStdDev + flightStdDev) / 100);

    return {
      avgDwellTime: avgDwell,
      avgFlightTime: avgFlight,
      dwellStdDev: dwellStdDev,
      flightStdDev: flightStdDev,
      typingSpeed: typingSpeed,
      consistency: consistency,
      sampleSize: timings.length
    };
  };

  const enrollUser = async () => {
    if (typingData.length < 20) {
      alert('Please type more to establish your baseline pattern (minimum 20 keystrokes)');
      return;
    }

    setIsAnalyzing(true);
    setTimeout(async () => {
      const profile = analyzeTypingPattern(typingData);
      
      const userProfile = {
        ...profile,
        enrolledAt: Date.now(),
        username: 'User',
        rawData: typingData
      };

      try {
        await window.storage.set('profile', JSON.stringify(userProfile));
        setUserProfile(userProfile);
        setTypingData([]);
        setEnrollInput('');
        setView('verify');
        setIsAnalyzing(false);
      } catch (error) {
        console.error('Failed to save profile:', error);
        setIsAnalyzing(false);
      }
    }, 1500);
  };

  const verifyUser = async () => {
    if (keystrokeTimings.length < 15) {
      alert('Please type more to verify your identity (minimum 15 keystrokes)');
      return;
    }

    if (!userProfile) {
      alert('Please enroll first');
      return;
    }

    setIsAnalyzing(true);
    setTimeout(async () => {
      const testProfile = analyzeTypingPattern(keystrokeTimings);
      const score = compareProfiles(userProfile, testProfile);
      
      const result = {
        authenticated: score >= 70,
        confidence: score,
        testProfile: testProfile,
        baselineProfile: userProfile,
        timestamp: Date.now(),
        factors: calculateFactors(userProfile, testProfile)
      };

      setTestResult(result);
      setIsAnalyzing(false);

      const session = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        authenticated: result.authenticated,
        confidence: score,
        duration: keystrokeTimings.length * testProfile.avgFlightTime
      };

      try {
        await window.storage.set(`session:${session.id}`, JSON.stringify(session));
        setSessions([session, ...sessions]);
      } catch (error) {
        console.error('Failed to save session:', error);
      }

      setKeystrokeTimings([]);
      setTestInput('');
    }, 1500);
  };

  const compareProfiles = (baseline, test) => {
    const dwellDiff = Math.abs(baseline.avgDwellTime - test.avgDwellTime);
    const flightDiff = Math.abs(baseline.avgFlightTime - test.avgFlightTime);
    const speedDiff = Math.abs(baseline.typingSpeed - test.typingSpeed);
    const consistencyDiff = Math.abs(baseline.consistency - test.consistency);

    const dwellScore = Math.max(0, 100 - (dwellDiff / baseline.avgDwellTime) * 100);
    const flightScore = Math.max(0, 100 - (flightDiff / baseline.avgFlightTime) * 100);
    const speedScore = Math.max(0, 100 - (speedDiff / baseline.typingSpeed) * 50);
    const consistencyScore = Math.max(0, 100 - (consistencyDiff * 100));

    const totalScore = (dwellScore * 0.3 + flightScore * 0.3 + speedScore * 0.25 + consistencyScore * 0.15);
    return Math.round(totalScore);
  };

  const calculateFactors = (baseline, test) => {
    return {
      dwellTime: Math.round(Math.max(0, 100 - Math.abs(baseline.avgDwellTime - test.avgDwellTime) / baseline.avgDwellTime * 100)),
      flightTime: Math.round(Math.max(0, 100 - Math.abs(baseline.avgFlightTime - test.avgFlightTime) / baseline.avgFlightTime * 100)),
      speed: Math.round(Math.max(0, 100 - Math.abs(baseline.typingSpeed - test.typingSpeed) / baseline.typingSpeed * 50)),
      consistency: Math.round(Math.max(0, 100 - Math.abs(baseline.consistency - test.consistency) * 100))
    };
  };

  const resetProfile = async () => {
    if (!window.confirm('Delete your typing profile? You will need to enroll again.')) return;
    
    try {
      await window.storage.delete('profile');
      setUserProfile(null);
      setTypingData([]);
      setKeystrokeTimings([]);
      setTestResult(null);
      setView('enroll');
    } catch (error) {
      console.error('Failed to reset profile:', error);
    }
  };

  const exportData = () => {
    const data = {
      profile: userProfile,
      sessions: sessions,
      exportedAt: Date.now()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `beatpath-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getConfidenceColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getConfidenceBg = (score) => {
    if (score >= 80) return 'bg-green-500/20';
    if (score >= 60) return 'bg-yellow-500/20';
    return 'bg-red-500/20';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="max-w-7xl mx-auto p-4 sm:p-8">
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center">
                <Fingerprint className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl sm:text-5xl font-bold text-white">BeatPath</h1>
                <p className="text-cyan-200">Behavioral Authentication System</p>
              </div>
            </div>
            {userProfile && (
              <button
                onClick={resetProfile}
                className="bg-red-500/20 text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/30 transition-all font-medium flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Reset
              </button>
            )}
          </div>

          <nav className="flex gap-2 bg-slate-800/50 backdrop-blur rounded-xl p-2">
            <button
              onClick={() => setView('enroll')}
              disabled={userProfile !== null}
              className={`flex-1 py-3 px-4 rounded-lg transition-all font-medium ${
                view === 'enroll'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg'
                  : userProfile
                  ? 'text-gray-500 cursor-not-allowed'
                  : 'text-gray-300 hover:bg-slate-700'
              }`}
            >
              <User className="w-5 h-5 inline mr-2" />
              Enroll
            </button>
            <button
              onClick={() => setView('verify')}
              disabled={!userProfile}
              className={`flex-1 py-3 px-4 rounded-lg transition-all font-medium ${
                view === 'verify'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg'
                  : !userProfile
                  ? 'text-gray-500 cursor-not-allowed'
                  : 'text-gray-300 hover:bg-slate-700'
              }`}
            >
              <Shield className="w-5 h-5 inline mr-2" />
              Verify
            </button>
            <button
              onClick={() => setView('analytics')}
              className={`flex-1 py-3 px-4 rounded-lg transition-all font-medium ${
                view === 'analytics'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-slate-700'
              }`}
            >
              <BarChart3 className="w-5 h-5 inline mr-2" />
              Analytics
            </button>
          </nav>
        </header>

        {view === 'enroll' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Enrollment</h2>
                  <p className="text-gray-400">Create your unique typing profile</p>
                </div>
              </div>

              {!userProfile ? (
                <>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-300 mb-3">
                      Type the phrase below naturally (type it 2-3 times):
                    </label>
                    <div className="bg-slate-900/50 p-4 rounded-lg mb-4">
                      <p className="text-gray-300 text-lg font-mono">{samplePhrase}</p>
                    </div>
                    <textarea
                      value={enrollInput}
                      onChange={(e) => setEnrollInput(e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, true)}
                      onKeyUp={(e) => handleKeyUp(e, true)}
                      placeholder="Start typing here..."
                      className="w-full h-32 bg-slate-700/50 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                    />
                    <div className="flex items-center justify-between mt-3">
                      <div className="text-sm text-gray-400">
                        Keystrokes recorded: <span className="text-cyan-400 font-bold">{typingData.length}</span>
                        {typingData.length >= 20 && <span className="ml-2 text-green-400">✓ Ready</span>}
                      </div>
                      <button
                        onClick={enrollUser}
                        disabled={typingData.length < 20 || isAnalyzing}
                        className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isAnalyzing ? 'Analyzing...' : 'Complete Enrollment'}
                      </button>
                    </div>
                  </div>

                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                    <div className="flex gap-3">
                      <Activity className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-gray-300">
                        <p className="font-semibold text-white mb-1">How it works:</p>
                        <ul className="space-y-1 text-gray-400">
                          <li>• We measure how long you hold each key (dwell time)</li>
                          <li>• We track the time between keystrokes (flight time)</li>
                          <li>• Your typing speed and rhythm are unique to you</li>
                          <li>• This creates a behavioral biometric profile</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <CheckCircle className="w-16 h-16 mx-auto text-green-400 mb-4" />
                  <h3 className="text-2xl font-bold text-white mb-2">Profile Created!</h3>
                  <p className="text-gray-400 mb-6">Your typing pattern has been enrolled successfully</p>
                  <button
                    onClick={() => setView('verify')}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all font-medium"
                  >
                    Go to Verification
                  </button>
                </div>
              )}
            </div>

            {typingData.length > 0 && !userProfile && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-5 h-5 text-cyan-400" />
                    <h3 className="text-white font-semibold">Avg Dwell Time</h3>
                  </div>
                  <div className="text-3xl font-bold text-white">
                    {analyzeTypingPattern(typingData)?.avgDwellTime.toFixed(0) || 0}
                    <span className="text-lg text-gray-400 ml-1">ms</span>
                  </div>
                </div>
                <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-yellow-400" />
                    <h3 className="text-white font-semibold">Typing Speed</h3>
                  </div>
                  <div className="text-3xl font-bold text-white">
                    {analyzeTypingPattern(typingData)?.typingSpeed.toFixed(0) || 0}
                    <span className="text-lg text-gray-400 ml-1">cpm</span>
                  </div>
                </div>
                <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-5 h-5 text-green-400" />
                    <h3 className="text-white font-semibold">Consistency</h3>
                  </div>
                  <div className="text-3xl font-bold text-white">
                    {((analyzeTypingPattern(typingData)?.consistency || 0) * 100).toFixed(0)}
                    <span className="text-lg text-gray-400 ml-1">%</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'verify' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Verification</h2>
                  <p className="text-gray-400">Verify your identity through typing</p>
                </div>
              </div>

              {!testResult ? (
                <>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-300 mb-3">
                      Type the same phrase to verify:
                    </label>
                    <div className="bg-slate-900/50 p-4 rounded-lg mb-4">
                      <p className="text-gray-300 text-lg font-mono">{samplePhrase}</p>
                    </div>
                    <textarea
                      value={testInput}
                      onChange={(e) => setTestInput(e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, false)}
                      onKeyUp={(e) => handleKeyUp(e, false)}
                      placeholder="Type to verify your identity..."
                      className="w-full h-32 bg-slate-700/50 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 font-mono"
                    />
                    <div className="flex items-center justify-between mt-3">
                      <div className="text-sm text-gray-400">
                        Keystrokes captured: <span className="text-green-400 font-bold">{keystrokeTimings.length}</span>
                        {keystrokeTimings.length >= 15 && <span className="ml-2 text-green-400">✓ Ready</span>}
                      </div>
                      <button
                        onClick={verifyUser}
                        disabled={keystrokeTimings.length < 15 || isAnalyzing}
                        className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isAnalyzing ? 'Verifying...' : 'Verify Identity'}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <div className={`text-center py-12 rounded-xl mb-6 ${
                    testResult.authenticated ? 'bg-green-500/10' : 'bg-red-500/10'
                  }`}>
                    {testResult.authenticated ? (
                      <>
                        <Unlock className="w-20 h-20 mx-auto text-green-400 mb-4" />
                        <h3 className="text-3xl font-bold text-white mb-2">Authenticated</h3>
                        <p className="text-gray-300 mb-4">Identity verified successfully</p>
                      </>
                    ) : (
                      <>
                        <Lock className="w-20 h-20 mx-auto text-red-400 mb-4" />
                        <h3 className="text-3xl font-bold text-white mb-2">Authentication Failed</h3>
                        <p className="text-gray-300 mb-4">Typing pattern does not match</p>
                      </>
                    )}
                    <div className={`inline-block px-6 py-3 rounded-lg ${getConfidenceBg(testResult.confidence)}`}>
                      <div className="text-sm text-gray-300 mb-1">Confidence Score</div>
                      <div className={`text-4xl font-bold ${getConfidenceColor(testResult.confidence)}`}>
                        {testResult.confidence}%
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                    {Object.entries(testResult.factors).map(([key, value]) => (
                      <div key={key} className="bg-slate-700/50 rounded-lg p-4">
                        <div className="text-xs text-gray-400 mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1')}</div>
                        <div className={`text-2xl font-bold ${getConfidenceColor(value)}`}>
                          {value}%
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setTestResult(null);
                      setKeystrokeTimings([]);
                      setTestInput('');
                    }}
                    className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white py-3 rounded-lg hover:shadow-lg transition-all font-medium"
                  >
                    Test Again
                  </button>
                </div>
              )}
            </div>

            {keystrokeTimings.length > 0 && !testResult && (
              <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Real-Time Analysis
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Current Speed</div>
                    <div className="text-2xl font-bold text-white">
                      {analyzeTypingPattern(keystrokeTimings)?.typingSpeed.toFixed(0) || 0} cpm
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Avg Dwell</div>
                    <div className="text-2xl font-bold text-white">
                      {analyzeTypingPattern(keystrokeTimings)?.avgDwellTime.toFixed(0) || 0} ms
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Consistency</div>
                    <div className="text-2xl font-bold text-white">
                      {((analyzeTypingPattern(keystrokeTimings)?.consistency || 0) * 100).toFixed(0)}%
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
                <Activity className="w-8 h-8 mb-3 opacity-80" />
                <div className="text-3xl font-bold mb-1">{sessions.length}</div>
                <div className="text-blue-100">Total Sessions</div>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
                <CheckCircle className="w-8 h-8 mb-3 opacity-80" />
                <div className="text-3xl font-bold mb-1">
                  {sessions.filter(s => s.authenticated).length}
                </div>
                <div className="text-green-100">Authenticated</div>
              </div>
              <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white">
                <XCircle className="w-8 h-8 mb-3 opacity-80" />
                <div className="text-3xl font-bold mb-1">
                  {sessions.filter(s => !s.authenticated).length}
                </div>
                <div className="text-red-100">Failed</div>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                <TrendingUp className="w-8 h-8 mb-3 opacity-80" />
                <div className="text-3xl font-bold mb-1">
                  {sessions.length > 0 
                    ? ((sessions.filter(s => s.authenticated).length / sessions.length) * 100).toFixed(0)
                    : 0}%
                </div>
                <div className="text-purple-100">Success Rate</div>
              </div>
            </div>

            {userProfile && (
              <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Brain className="w-6 h-6" />
                    Your Typing Profile
                  </h2>
                  <button
                    onClick={exportData}
                    className="bg-cyan-500/20 text-cyan-400 px-4 py-2 rounded-lg hover:bg-cyan-500/30 transition-all font-medium flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-slate-700/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-5 h-5 text-cyan-400" />
                      <h3 className="text-white font-semibold">Dwell Time</h3>
                    </div>
                    <div className="text-2xl font-bold text-white">
                      {userProfile.avgDwellTime.toFixed(1)} ms
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      ± {userProfile.dwellStdDev.toFixed(1)} ms
                    </div>
                  </div>
                  <div className="bg-slate-700/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-5 h-5 text-yellow-400" />
                      <h3 className="text-white font-semibold">Flight Time</h3>
                    </div>
                    <div className="text-2xl font-bold text-white">
                      {userProfile.avgFlightTime.toFixed(1)} ms
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      ± {userProfile.flightStdDev.toFixed(1)} ms
                    </div>
                  </div>
                  <div className="bg-slate-700/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-5 h-5 text-green-400" />
                      <h3 className="text-white font-semibold">Speed</h3>
                    </div>
                    <div className="text-2xl font-bold text-white">
                      {userProfile.typingSpeed.toFixed(0)} cpm
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      chars per minute
                    </div>
                  </div>
                  <div className="bg-slate-700/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="w-5 h-5 text-purple-400" />
                      <h3 className="text-white font-semibold">Consistency</h3>
                    </div>
                    <div className="text-2xl font-bold text-white">
                      {(userProfile.consistency * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      rhythm stability
                    </div>
                  </div>
                  <div className="bg-slate-700/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Key className="w-5 h-5 text-blue-400" />
                      <h3 className="text-white font-semibold">Sample Size</h3>
                    </div>
                    <div className="text-2xl font-bold text-white">
                      {userProfile.sampleSize}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      keystrokes
                    </div>
                  </div>
                  <div className="bg-slate-700/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Eye className="w-5 h-5 text-pink-400" />
                      <h3 className="text-white font-semibold">Enrolled</h3>
                    </div>
                    <div className="text-2xl font-bold text-white">
                      {Math.floor((Date.now() - userProfile.enrolledAt) / 86400000)}d
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      days ago
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Activity className="w-6 h-6" />
                Recent Sessions
              </h2>
              {sessions.length === 0 ? (
                <div className="text-center py-12">
                  <Activity className="w-16 h-16 mx-auto text-gray-600 mb-4" />
                  <p className="text-gray-400">No authentication sessions yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sessions.slice(0, 10).map((session) => (
                    <div key={session.id} className="bg-slate-700/50 rounded-lg p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {session.authenticated ? (
                          <CheckCircle className="w-6 h-6 text-green-400" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-400" />
                        )}
                        <div>
                          <div className="text-white font-semibold">
                            {session.authenticated ? 'Authenticated' : 'Failed'}
                          </div>
                          <div className="text-sm text-gray-400">
                            {new Date(session.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-xl font-bold ${getConfidenceColor(session.confidence)}`}>
                          {session.confidence}%
                        </div>
                        <div className="text-xs text-gray-400">
                          confidence
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
              <h2 className="text-2xl font-bold text-white mb-4">How Behavioral Authentication Works</h2>
              <div className="space-y-4 text-gray-300">
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-cyan-400 font-bold">1</span>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Dwell Time Measurement</h3>
                    <p className="text-sm text-gray-400">
                      The time duration between pressing and releasing a key. This varies based on finger strength, 
                      typing style, and muscle memory patterns unique to each individual.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-400 font-bold">2</span>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Flight Time Analysis</h3>
                    <p className="text-sm text-gray-400">
                      The time interval between releasing one key and pressing the next. Reflects your typing rhythm, 
                      hand positioning, and cognitive processing speed during typing.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-purple-400 font-bold">3</span>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Pattern Recognition</h3>
                    <p className="text-sm text-gray-400">
                      Statistical analysis of your typing patterns creates a behavioral biometric profile. 
                      This profile is compared against future attempts to verify your identity.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-green-400 font-bold">4</span>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">Continuous Authentication</h3>
                    <p className="text-sm text-gray-400">
                      Unlike passwords that can be stolen, your typing pattern is incredibly difficult to replicate. 
                      Even if someone knows what you type, they can't mimic how you type it.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BeatPath;