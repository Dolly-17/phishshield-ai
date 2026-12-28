const axios = require('axios');

/**
 * VirusTotal API v3 Client
 * Encodes URL to base64 and queries 70+ global security engines.
 */
async function checkVirusTotal(urlToScan) {
  const apiKey = process.env.VIRUSTOTAL_API_KEY;

  // Fallback if no API key is provided
  if (!apiKey || apiKey === 'paste_your_virustotal_api_key_here') {
    return {
      status: 'SKIPPED',
      message: 'VirusTotal API key not configured. Using Heuristic scan only.',
      maliciousCount: 0,
      suspiciousCount: 0,
      harmlessCount: 0,
      totalEngines: 0,
      vendorsFlagged: []
    };
  }

  try {
    // VirusTotal v3 requires URLs to be encoded in URL-safe base64 (without trailing '=')
    const urlId = Buffer.from(urlToScan)
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    const response = await axios.get(
      `https://www.virustotal.com/api/v3/urls/${urlId}`,
      {
        headers: {
          'x-apikey': apiKey
        },
        timeout: 8000 // 8 second timeout
      }
    );

    const attributes = response.data?.data?.attributes;
    const stats = attributes?.last_analysis_stats || {};
    const results = attributes?.last_analysis_results || {};

    // Collect names of vendors that flagged this site as malicious
    const vendorsFlagged = [];
    for (const [vendor, data] of Object.entries(results)) {
      if (data.category === 'malicious' || data.category === 'suspicious') {
        vendorsFlagged.push({
          vendor,
          category: data.category,
          result: data.result || 'phishing/malware'
        });
      }
    }

    return {
      status: 'SUCCESS',
      maliciousCount: stats.malicious || 0,
      suspiciousCount: stats.suspicious || 0,
      harmlessCount: stats.harmless || 0,
      undetectedCount: stats.undetected || 0,
      totalEngines: (stats.malicious || 0) + (stats.suspicious || 0) + (stats.harmless || 0) + (stats.undetected || 0),
      vendorsFlagged
    };

  } catch (error) {
    // If the URL has never been scanned by VirusTotal before, it returns 404
    if (error.response && error.response.status === 404) {
      return {
        status: 'NOT_FOUND',
        message: 'URL is new and not yet indexed in VirusTotal database.',
        maliciousCount: 0,
        suspiciousCount: 0,
        harmlessCount: 0,
        totalEngines: 0,
        vendorsFlagged: []
      };
    }

    return {
      status: 'ERROR',
      message: error.message || 'Failed to connect to VirusTotal API',
      maliciousCount: 0,
      suspiciousCount: 0,
      harmlessCount: 0,
      totalEngines: 0,
      vendorsFlagged: []
    };
  }
}

module.exports = { checkVirusTotal };