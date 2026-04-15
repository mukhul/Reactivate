const stateLanguageMap = {
  Maharashtra: { urban: 'English', rural: 'Marathi' },
  Karnataka: { urban: 'English', rural: 'Kannada' },
  'Tamil Nadu': { urban: 'English', rural: 'Tamil' },
  Telangana: { urban: 'English', rural: 'Telugu' },
  'West Bengal': { urban: 'English', rural: 'Bengali' },
  Gujarat: { urban: 'English', rural: 'Gujarati' },
  'Uttar Pradesh': { urban: 'Hindi', rural: 'Hindi' },
  Rajasthan: { urban: 'Hindi', rural: 'Hindi' },
};

function getDefaultLanguage(state, regionType = 'URBAN') {
  const profile = stateLanguageMap[state];
  if (!profile) return regionType === 'RURAL' ? 'Hindi' : 'English';
  return regionType === 'RURAL' ? profile.rural : profile.urban;
}

function normalizePreferredLanguage(state, regionType = 'URBAN', preferredLanguage) {
  const cleaned = String(preferredLanguage || '').trim();
  if (regionType === 'RURAL') {
    return getDefaultLanguage(state, 'RURAL');
  }
  return cleaned || getDefaultLanguage(state, regionType);
}

module.exports = {
  stateLanguageMap,
  getDefaultLanguage,
  normalizePreferredLanguage,
};
