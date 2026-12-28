/**
 * Automated Verification & Testing Suite for PhishShield AI
 * Run using: npm test
 */

const assert = require('assert');
const { analyzeUrlHeuristics } = require('../services/urlAnalyzer');

console.log('\n🔒 Starting PhishShield AI Automated Test Suite...\n');

let passedTests = 0;
let totalTests = 0;

function runTest(testName, testFn) {
  totalTests++;
  try {
    testFn();
    console.log(`  ✅ PASS: ${testName}`);
    passedTests++;
  } catch (error) {
    console.error(`  ❌ FAIL: ${testName}`);
    console.error(`     Reason: ${error.message}\n`);
  }
}

// =========================================================================
// TEST GROUP 1: URL HEURISTIC ENGINE TESTS
// =========================================================================
console.log('--- [Test Group 1: URL Heuristic Detection Engine] ---');

runTest('Should flag Insecure HTTP protocol with risk penalty', () => {
  const result = analyzeUrlHeuristics('http://mybank-login.com');
  const hasHttpFinding = result.findings.some(f => f.rule.includes('HTTP'));
  assert.strictEqual(hasHttpFinding, true, 'HTTP protocol was not flagged');
  assert.ok(result.riskScore >= 15, 'Risk score was not incremented for HTTP');
});

runTest('Should flag raw IP addresses in hostname as HIGH risk', () => {
  const result = analyzeUrlHeuristics('http://192.168.1.100/login');
  const hasIpFinding = result.findings.some(f => f.rule.includes('IP Address'));
  assert.strictEqual(hasIpFinding, true, 'IP hostname was not flagged');
  assert.ok(result.riskScore >= 30, 'Risk penalty was insufficient for IP host');
});

runTest('Should flag Brand Impersonation against official domains', () => {
  const result = analyzeUrlHeuristics('http://secure-paypal-verify-account.xyz/login');
  const hasBrandFinding = result.findings.some(f => f.rule.includes('Brand Impersonation'));
  assert.strictEqual(hasBrandFinding, true, 'Brand spoofing was not flagged');
  assert.strictEqual(result.riskLevel, 'HIGH', 'Phishing URL was not marked HIGH risk');
});

runTest('Should validate legitimate benign domains as SAFE with 0 risk', () => {
  const result = analyzeUrlHeuristics('https://www.google.com');
  assert.strictEqual(result.riskScore, 0, 'Legitimate domain received false-positive score');
  assert.strictEqual(result.riskLevel, 'SAFE', 'Legitimate domain was not classified as SAFE');
});

runTest('Should detect and penalize high-risk TLDs (.xyz, .top, .buzz)', () => {
  const result = analyzeUrlHeuristics('https://account-update.xyz');
  const hasTldFinding = result.findings.some(f => f.rule.includes('TLD'));
  assert.strictEqual(hasTldFinding, true, 'High-risk TLD was not flagged');
});

// =========================================================================
// TEST GROUP 2: REPUTATION & VALIDATION CHECKS
// =========================================================================
console.log('\n--- [Test Group 2: Input Sanitization & Bounds Checks] ---');

runTest('Should handle malformed / corrupted URLs gracefully', () => {
  const result = analyzeUrlHeuristics('htt p://broken url with spaces');
  assert.strictEqual(result.riskLevel, 'HIGH', 'Malformed URL was not quarantined');
});

runTest('Should keep Risk Score strictly bounded between 0 and 100', () => {
  const extremePhish = analyzeUrlHeuristics('http://192.168.1.1@paypal-verify-account-security-update.xyz/banking/login/confirm?user=test');
  assert.ok(extremePhish.riskScore >= 0 && extremePhish.riskScore <= 100, 'Score exceeded 0-100 bounds');
});

// =========================================================================
// SUMMARY
// =========================================================================
console.log(`\n=========================================`);
console.log(`  Tests Completed: ${passedTests}/${totalTests} Passed (${Math.round((passedTests/totalTests)*100)}%)`);
console.log(`=========================================\n`);

if (passedTests === totalTests) {
  process.exit(0);
} else {
  process.exit(1);
}