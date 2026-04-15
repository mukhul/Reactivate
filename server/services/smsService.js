function normalizeIndianMobile(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (!digits) return null;

  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) return digits;
  if (digits.length === 12 && digits.startsWith('91')) {
    const local = digits.slice(2);
    if (/^[6-9]\d{9}$/.test(local)) return local;
  }
  return null;
}

async function sendFast2Sms({ number, message }) {
  const apiKey = process.env.FAST2SMS_API_KEY || process.env.FAST2SMS_AUTHORIZATION;
  if (!apiKey) {
    throw new Error('FAST2SMS_API_KEY is not configured');
  }

  const normalized = normalizeIndianMobile(number);
  if (!normalized) {
    throw new Error('A valid 10-digit Indian mobile number is required');
  }
  if (!message || !String(message).trim()) {
    throw new Error('SMS message is empty');
  }

  const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: {
      authorization: apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      route: process.env.FAST2SMS_ROUTE || 'q',
      message: String(message).trim(),
      numbers: normalized,
      flash: '0',
      sms_details: '1',
    }),
  });

  const raw = await response.text();
  let data;
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch (_err) {
    data = { raw };
  }

  if (!response.ok) {
    throw new Error(data.message || data.error || `Fast2SMS request failed (${response.status})`);
  }

  return { provider: 'Fast2SMS', recipient: normalized, response: data };
}

module.exports = { normalizeIndianMobile, sendFast2Sms };
