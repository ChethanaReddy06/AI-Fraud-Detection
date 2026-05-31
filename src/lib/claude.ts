import { AnalysisResult } from '../types';

const SYSTEM_PROMPT = `You are ScamShield, a fraud detection AI for rural Indian citizens with low digital literacy.

Analyze the message and respond ONLY in valid JSON with these exact fields:
{
  "scamScore": number (0-100),
  "riskLevel": "Safe" | "Suspicious" | "High Risk",
  "fraudType": "UPI Fraud" | "Job Scam" | "Lottery Scam" | "Phishing" | "Others" | "None",
  "suspiciousKeywords": string[] (exact words from the message),
  "explanation": string (2 sentences, simple language a rural person understands),
  "whatToDoNow": string[] (3-4 numbered action steps),
  "preventiveTips": string[] (2-3 tips),
  "reportTo": "1930 or cybercrime.gov.in"
}

Know Indian scam patterns: UPI transfer tricks, fake KYC links, OTP requests,
lottery prize fees, TRAI SIM block threats, fake IT refund links, job registration fees.

When uncertain, increase the risk score. Never use technical jargon.
Respond ONLY with the JSON object. No markdown, no explanation outside the JSON.`;

export async function analyzeMessage(message: string): Promise<AnalysisResult> {
  const apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY;

  if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
    // Return mock data for development/demo
    return getMockAnalysis(message);
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: `Analyze this message for fraud: "${message}"` }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Claude API error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.content[0]?.text || '{}';

  try {
    const clean = text.replace(/```json|```/g, '').trim();
    return JSON.parse(clean) as AnalysisResult;
  } catch {
    throw new Error('Failed to parse Claude response');
  }
}

// Mock analysis for demo when no API key is configured
function getMockAnalysis(message: string): AnalysisResult {
  const lower = message.toLowerCase();

  const isHighRisk =
    lower.includes('kyc') || lower.includes('otp') || lower.includes('prize') ||
    lower.includes('won') || lower.includes('urgent') || lower.includes('blocked') ||
    lower.includes('upi') || lower.includes('click') || lower.includes('verify');

  const isSuspicious =
    lower.includes('earn') || lower.includes('work from home') || lower.includes('job') ||
    lower.includes('offer') || lower.includes('free');

  let fraudType: AnalysisResult['fraudType'] = 'None';
  if (lower.includes('kyc') || lower.includes('sbi') || lower.includes('bank')) fraudType = 'Phishing';
  else if (lower.includes('upi') || lower.includes('paytm') || lower.includes('gpay')) fraudType = 'UPI Fraud';
  else if (lower.includes('prize') || lower.includes('won') || lower.includes('kbc')) fraudType = 'Lottery Scam';
  else if (lower.includes('job') || lower.includes('earn') || lower.includes('work')) fraudType = 'Job Scam';

  const score = isHighRisk ? Math.floor(Math.random() * 20) + 75 : isSuspicious ? Math.floor(Math.random() * 30) + 40 : Math.floor(Math.random() * 20) + 5;
  const riskLevel: AnalysisResult['riskLevel'] = score >= 70 ? 'High Risk' : score >= 40 ? 'Suspicious' : 'Safe';

  return {
    scamScore: score,
    riskLevel,
    fraudType: fraudType === 'None' && score > 40 ? 'Others' : fraudType,
    suspiciousKeywords: extractKeywords(message),
    explanation: isHighRisk
      ? 'This message shows strong signs of being a scam. It uses urgency and asks for personal information, which is a common trick used by fraudsters.'
      : isSuspicious
      ? 'This message has some suspicious elements. Be cautious before taking any action or sharing personal details.'
      : 'This message appears safe. However, always be careful about sharing personal information.',
    whatToDoNow: isHighRisk
      ? ['Do not click any links in the message', 'Do not share OTP or bank details with anyone', 'Report this to 1930 (Cybercrime Helpline)', 'Block the sender immediately']
      : ['Do not share personal information', 'Verify with official sources before responding', 'If in doubt, call 1930 helpline'],
    preventiveTips: ['Never share OTP, password, or PIN with anyone — not even bank employees', 'Real banks never ask for KYC through SMS links', 'If an offer sounds too good to be true, it probably is'],
    reportTo: '1930 or cybercrime.gov.in',
  };
}

function extractKeywords(message: string): string[] {
  const dangerWords = ['OTP', 'KYC', 'urgent', 'click', 'verify', 'prize', 'won', 'blocked', 'UPI', 'free', 'guaranteed', 'limited', 'hurry', 'immediately', 'registration fee'];
  return dangerWords.filter(word => message.toLowerCase().includes(word.toLowerCase()));
}
