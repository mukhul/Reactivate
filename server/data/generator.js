const store = require('./store');
const { normalizeIndianMobile } = require('../services/smsService');
const { normalizePreferredLanguage } = require('./languageProfile');
const { loadPersistedAccounts, saveAccounts } = require('./persistence');

const firstNames = ['Rajesh','Priya','Suresh','Anita','Vikram','Sunita','Arun','Deepa','Manoj','Kavitha',
  'Sanjay','Meena','Ravi','Lakshmi','Ajay','Geeta','Rohit','Usha','Kiran','Saritha',
  'Amit','Pooja','Dinesh','Radha','Vinod','Nirmala','Harish','Savitha','Naveen','Jyothi',
  'Sunil','Rekha','Ramesh','Vimala','Prasad','Leela','Gopal','Sudha','Mohan','Pushpa'];

const lastNames = ['Sharma','Patel','Reddy','Nair','Kumar','Rao','Singh','Iyer','Joshi','Pillai',
  'Gupta','Verma','Desai','Menon','Agarwal','Bhat','Choudhary','Hegde','Shetty','Naidu'];

const branches = {
  'Maharashtra': ['Mumbai - Andheri', 'Pune - Shivajinagar', 'Nagpur - Sitabuldi', 'Mumbai - Dadar'],
  'Karnataka': ['Bengaluru - Indiranagar', 'Mysuru - Saraswathipuram', 'Hubballi - Deshpande Nagar'],
  'Tamil Nadu': ['Chennai - T. Nagar', 'Coimbatore - RS Puram', 'Madurai - Anna Nagar'],
  'Telangana': ['Hyderabad - Banjara Hills', 'Warangal - Hanamkonda', 'Karimnagar - Main Road'],
  'West Bengal': ['Kolkata - Park Street', 'Siliguri - Sevoke Road', 'Asansol - GT Road'],
  'Gujarat': ['Ahmedabad - CG Road', 'Surat - Ring Road', 'Vadodara - Alkapuri'],
  'Uttar Pradesh': ['Lucknow - Hazratganj', 'Varanasi - Sigra', 'Kanpur - Civil Lines'],
  'Rajasthan': ['Jaipur - MI Road', 'Jodhpur - Sardarpura', 'Udaipur - Fatehpura']
};

const accountTypes = ['Savings', 'Current', 'FD Linked', 'NRO', 'Jan Dhan'];

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function pickRandom(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function formatIndianNumber(n) {
  return n.toLocaleString('en-IN');
}

function generateMobileNumber(index, rng) {
  const starter = ['98', '97', '96', '95', '93', '91', '89', '88'][index % 8];
  const tail = String(Math.floor(rng() * 100000000)).padStart(8, '0');
  return normalizeIndianMobile(`${starter}${tail}`);
}

function generateAccounts(count = 240) {
  const accounts = [];
  const states = Object.keys(branches);

  for (let i = 0; i < count; i++) {
    const rng = seededRandom(i * 7919 + 314159);
    const state = pickRandom(states, rng);
    const branchList = branches[state];
    const branch = pickRandom(branchList, rng);
    const regionType = rng() > 0.45 ? 'URBAN' : 'RURAL';
    const preferredLanguage = normalizePreferredLanguage(state, regionType);

    const age = Math.floor(20 + rng() * 65);
    const accountType = pickRandom(accountTypes, rng);

    // Dormancy: 1–15 years (weighted toward 2–8)
    const dormancyYears = +(1 + rng() * 2 + rng() * 8 + rng() * 4).toFixed(1);
    const dormancyDays = Math.floor(dormancyYears * 365);

    // Balance: realistic distribution
    let balance;
    const balanceTier = rng();
    if (balanceTier < 0.25) balance = Math.floor(500 + rng() * 9500);
    else if (balanceTier < 0.55) balance = Math.floor(10000 + rng() * 90000);
    else if (balanceTier < 0.82) balance = Math.floor(100000 + rng() * 400000);
    else balance = Math.floor(500000 + rng() * 2500000);

    // Previous transactions in last active year
    const lastYearTx = Math.floor(rng() * 48);

    const firstName = pickRandom(firstNames, rng);
    const lastName = pickRandom(lastNames, rng);

    // Contact info availability
    const hasMobile = rng() > 0.15;
    const hasEmail = rng() > 0.38;
    const mobileNumber = hasMobile ? generateMobileNumber(i, rng) : null;
    const emailAddress = hasEmail ? `${firstName.toLowerCase()}.${lastName.toLowerCase()}${100 + i}@examplebank.in` : '';

    // Engagement score (0–1)
    const engagementScore = +(rng() * 0.6 + (hasMobile ? 0.2 : 0) + (hasEmail ? 0.2 : 0)).toFixed(2);

    // DEAF risk: dormancy >= 10 years
    const deafRisk = dormancyYears >= 10;
    const dormantStatus = dormancyYears >= 2 ? 'DORMANT' : 'ACTIVE';

    accounts.push({
      id: `ACC${String(1000 + i).padStart(6, '0')}`,
      name: `${firstName} ${lastName}`,
      age,
      state,
      branch,
      regionType,
      preferredLanguage,
      accountType,
      balance,
      dormancyDays,
      dormancyYears: +dormancyYears.toFixed(1),
      lastTransactionDate: new Date(Date.now() - dormancyDays * 86400000).toISOString().split('T')[0],
      lastYearTx,
      hasMobile,
      hasEmail,
      mobileNumber,
      emailAddress,
      engagementScore,
      status: dormantStatus,
      deafRisk,
      aiScore: null,
      riskLevel: null,
      flags: [],
      reactivated: false,
      createdAt: new Date(Date.now() - (dormancyDays + Math.floor(rng() * 1825)) * 86400000).toISOString().split('T')[0]
    });
  }

  return accounts;
}

function init() {
  const persisted = loadPersistedAccounts();
  store.accounts = persisted?.length ? persisted : generateAccounts(240);
  store.accounts = store.accounts.map(acc => ({
    ...acc,
    preferredLanguage: normalizePreferredLanguage(acc.state, acc.regionType, acc.preferredLanguage),
  }));
  saveAccounts(store.accounts);

  // Init language stats
  const langs = ['English','Hindi','Bengali','Telugu','Marathi','Tamil','Gujarati','Kannada'];
  langs.forEach(l => {
    store.languageStats[l] = { sent: 0, responded: 0 };
  });

  // Simulate some historical reactivation data for charts
  const now = Date.now();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now - i * 86400000).toISOString().split('T')[0];
    const reactivated = Math.floor(Math.random() * 8 + 2);
    store.reactivationLog.push({ date, reactivated, outreach: reactivated + Math.floor(Math.random() * 20 + 5) });
  }

  console.log(`[DATA] Loaded ${store.accounts.length} accounts`);
}

module.exports = { init, generateAccounts };
