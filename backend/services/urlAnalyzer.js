/**
 * Heuristic URL Phishing Analysis Engine
 * Inspects URL structure for known malicious patterns and calculates a Risk Score (0 - 100).
 */

const SUSPICIOUS_TLDS = [
  '.xyz', '.top', '.buzz', '.club', '.work', '.click', 
  '.gq', '.tk', '.ml', '.cf', '.ga', '.rest', '.fit', '.icu'
];

const TARGET_BRANDS = [
  'paypal', 'google', 'netflix', 'microsoft', 'apple', 'amazon', 
  'facebook', 'instagram', 'whatsapp', 'chase', 'wellsfargo', 
  'bankofamerica', 'binance', 'coinbase', 'metamask', 'twitter'
];

const SUSPICIOUS_KEYWORDS = [
  'login', 'signin', 'verify', 'verification', 'account', 'banking', 
  'secure', 'security', 'update', 'wallet', 'confirm', 'suspend', 
  'billing', 'authenticate', 're-verify', 'recover', 'free-gift'
];

function analyzeUrlHeuristics(rawUrl) {
  const findings = [];
  let riskScore = 0;

  // 1. Clean and normalize input URL
  let targetUrl = rawUrl.trim();
  if (!/^https?:\/\//i.test(targetUrl)) {
    targetUrl = 'http://' + targetUrl; // Default to http for parsing if missing
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(targetUrl);
  } catch (err) {
    return {
      isValidUrl: false,
      riskScore: 100,
      riskLevel: 'HIGH',
      findings: ['Invalid URL format or malformed structure.'],
      recommendation: 'Do not visit. This URL structure is corrupted or invalid.'
    };
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const pathname = parsedUrl.pathname.toLowerCase();
  const fullUrl = parsedUrl.href.toLowerCase();

  // Rule 1: Protocol Check (Insecure HTTP)
  if (parsedUrl.protocol === 'http:') {
    riskScore += 15;
    findings.push({
      rule: 'Insecure Protocol (HTTP)',
      severity: 'MEDIUM',
      message: 'The website does not use SSL/HTTPS encryption. Any submitted data can be intercepted.'
    });
  }

  // Rule 2: IP Address in Hostname (e.g., http://192.168.1.1/login)
  const isIpAddress = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
  if (isIpAddress) {
    riskScore += 30;
    findings.push({
      rule: 'IP Address as Hostname',
      severity: 'HIGH',
      message: 'The URL uses a raw IP address instead of a registered domain name, a common phishing tactic.'
    });
  }

  // Rule 3: '@' Symbol in URL (URL Obfuscation)
  if (rawUrl.includes('@')) {
    riskScore += 25;
    findings.push({
      rule: 'URL Obfuscation (@ Symbol)',
      severity: 'HIGH',
      message: 'The URL contains an "@" symbol. Browsers often ignore text before "@", disguising the true destination.'
    });
  }

  // Rule 4: Suspicious or Free TLDs
  const hasSuspiciousTld = SUSPICIOUS_TLDS.some(tld => hostname.endsWith(tld));
  if (hasSuspiciousTld) {
    riskScore += 20;
    findings.push({
      rule: 'High-Risk TLD',
      severity: 'MEDIUM',
      message: 'The domain uses an extension frequently associated with spam and low-cost phishing campaigns.'
    });
  }

  // Rule 5: Brand Spoofing / Impersonation
  for (const brand of TARGET_BRANDS) {
    // Check if brand is in the URL, but the site is NOT the official domain
    if (fullUrl.includes(brand)) {
      const isOfficialDomain = hostname === `${brand}.com` || 
                               hostname.endsWith(`.${brand}.com`) || 
                               hostname === `${brand}.org` ||
                               hostname.endsWith(`.${brand}.org`);
      
      if (!isOfficialDomain) {
        riskScore += 30;
        findings.push({
          rule: 'Brand Impersonation',
          severity: 'HIGH',
          message: `The URL mentions "${brand}" but is not hosted on the official ${brand}.com domain.`
        });
        break;
      }
    }
  }

  // Rule 6: Excessive Hyphens in Domain
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    riskScore += 15;
    findings.push({
      rule: 'Excessive Hyphens in Domain',
      severity: 'MEDIUM',
      message: `The domain contains ${hyphenCount} hyphens, often used to create deceptive copycat domains.`
    });
  }

  // Rule 7: Excessive Subdomains (Deeply nested dots)
  const dotCount = (hostname.match(/\./g) || []).length;
  if (dotCount >= 4) {
    riskScore += 15;
    findings.push({
      rule: 'Excessive Subdomains',
      severity: 'MEDIUM',
      message: 'The domain has multiple nested subdomains, frequently used to obscure the legitimate root host.'
    });
  }

  // Rule 8: Suspicious Path Keywords
  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter(kw => pathname.includes(kw) || parsedUrl.search.includes(kw));
  if (matchedKeywords.length > 0) {
    riskScore += Math.min(matchedKeywords.length * 10, 20);
    findings.push({
      rule: 'Credential Harvesting Keywords',
      severity: 'MEDIUM',
      message: `Suspicious action keywords found in URL path/parameters: ${matchedKeywords.join(', ')}`
    });
  }

  // Rule 9: Excessive URL Length
  if (rawUrl.length > 75) {
    riskScore += 10;
    findings.push({
      rule: 'Abnormal URL Length',
      severity: 'LOW',
      message: `URL length is ${rawUrl.length} characters. Long URLs are often used to hide the true destination on mobile screens.`
    });
  }

  // Rule 10: Double Slash in Path (`//`)
  if (pathname.includes('//')) {
    riskScore += 15;
    findings.push({
      rule: 'Open Redirect Pattern',
      severity: 'MEDIUM',
      message: 'URL contains consecutive slashes in the path, often used for unvalidated open redirects.'
    });
  }

  // Cap risk score between 0 and 100
  riskScore = Math.min(Math.max(riskScore, 0), 100);

  // Determine Overall Risk Level & Recommendation
  let riskLevel = 'SAFE';
  let recommendation = 'This URL displays typical benign characteristics. Safe to proceed with normal caution.';

  if (riskScore >= 60) {
    riskLevel = 'HIGH';
    recommendation = 'DANGER: Strong indicators of a phishing or fraudulent website. Do NOT enter passwords or personal information.';
  } else if (riskScore >= 25) {
    riskLevel = 'MEDIUM';
    recommendation = 'SUSPICIOUS: Several deceptive indicators detected. Exercise extreme caution before clicking or providing credentials.';
  }

  return {
    isValidUrl: true,
    scannedUrl: rawUrl,
    parsedHostname: hostname,
    riskScore,
    riskLevel,
    findingsCount: findings.length,
    findings,
    recommendation
  };
}

module.exports = { analyzeUrlHeuristics };