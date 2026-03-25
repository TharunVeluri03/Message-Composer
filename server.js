const http = require('http');
const fs = require('fs/promises');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

const PORT = Number(process.env.PORT || 3838);
const HOST = process.env.HOST || '127.0.0.1';
const htmlPath = path.join(__dirname, 'whatsapp-tool.html');
const appleScriptPath = path.join(__dirname, 'imessage-compose.applescript');

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

function sendHtml(res, html) {
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(html);
}

function collectRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error('Request body too large.'));
        req.destroy();
      }
    });

    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function normalizePhoneNumber(value) {
  let cleaned = String(value || '').trim().replace(/[^\d+]/g, '');
  if (cleaned.startsWith('00')) cleaned = '+' + cleaned.slice(2);
  if (cleaned.startsWith('0')) cleaned = '+44' + cleaned.slice(1);
  if (!cleaned.startsWith('+')) cleaned = '+' + cleaned.replace(/\+/g, '');
  return cleaned;
}

function buildFriendlyError(error) {
  const combined = `${error.stderr || ''} ${error.stdout || ''} ${error.message || ''}`;

  if (combined.includes('not allowed to send keystrokes')) {
    return 'Grant Accessibility access to Terminal in System Settings > Privacy & Security > Accessibility, then try iMessage again.';
  }

  if (combined.includes('Not authorized to send Apple events')) {
    return 'Allow Terminal to control Messages in System Settings > Privacy & Security > Automation, then try again.';
  }

  if (combined.includes("Application isn't running")) {
    return 'Messages needs to be available on this Mac before iMessage auto-paste can run.';
  }

  return 'The iMessage helper hit a macOS automation error, so the browser used the manual paste fallback.';
}

async function handleIMessage(req, res) {
  let payload;

  try {
    const rawBody = await collectRequestBody(req);
    payload = JSON.parse(rawBody || '{}');
  } catch (error) {
    sendJson(res, 400, { ok: false, error: 'The helper expected valid JSON.' });
    return;
  }

  const phone = normalizePhoneNumber(payload.phone);
  const message = String(payload.message || '').trim();

  if (!phone) {
    sendJson(res, 400, { ok: false, error: 'A phone number is required.' });
    return;
  }

  if (!message) {
    sendJson(res, 400, { ok: false, error: 'A message is required.' });
    return;
  }

  try {
    await execFileAsync('osascript', [appleScriptPath, phone, message], {
      maxBuffer: 1024 * 1024
    });

    sendJson(res, 200, { ok: true });
  } catch (error) {
    sendJson(res, 500, {
      ok: false,
      error: buildFriendlyError(error)
    });
  }
}

const server = http.createServer(async (req, res) => {
  if (!req.url) {
    sendJson(res, 400, { ok: false, error: 'Missing request URL.' });
    return;
  }

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  if (req.method === 'GET' && (req.url === '/' || req.url === '/whatsapp-tool.html')) {
    try {
      const html = await fs.readFile(htmlPath, 'utf8');
      sendHtml(res, html);
    } catch (error) {
      sendJson(res, 500, { ok: false, error: 'Could not read the HTML tool.' });
    }
    return;
  }

  if (req.method === 'GET' && req.url === '/api/health') {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === 'POST' && req.url === '/api/imessage') {
    await handleIMessage(req, res);
    return;
  }

  sendJson(res, 404, { ok: false, error: 'Not found.' });
});

server.listen(PORT, HOST, () => {
  console.log(`Message helper running at http://${HOST}:${PORT}`);
});
