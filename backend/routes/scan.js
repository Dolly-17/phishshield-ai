const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');
const { authMiddleware, optionalAuth } = require('../middleware/authMiddleware');
const { analyzeUrlHeuristics } = require('../services/urlAnalyzer');
const { checkVirusTotal } = require('../services/virusTotal');
const { analyzeEmailContent } = require('../services/emailAnalyzer');

// =========================================================================
// 1. SCAN URL & AUTO-SAVE: POST /api/scan/url
// =========================================================================
router.post('/url', optionalAuth, async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid URL string to scan.'
      });
    }

    // Run Heuristics & VirusTotal Intelligence
    const heuristicReport = analyzeUrlHeuristics(url);
    const virusTotalReport = await checkVirusTotal(url);

    let finalRiskScore = heuristicReport.riskScore;

    if (virusTotalReport.maliciousCount > 0) {
      const vtPenalty = Math.min(virusTotalReport.maliciousCount * 25, 70);
      finalRiskScore = Math.max(finalRiskScore, vtPenalty + 20);
    } else if (virusTotalReport.suspiciousCount > 0) {
      finalRiskScore = Math.max(finalRiskScore, 45);
    }

    finalRiskScore = Math.min(Math.max(finalRiskScore, 0), 100);

    let finalRiskLevel = 'SAFE';
    let finalRecommendation = 'This URL is considered safe. No significant threats detected.';

    if (finalRiskScore >= 60 || virusTotalReport.maliciousCount >= 2) {
      finalRiskLevel = 'HIGH';
      finalRecommendation = 'DANGER: Confirmed malicious or high-probability phishing site. Avoid visiting or sharing credentials.';
    } else if (finalRiskScore >= 25 || virusTotalReport.suspiciousCount > 0) {
      finalRiskLevel = 'MEDIUM';
      finalRecommendation = 'WARNING: Suspicious indicators found. Exercise extreme caution.';
    }

    const scanData = {
      scannedUrl: url,
      riskScore: finalRiskScore,
      riskLevel: finalRiskLevel,
      recommendation: finalRecommendation,
      heuristics: {
        score: heuristicReport.riskScore,
        findingsCount: heuristicReport.findingsCount,
        findings: heuristicReport.findings
      },
      virusTotal: {
        status: virusTotalReport.status,
        maliciousCount: virusTotalReport.maliciousCount,
        suspiciousCount: virusTotalReport.suspiciousCount,
        harmlessCount: virusTotalReport.harmlessCount,
        totalEngines: virusTotalReport.totalEngines,
        flaggedBy: virusTotalReport.vendorsFlagged
      },
      scannedAt: new Date().toISOString()
    };

    // If user is authenticated, save record to Supabase database
    if (req.user && req.user.id) {
      await supabase.from('scan_history').insert([
        {
          user_id: req.user.id,
          scan_type: 'URL',
          content: url,
          risk_score: finalRiskScore,
          risk_level: finalRiskLevel,
          result: scanData
        }
      ]);
    }

    res.json({
      success: true,
      data: scanData
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================================================================
// 2. SCAN EMAIL & AUTO-SAVE: POST /api/scan/email
// =========================================================================
router.post('/email', optionalAuth, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || typeof content !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please provide email or message content to scan.'
      });
    }

    const emailReport = await analyzeEmailContent(content);

    const scanData = {
      ...emailReport,
      scannedAt: new Date().toISOString()
    };

    // If user is authenticated, save record to Supabase database
    if (req.user && req.user.id) {
      await supabase.from('scan_history').insert([
        {
          user_id: req.user.id,
          scan_type: 'EMAIL',
          content: content.substring(0, 500), // Store up to first 500 characters
          risk_score: emailReport.riskScore,
          risk_level: emailReport.riskLevel,
          result: scanData
        }
      ]);
    }

    res.json({
      success: true,
      data: scanData
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================================================================
// 3. GET USER SCAN HISTORY: GET /api/scan/history (Protected)
// =========================================================================
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { data: history, error } = await supabase
      .from('scan_history')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      count: history.length,
      history
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================================================================
// 4. GET USER DASHBOARD STATS: GET /api/scan/stats (Protected)
// =========================================================================
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const { data: scans, error } = await supabase
      .from('scan_history')
      .select('scan_type, risk_level, risk_score')
      .eq('user_id', req.user.id);

    if (error) throw error;

    const totalScans = scans.length;
    const safeCount = scans.filter(s => s.risk_level === 'SAFE').length;
    const mediumCount = scans.filter(s => s.risk_level === 'MEDIUM').length;
    const highRiskCount = scans.filter(s => s.risk_level === 'HIGH').length;

    const urlScansCount = scans.filter(s => s.scan_type === 'URL').length;
    const emailScansCount = scans.filter(s => s.scan_type === 'EMAIL').length;

    const avgRiskScore = totalScans > 0 
      ? Math.round(scans.reduce((acc, curr) => acc + curr.risk_score, 0) / totalScans) 
      : 0;

    res.json({
      success: true,
      stats: {
        totalScans,
        safeCount,
        mediumCount,
        highRiskCount,
        urlScansCount,
        emailScansCount,
        avgRiskScore
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================================================================
// 5. SUBMIT THREAT REPORT: POST /api/scan/report (Protected)
// =========================================================================
router.post('/report', authMiddleware, async (req, res) => {
  try {
    const { report_type, details } = req.body;

    if (!report_type || !details) {
      return res.status(400).json({
        success: false,
        message: 'Please provide report_type (e.g. Phishing URL, Scam Email) and details.'
      });
    }

    const { data: newReport, error } = await supabase
      .from('reports')
      .insert([
        {
          user_id: req.user.id,
          report_type,
          details
        }
      ])
      .select('*')
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Threat report submitted successfully! Thank you for keeping the web safe.',
      report: newReport
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================================================================
// 6. DELETE SCAN HISTORY ITEM: DELETE /api/scan/history/:id (Protected)
// =========================================================================
router.delete('/history/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('scan_history')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Scan history item deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;