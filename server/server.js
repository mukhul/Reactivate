'use strict';
const express = require('express');
const cors = require('cors');
const path = require('path');
const { loadEnv } = require('./utils/loadEnv');
const { init } = require('./data/generator');
const { saveAccounts } = require('./data/persistence');
const { rf } = require('./services/aiModel');
const store = require('./data/store');

loadEnv();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/accounts', require('./routes/accounts'));
app.use('/api/ai',       require('./routes/ai'));
app.use('/api/feedback', require('./routes/feedback'));
app.use('/api/import',   require('./routes/import'));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', ts: Date.now(), accounts: store.accounts.length }));

const clientDistPath = path.resolve(__dirname, '../client/dist');
app.use(express.static(clientDistPath));
app.get(/^(?!\/api).*/, (_req, res, next) => {
  res.sendFile(path.join(clientDistPath, 'index.html'), (err) => {
    if (err) next();
  });
});

// Global error handler — prevents server crash on unhandled route errors
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({ error: err.message });
});

async function bootstrap() {
  console.log('[SERVER] Initializing account data...');
  init();
  console.log(`[DATA]   ${store.accounts.length} accounts loaded`);

  // ─── Random Forest (pure JS — always works) ───
  console.log('[ML]     Training Random Forest (50 trees, depth 8)...');
  const t0 = Date.now();
  rf.train(store.accounts);
  console.log(`[ML]     Random Forest ready in ${Date.now() - t0}ms`);

  // ─── Neural Network (TF.js — graceful fallback if unavailable) ───
  let nnReady = false;
  try {
    const { trainNeuralNet } = require('./services/aiScoring');
    console.log('[ML]     Training Neural Network (TensorFlow.js)...');
    await trainNeuralNet(store.accounts);
    nnReady = true;
    console.log('[ML]     Neural Network ready');
  } catch (e) {
    console.warn('[ML]     Neural Network unavailable — hybrid scoring will use RF×0.8 + heuristic×0.2');
    console.warn('[ML]    ', e.message);
  }
  store.modelMetrics.lastTrainedAt = new Date().toISOString();
  store.modelMetrics.nnReady = nnReady;

  // ─── Pre-score all accounts ───────────────────────────────────────
  const { scoreAccount } = require('./services/aiScoring');
  const { detectAnomalies, penalizeScore } = require('./services/anomalyDetector');
  const { generateMessages } = require('./services/messageGenerator');
  const { getRecommendation } = require('./services/recommendationEngine');

  console.log('[ML]     Pre-scoring accounts...');
  let scored = 0;
  for (const acc of store.accounts) {
    try {
      const { rfScore, nnScore, heuristic, finalScore } = await scoreAccount(acc);
      const { flags, riskLevel } = detectAnomalies(acc);
      const penalized = penalizeScore(finalScore, riskLevel);
      acc.aiScore    = +penalized.toFixed(3);
      acc.rfScore    = +rfScore.toFixed(3);
      acc.nnScore    = +(nnScore || rfScore).toFixed(3);
      acc.heuristic  = +heuristic.toFixed(3);
      acc.riskLevel  = riskLevel;
      acc.flags      = flags;
      acc.messages   = generateMessages(acc);
      acc.recommendation = getRecommendation(acc, acc.aiScore, riskLevel);
      scored++;
    } catch (e) {
      console.warn(`[ML]     Score failed for ${acc.id}: ${e.message}`);
    }
  }
  console.log(`[ML]     Pre-scored ${scored}/${store.accounts.length} accounts`);
  saveAccounts(store.accounts);

  // ─── Start listening ──────────────────────────────────────────────
  app.listen(PORT, () => {
    console.log(`[SERVER] Backend running on port ${PORT}`);
    console.log(`[SERVER] API: http://localhost:${PORT}/api/health`);
  });
}

bootstrap().catch(e => {
  console.error('[FATAL]', e.message);
  process.exit(1);
});
