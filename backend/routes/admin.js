const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');
const { authMiddleware } = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Apply Auth Guard + Admin RBAC Guard to ALL routes in this file
router.use(authMiddleware);
router.use(adminMiddleware);

// =========================================================================
// 1. GET SYSTEM-WIDE ADMIN STATS: GET /api/admin/stats
// =========================================================================
router.get('/stats', async (req, res) => {
  try {
    const [usersRes, scansRes, reportsRes, keywordsRes] = await Promise.all([
      supabase.from('users').select('id', { count: 'exact' }),
      supabase.from('scan_history').select('id, risk_level', { count: 'exact' }),
      supabase.from('reports').select('id', { count: 'exact' }),
      supabase.from('suspicious_keywords').select('id', { count: 'exact' })
    ]);

    const totalUsers = usersRes.count || 0;
    const totalScans = scansRes.count || 0;
    const totalReports = reportsRes.count || 0;
    const totalKeywords = keywordsRes.count || 0;

    const highRiskThreats = scansRes.data?.filter(s => s.risk_level === 'HIGH').length || 0;

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalScans,
        totalReports,
        totalKeywords,
        highRiskThreats
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================================================================
// 2. GET ALL USERS: GET /api/admin/users
// =========================================================================
router.get('/users', async (req, res) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('id, name, email, role, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================================================================
// 3. GET ALL INCIDENT REPORTS: GET /api/admin/reports
// =========================================================================
router.get('/reports', async (req, res) => {
  try {
    const { data: reports, error } = await supabase
      .from('reports')
      .select('id, user_id, report_type, details, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, count: reports.length, reports });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================================================================
// 4. RESOLVE / DELETE REPORT: DELETE /api/admin/reports/:id
// =========================================================================
router.delete('/reports/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('reports').delete().eq('id', id);

    if (error) throw error;

    res.json({ success: true, message: 'Incident report resolved and removed.' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================================================================
// 5. GET SUSPICIOUS KEYWORDS: GET /api/admin/keywords
// =========================================================================
router.get('/keywords', async (req, res) => {
  try {
    const { data: keywords, error } = await supabase
      .from('suspicious_keywords')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, count: keywords.length, keywords });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================================================================
// 6. ADD NEW SUSPICIOUS KEYWORD: POST /api/admin/keywords
// =========================================================================
router.post('/keywords', async (req, res) => {
  try {
    const { keyword, points } = req.body;

    if (!keyword || typeof keyword !== 'string') {
      return res.status(400).json({ success: false, message: 'Please provide a valid keyword phrase.' });
    }

    const { data: newKeyword, error } = await supabase
      .from('suspicious_keywords')
      .insert([
        {
          keyword: keyword.toLowerCase().trim(),
          points: parseInt(points) || 20
        }
      ])
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({ success: false, message: 'This keyword already exists in the detection engine.' });
      }
      throw error;
    }

    res.status(201).json({
      success: true,
      message: 'New phishing keyword successfully added to active heuristic engine.',
      keyword: newKeyword
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =========================================================================
// 7. DELETE SUSPICIOUS KEYWORD: DELETE /api/admin/keywords/:id
// =========================================================================
router.delete('/keywords/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('suspicious_keywords').delete().eq('id', id);

    if (error) throw error;

    res.json({ success: true, message: 'Keyword deleted from detection engine.' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;