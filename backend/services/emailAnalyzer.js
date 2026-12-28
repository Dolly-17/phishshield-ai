const supabase = require('../supabaseClient');
const { analyzeUrlHeuristics } = require('./urlAnalyzer');

// Built-in Phishing Categories & Trigger Phrases
const PHISHING_DICTIONARY = [
  // Category 1: Urgency & Fear Triggers (High Severity)
  { phrase: 'account suspended', weight: 25, category: 'Account Security Threat' },
  { phrase: 'suspended within 24 hours', weight: 30, category: 'False Urgency' },
  { phrase: 'unauthorized login detected', weight: 25, category: 'Security Alert Impersonation' },
  { phrase: 'action required immediately', weight: 20, category: 'False Urgency' },
  { phrase: 'legal action will be taken', weight: 30, category: 'Intimidation Tactic' },
  { phrase: 'failure to respond will result', weight: 25, category: 'Intimidation Tactic' },
  
  // Category 2: Credential & Financial Harvesting (High Severity)
  { phrase: 'verify your account', weight: 20, category: 'Credential Harvesting' },
  { phrase: 'confirm your password', weight: 30, category: 'Credential Harvesting' },
  { phrase: 'update your billing information', weight: 25, category: 'Financial Harvesting' },
  { phrase: 'enter your credit card', weight: 30, category: 'Financial Harvesting' },
  { phrase: 'verify your identity', weight: 15, category: 'Identity Theft' },
  { phrase: 'one-time password', weight: 20, category: 'OTP Interception' },
  { phrase: 'enter your otp', weight: 25, category: 'OTP Interception' },
  { phrase: 'bank account has been locked', weight: 30, category: 'Financial Impersonation' },

  // Category 3: Fake Rewards & Lottery Scams (Medium-High Severity)
  { phrase: 'you have won', weight: 25, category: 'Prize/Lottery Scam' },
  { phrase: 'claim your lottery', weight: 30, category: 'Prize/Lottery Scam' },
  { phrase: 'crypto giveaway', weight: 25, category: 'Cryptocurrency Scam' },
  { phrase: 'exclusive free gift', weight: 20, category: 'Baiting Scam' },
  { phrase: 'transfer of funds', weight: 20, category: 'Wire Fraud' },
  { phrase: 'wire transfer', weight: 15, category: 'Wire Fraud' },

  // Category 4: Call to Action Traps (Medium Severity)
  { phrase: 'click the link below', weight: 15, category: 'Deceptive Link Prompt' },
  { phrase: 'click here to verify', weight: 20, category: 'Deceptive Link Prompt' },
  { phrase: 'download the attached invoice', weight: 25, category: 'Malware Distribution' },
  { phrase: 'open the attachment immediately', weight: 25, category: 'Malware Distribution' }
];

/**
 * Analyzes text/email body for phishing indicators, dynamic database keywords, and embedded URLs.
 */
async function analyzeEmailContent(rawText) {
  if (!rawText || typeof rawText !== 'string' || rawText.trim().length === 0) {
    return {
      isValid: false,
      riskScore: 0,
      riskLevel: 'SAFE',
      message: 'Empty email content provided.'
    };
  }

  const cleanText = rawText.toLowerCase();
  const detectedTriggers = [];
  let totalRiskScore = 0;

  // 1. Check against Built-In Phishing Dictionary
  for (const item of PHISHING_DICTIONARY) {
    if (cleanText.includes(item.phrase)) {
      totalRiskScore += item.weight;
      detectedTriggers.push({
        phrase: item.phrase,
        category: item.category,
        severity: item.weight >= 25 ? 'HIGH' : 'MEDIUM',
        riskPoints: item.weight
      });
    }
  }

  // 2. Fetch and Check Dynamic Keywords from Supabase Database
  try {
    const { data: dbKeywords } = await supabase
      .from('suspicious_keywords')
      .select('keyword, points');

    if (dbKeywords && dbKeywords.length > 0) {
      for (const kw of dbKeywords) {
        const kwText = kw.keyword.toLowerCase();
        // Avoid duplicate triggers if already caught by built-in dictionary
        const alreadyCaught = detectedTriggers.some(t => t.phrase === kwText);
        
        if (cleanText.includes(kwText) && !alreadyCaught) {
          const points = kw.points || 15;
          totalRiskScore += points;
          detectedTriggers.push({
            phrase: kw.keyword,
            category: 'Admin Flagged Keyword',
            severity: points >= 25 ? 'HIGH' : 'MEDIUM',
            riskPoints: points
          });
        }
      }
    }
  } catch (err) {
    console.error('Error fetching dynamic keywords from DB:', err.message);
  }

  // 3. Extract and Analyze Embedded URLs in Email Body
  const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}\/[^\s]*)/gi;
  const extractedUrls = rawText.match(urlRegex) || [];
  const embeddedUrlReports = [];

  for (const url of extractedUrls) {
    const urlReport = analyzeUrlHeuristics(url);
    embeddedUrlReports.push({
      url,
      riskScore: urlReport.riskScore,
      riskLevel: urlReport.riskLevel,
      findingsCount: urlReport.findingsCount
    });

    // If an embedded URL is high-risk, heavily increase the email's risk score
    if (urlReport.riskScore >= 50) {
      totalRiskScore += 35;
      detectedTriggers.push({
        phrase: `Dangerous link detected: ${url}`,
        category: 'Malicious Embedded Link',
        severity: 'HIGH',
        riskPoints: 35
      });
    }
  }

  // 4. Check for All-Caps Subject/Headers or Multiple Exclamation Marks (Panic Indicators)
  const exclamationCount = (rawText.match(/!/g) || []).length;
  if (exclamationCount >= 4) {
    totalRiskScore += 10;
    detectedTriggers.push({
      phrase: `${exclamationCount} exclamation marks detected`,
      category: 'Psychological Panic Pressure',
      severity: 'LOW',
      riskPoints: 10
    });
  }

  // Cap Risk Score between 0 and 100
  const finalRiskScore = Math.min(Math.max(totalRiskScore, 0), 100);

  // Determine Risk Level & Advice
  let riskLevel = 'SAFE';
  let recommendation = 'This email appears safe. Standard business or personal communication detected.';

  if (finalRiskScore >= 60) {
    riskLevel = 'HIGH';
    recommendation = 'HIGH PROBABILITY OF PHISHING: This message uses intense social engineering tactics to extract credentials or funds. DO NOT click any links, open attachments, or reply.';
  } else if (finalRiskScore >= 25) {
    riskLevel = 'MEDIUM';
    recommendation = 'SUSPICIOUS MESSAGE: Several manipulation or urgency patterns were detected. Verify the sender identity through an official external channel.';
  }

  return {
    isValid: true,
    scannedTextLength: rawText.length,
    riskScore: finalRiskScore,
    riskLevel,
    recommendation,
    triggersFoundCount: detectedTriggers.length,
    triggersFound: detectedTriggers,
    embeddedUrlsCount: extractedUrls.length,
    embeddedUrls: embeddedUrlReports
  };
}

module.exports = { analyzeEmailContent };