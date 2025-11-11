# BeatPath 🔐

**Behavioral Authentication Through Typing Pattern Analysis**

*Developed by Michael Semera*

---

## 🎯 Overview

BeatPath is an advanced behavioral authentication system that verifies user identity through typing pattern analysis. By measuring unique biometric characteristics like keystroke timing, rhythm, and consistency, BeatPath creates an individual "typing fingerprint" that's nearly impossible to replicate. This provides an additional layer of security beyond traditional passwords.

The system analyzes dwell time (how long keys are held), flight time (time between keystrokes), typing speed, and consistency to create a behavioral profile. During authentication, new typing samples are compared against the baseline profile using sophisticated pattern matching algorithms.

---

## ✨ Key Features

### Enrollment System
- **Baseline Profile Creation**: Capture unique typing patterns
- **Multi-Metric Analysis**: Dwell time, flight time, speed, consistency
- **Real-Time Feedback**: See your typing metrics as you type
- **Minimum Keystroke Requirements**: Ensure statistical significance
- **Pattern Visualization**: View your typing characteristics

### Verification Engine
- **Real-Time Authentication**: Instant identity verification
- **Confidence Scoring**: 0-100% match probability
- **Factor Breakdown**: Individual metric comparison
- **Pass/Fail Determination**: Configurable 70% threshold
- **Session Logging**: Track all authentication attempts

### Analytics Dashboard
- **Profile Statistics**: View your behavioral biometric data
- **Session History**: Review past authentication attempts
- **Success Rate Tracking**: Monitor authentication performance
- **Data Export**: Download profile and session data
- **Visual Insights**: Understand your typing patterns

### Advanced Analytics
- **Standard Deviation**: Measure typing consistency
- **Statistical Analysis**: Mean, variance, standard deviation
- **Pattern Recognition**: Identify unique typing characteristics
- **Anomaly Detection**: Flag suspicious attempts
- **Continuous Learning**: Profile adapts over time (future feature)

---

## 🛠️ Technology Stack

### Frontend
- **React 18**: Modern component-based architecture
- **React Hooks**: useState, useEffect, useRef for state management
- **Lucide React**: Professional icon system
- **Tailwind CSS**: Utility-first styling with gradient themes

### Behavioral Biometrics
- **Keystroke Dynamics**: Capture keyboard events
- **Timing Analysis**: Millisecond-precision measurements
- **Statistical Algorithms**: Mean, variance, standard deviation
- **Pattern Matching**: Multi-factor comparison algorithms
- **Confidence Scoring**: Weighted metric evaluation

### Data Management
- **Browser Storage API**: Persistent profile storage
- **JSON Serialization**: Structured data format
- **Session Tracking**: Authentication history
- **Data Export**: JSON format for analysis

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js 16+ and npm installed
- Modern web browser
- Keyboard (typing required!)

### Quick Start

1. **Create React Application**
```bash
npx create-react-app beatpath
cd beatpath
```

2. **Install Dependencies**
```bash
npm install lucide-react
```

3. **Setup Tailwind CSS**
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Configure `tailwind.config.js`:
```javascript
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

Add to `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

4. **Replace App Component**
- Copy BeatPath code into `src/App.js`

5. **Start Development Server**
```bash
npm start
```

6. **Access Application**
- Open `http://localhost:3000`

---

## 💡 User Guide

### Enrolling Your Profile

1. **Navigate to Enroll Tab**
   - Click "Enroll" in navigation (default view)

2. **Read the Sample Phrase**
   - Phrase: "The quick brown fox jumps over the lazy dog"
   - Memorize or keep visible while typing

3. **Type Naturally**
   - Type the phrase 2-3 times in the text area
   - Type as you normally would (don't change your style)
   - Minimum 20 keystrokes required

4. **Monitor Progress**
   - Keystroke counter shows recorded inputs
   - Green checkmark appears when ready

5. **Complete Enrollment**
   - Click "Complete Enrollment" button
   - System analyzes your typing pattern
   - Profile created and saved automatically

6. **View Your Metrics**
   - Average dwell time
   - Typing speed (characters per minute)
   - Consistency score

### Verifying Your Identity

1. **Navigate to Verify Tab**
   - Click "Verify" in navigation
   - Only available after enrollment

2. **Type the Same Phrase**
   - Use the same sample phrase
   - Type naturally (as during enrollment)
   - Minimum 15 keystrokes required

3. **Submit for Verification**
   - Click "Verify Identity" button
   - System compares against your profile
   - Results displayed immediately

4. **Understand Results**
   - **Authenticated (Green)**: Match ≥70%
   - **Failed (Red)**: Match <70%
   - Confidence score shows percentage match
   - Individual factors broken down

5. **Test Again**
   - Click "Test Again" to verify multiple times
   - Each attempt logged in session history

### Viewing Analytics

1. **Navigate to Analytics Tab**
   - Click "Analytics" in navigation

2. **Review Statistics Cards**
   - Total sessions
   - Authenticated count
   - Failed attempts
   - Success rate percentage

3. **Examine Your Profile**
   - Dwell time with standard deviation
   - Flight time with variance
   - Typing speed in CPM
   - Consistency percentage
   - Sample size and enrollment date

4. **Review Session History**
   - Last 10 authentication attempts
   - Timestamps and confidence scores
   - Success/failure indicators
   - Color-coded results

5. **Export Data**
   - Click "Export" button
   - Downloads JSON file with profile and sessions
   - Use for analysis or backup

---

## 🏗️ Architecture

### Component Structure

```
BeatPath (Main Component)
├── State Management
│   ├── view: Current tab (enroll/verify/analytics)
│   ├── typingData: Enrollment keystroke timings
│   ├── userProfile: Stored behavioral profile
│   ├── testResult: Verification result object
│   ├── keystrokeTimings: Verification keystroke timings
│   ├── sessions: Authentication history
│   └── UI states (input values, analyzing flag)
├── Event Handlers
│   ├── handleKeyDown: Capture key press time
│   ├── handleKeyUp: Calculate dwell and flight time
│   └── Input change handlers
├── Analysis Functions
│   ├── analyzeTypingPattern: Statistical analysis
│   ├── compareProfiles: Match scoring algorithm
│   ├── calculateFactors: Individual metric scores
│   └── Confidence calculation
├── Data Operations
│   ├── enrollUser: Save profile to storage
│   ├── verifyUser: Compare and log attempt
│   ├── loadUserProfile: Retrieve stored profile
│   ├── loadSessions: Load authentication history
│   └── exportData: Download JSON data
└── UI Views
    ├── Enrollment: Profile creation
    ├── Verification: Identity authentication
    └── Analytics: Statistics and insights
```

### Data Models

```typescript
// Keystroke Timing
interface KeystrokeTiming {
  key: string;                   // Pressed character
  dwellTime: number;             // Hold duration (ms)
  flightTime: number;            // Time since last key (ms)
  timestamp: number;             // Unix timestamp
}

// Typing Profile
interface TypingProfile {
  avgDwellTime: number;          // Mean dwell time
  avgFlightTime: number;         // Mean flight time
  dwellStdDev: number;           // Dwell standard deviation
  flightStdDev: number;          // Flight standard deviation
  typingSpeed: number;           // Characters per minute
  consistency: number;           // 0-1 consistency score
  sampleSize: number;            // Number of keystrokes
  enrolledAt: number;            // Enrollment timestamp
  username: string;              // User identifier
  rawData: KeystrokeTiming[];    // Original timing data
}

// Verification Result
interface VerificationResult {
  authenticated: boolean;        // Pass/fail
  confidence: number;            // 0-100 match score
  testProfile: TypingProfile;    // Current typing profile
  baselineProfile: TypingProfile; // Enrolled profile
  timestamp: number;             // Verification time
  factors: {                     // Individual scores
    dwellTime: number;
    flightTime: number;
    speed: number;
    consistency: number;
  };
}

// Authentication Session
interface Session {
  id: string;                    // Unique identifier
  timestamp: number;             // Session time
  authenticated: boolean;        // Success status
  confidence: number;            // Match score
  duration: number;              // Typing duration
}
```

### Storage Schema

**User Profile**
```
Key: profile
Value: JSON string of TypingProfile object

Example:
profile -> {
  "avgDwellTime": 85.3,
  "avgFlightTime": 120.7,
  "dwellStdDev": 15.2,
  "flightStdDev": 22.8,
  "typingSpeed": 497.5,
  "consistency": 0.85,
  "sampleSize": 45,
  "enrolledAt": 1699564800000,
  "username": "User"
}
```

**Session History**
```
Key: session:{sessionId}
Value: JSON string of Session object

Example:
session:1699564801000 -> {
  "id": "1699564801000",
  "timestamp": 1699564801000,
  "authenticated": true,
  "confidence": 87,
  "duration": 5426
}
```

---

## 🔬 Biometric Analysis

### Dwell Time (Key Hold Duration)

**Definition**: Time between keyDown and keyUp events

**Significance**:
- Reflects finger strength and muscle memory
- Varies by key position and finger used
- Consistent per individual but varies between people
- Affected by typing style (touch vs hunt-and-peck)

**Measurement**:
```javascript
const dwellTime = keyUpTime - keyDownTime;
// Typical range: 40-150ms
```

**Statistical Analysis**:
- Mean: Central tendency of hold times
- Standard Deviation: Measure of consistency
- Coefficient of Variation: Relative variability

---

### Flight Time (Inter-Key Delay)

**Definition**: Time between releasing one key and pressing the next

**Significance**:
- Reflects typing rhythm and cadence
- Influenced by hand positioning
- Varies by key combinations (bigrams)
- Indicates cognitive processing speed

**Measurement**:
```javascript
const flightTime = nextKeyDownTime - currentKeyUpTime;
// Typical range: 80-300ms
```

**Pattern Recognition**:
- Common bigram patterns (th, er, on)
- Hand alternation vs same-finger typing
- Rhythm consistency across attempts

---

### Typing Speed

**Definition**: Characters typed per minute

**Calculation**:
```javascript
const typingSpeed = 60000 / avgFlightTime;
// Converted to characters per minute
```

**Classification**:
- Slow: <200 CPM
- Average: 200-400 CPM
- Fast: 400-600 CPM
- Very Fast: >600 CPM

**Stability**: Speed typically varies ±10% for same individual

---

### Consistency Score

**Definition**: Stability of timing patterns

**Calculation**:
```javascript
const consistency = 1 / (1 + (dwellStdDev + flightStdDev) / 100);
// Range: 0.0 (inconsistent) to 1.0 (very consistent)
```

**Factors Affecting Consistency**:
- Typing proficiency
- Fatigue level
- Keyboard familiarity
- Environmental distractions

---

## 🎯 Matching Algorithm

### Profile Comparison

**Step 1: Individual Metric Comparison**
```javascript
// Dwell Time Score (30% weight)
const dwellDiff = Math.abs(baseline.avgDwellTime - test.avgDwellTime);
const dwellScore = Math.max(0, 100 - (dwellDiff / baseline.avgDwellTime) * 100);

// Flight Time Score (30% weight)
const flightDiff = Math.abs(baseline.avgFlightTime - test.avgFlightTime);
const flightScore = Math.max(0, 100 - (flightDiff / baseline.avgFlightTime) * 100);

// Speed Score (25% weight)
const speedDiff = Math.abs(baseline.typingSpeed - test.typingSpeed);
const speedScore = Math.max(0, 100 - (speedDiff / baseline.typingSpeed) * 50);

// Consistency Score (15% weight)
const consistencyDiff = Math.abs(baseline.consistency - test.consistency);
const consistencyScore = Math.max(0, 100 - (consistencyDiff * 100));
```

**Step 2: Weighted Combination**
```javascript
const totalScore = (
  dwellScore * 0.30 +
  flightScore * 0.30 +
  speedScore * 0.25 +
  consistencyScore * 0.15
);
```

**Step 3: Threshold Decision**
```javascript
const authenticated = totalScore >= 70; // 70% threshold
```

### Threshold Tuning

**Security Levels**:
- **High Security (80%+)**: Strict matching, low false positives
- **Medium Security (70%)**: Balanced, default setting
- **Low Security (60%)**: Lenient, higher usability

**Trade-offs**:
- Higher threshold = More false rejections (legitimate users rejected)
- Lower threshold = More false acceptances (impostors accepted)

---

## 🔐 Security Considerations

### Current Implementation
- Client-side only (demo/education)
- No server-side verification
- Storage in browser (not encrypted)
- Single user profile

### Production Requirements

**Server-Side Processing**
```javascript
// Backend verification endpoint
app.post('/api/verify', async (req, res) => {
  const { keystrokeData, userId } = req.body;
  
  // Retrieve user profile from secure database
  const profile = await db.getUserProfile(userId);
  
  // Perform analysis
  const testProfile = analyzeTypingPattern(keystrokeData);
  const score = compareProfiles(profile, testProfile);
  
  // Log attempt
  await db.logAuthAttempt({
    userId,
    score,
    authenticated: score >= 70,
    timestamp: Date.now()
  });
  
  res.json({ authenticated: score >= 70, confidence: score });
});
```

**Encrypted Storage**
```javascript
// Encrypt profile data at rest
const encryptedProfile = encrypt(JSON.stringify(profile), encryptionKey);
await db.saveProfile(userId, encryptedProfile);
```

**Anti-Replay Attacks**
```javascript
// Include challenge-response
- Server sends random challenge phrase
- User types the specific challenge
- Prevents recording and replaying keystrokes
```

**Multi-Factor Integration**
```javascript
// Combine with other factors
1. Password (something you know)
2. Typing pattern (something you are)
3. Device fingerprint (something you have)
```

---

## 📊 Statistical Foundations

### Mean (Average)
```javascript
const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
```
Represents central tendency of timing values

### Variance
```javascript
const variance = values.reduce((sum, v) => 
  sum + Math.pow(v - mean, 2), 0) / values.length;
```
Measures spread of data points

### Standard Deviation
```javascript
const stdDev = Math.sqrt(variance);
```
Quantifies amount of variation or dispersion

### Coefficient of Variation
```javascript
const cv = (stdDev / mean) * 100;
```
Normalized measure of dispersion

---

## 🧪 Testing & Validation

### Enrollment Testing

**Test 1: Minimum Keystrokes**
```javascript
// Should reject if < 20 keystrokes
expect(typingData.length).toBeGreaterThanOrEqual(20);
```

**Test 2: Statistical Validity**
```javascript
// Profile should have valid metrics
expect(profile.avgDwellTime).toBeGreaterThan(0);
expect(profile.typingSpeed).toBeGreaterThan(0);
```

**Test 3: Data Persistence**
```javascript
// Profile should be saved and retrievable
const saved = await storage.get('profile');
expect(JSON.parse(saved.value)).toMatchObject(profile);
```

### Verification Testing

**Test 1: Same User Authentication**
```javascript
// Legitimate user should authenticate
const score = compareProfiles(baseline, legitimate);
expect(score).toBeGreaterThanOrEqual(70);
```

**Test 2: Different User Rejection**
```javascript
// Different user should be rejected
const score = compareProfiles(baseline, imposter);
expect(score).toBeLessThan(70);
```

**Test 3: Consistency Across Attempts**
```javascript
// Multiple attempts should yield similar scores
const scores = [attempt1, attempt2, attempt3];
const variance = calculateVariance(scores);
expect(variance).toBeLessThan(100); // Reasonable variance
```

### Performance Metrics

**False Acceptance Rate (FAR)**
```
FAR = (Imposters Accepted / Total Imposter Attempts) * 100
Target: < 1%
```

**False Rejection Rate (FRR)**
```
FRR = (Legitimate Users Rejected / Total Legitimate Attempts) * 100
Target: < 5%
```

**Equal Error Rate (EER)**
```
EER = Point where FAR = FRR
Optimal: < 3%
```

---

## 🔄 Future Enhancements

### v2.0 Features
- **Adaptive Learning**: Profile updates with usage
- **Multi-Phrase Support**: Multiple text samples
- **Continuous Authentication**: Ongoing verification
- **Anomaly Detection**: Flag suspicious patterns
- **Mobile Support**: Touch screen typing patterns

### v3.0 Features
- **Machine Learning**: Neural network matching
- **Contextual Analysis**: Time-of-day, device factors
- **Biometric Fusion**: Combine with other biometrics
- **Risk-Based Auth**: Adjust threshold by risk level
- **Challenge Phrases**: Dynamic text generation

### v4.0 Features
- **Pressure Sensitivity**: Force measurements
- **Hand Geometry**: Finger reach patterns
- **Error Correction**: Backspace pattern analysis
- **Bigram Analysis**: Two-character timing patterns
- **Enterprise Integration**: SSO, LDAP, AD

---

## 📚 Research & References

### Academic Papers
- **Keystroke Dynamics**: Monrose & Rubin (2000)
- **Biometric Authentication**: Joyce & Gupta (1990)
- **Pattern Recognition**: Kil et al. (2006)
- **Statistical Analysis**: Peacock et al. (2004)

### Industry Standards
- **ISO/IEC 19784**: Biometric API
- **NIST SP 800-63**: Digital Identity Guidelines
- **FIDO2**: Web Authentication Standard

### Key Concepts
- **Behavioral Biometrics**: Unique patterns in user behavior
- **Keystroke Dynamics**: Typing rhythm analysis
- **Statistical Anomaly Detection**: Identify outliers
- **Continuous Authentication**: Ongoing verification

---

## 🐛 Troubleshooting

### Profile Not Saving
**Issue**: Enrollment completes but profile not retained

**Solutions**:
- Check browser storage permissions
- Verify storage quota available
- Clear browser cache
- Try incognito mode

### Low Match Scores
**Issue**: Legitimate user getting low confidence scores

**Solutions**:
- Type more naturally (don't slow down deliberately)
- Use same keyboard as enrollment
- Enroll again if typing style changed
- Check for keyboard lag or input delay

### Inconsistent Results
**Issue**: Confidence scores vary wildly

**Solutions**:
- Ensure consistent typing environment
- Avoid fatigue (tired typing differs)
- Use same physical keyboard
- Check for browser performance issues

### Export Not Working
**Issue**: Export button doesn't download file

**Solutions**:
- Check download permissions
- Disable popup blockers
- Try different browser
- Verify data exists (not empty)

---

## 🤝 Contributing

This is a portfolio project by Michael Semera. Feedback and suggestions are welcome!

---

## 📄 License

This project is created for portfolio purposes. All rights reserved by Michael Semera.

---

## 👨‍💻 About the Developer

**Michael Semera**
- Portfolio Project: BeatPath
- Specialization: Behavioral biometrics and authentication systems
- Focus: Building intelligent security solutions

### Skills Demonstrated
- Behavioral biometric analysis
- Statistical pattern recognition
- Real-time data capture and processing
- Keystroke dynamics algorithms
- User authentication systems
- Data visualization and analytics

---

## 🙏 Acknowledgments

- **Lucide Icons**: Professional iconography
- **Tailwind CSS**: Rapid UI development
- **React Team**: Excellent framework
- **Biometric Research Community**: Foundational research

---

## 📞 Support

For questions about this project, please contact Michael Semera.

For questions, suggestions, or collaboration opportunities, please reach out!
- 💼 LinkedIn: [Michael Semera](https://www.linkedin.com/in/michael-semera-586737295/)
- 🐙 GitHub: [@MichaelKS123](https://github.com/MichaelKS123)
- 📧 Email: michaelsemera15@gmail.com

---

**Your Typing is Your Password. 🔐**

*Built with precision by Michael Semera*

*Last Updated: November 2025*