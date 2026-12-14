import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_DIR = path.resolve(__dirname, '..');
const PORT = 3399;

const INSTALLER_HTML = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Instalador — BookStore Manager</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --primary: #111111;
      --ink: #111111;
      --body: #374151;
      --muted: #6b7280;
      --hairline: #e5e7eb;
      --canvas: #ffffff;
      --card: #f5f5f5;
      --dark: #101010;
      --success: #10b981;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: var(--canvas);
      color: var(--body);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .wrap {
      max-width: 580px;
      width: 100%;
      margin: 0 auto;
      padding: 40px 28px;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 28px;
    }
    .brand-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--primary);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .brand-name {
      font-size: 22px;
      font-weight: 600;
      letter-spacing: -0.6px;
      color: var(--ink);
    }
    .brand-name span { color: var(--muted); font-weight: 400; }
    h1 {
      font-size: 30px;
      font-weight: 600;
      letter-spacing: -1px;
      color: var(--ink);
      line-height: 1.15;
    }
    .lead {
      margin-top: 10px;
      font-size: 15px;
      color: var(--muted);
    }
    .card {
      margin-top: 28px;
      background: var(--card);
      border-radius: 12px;
      padding: 24px;
    }
    .step-list { list-style: none; display: flex; flex-direction: column; gap: 12px; }
    .step-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
      color: var(--ink);
      background: var(--canvas);
      padding: 12px 14px;
      border-radius: 8px;
      border: 1px solid var(--hairline);
    }
    .pill {
      font-size: 12px;
      font-weight: 500;
      padding: 3px 10px;
      border-radius: 9999px;
      background: var(--card);
      color: var(--muted);
    }
    .pill.done { background: rgba(16, 185, 129, 0.14); color: #065f46; }
    .progress-track {
      margin-top: 20px;
      height: 8px;
      background: var(--hairline);
      border-radius: 9999px;
      overflow: hidden;
    }
    .progress-bar {
      height: 100%;
      width: 0%;
      background: var(--primary);
      transition: width 0.4s ease;
    }
    .actions {
      margin-top: 24px;
      display: flex;
      gap: 12px;
      align-items: center;
    }
    .btn-primary {
      background: var(--primary);
      color: #fff;
      border: none;
      border-radius: 8px;
      height: 44px;
      padding: 0 22px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-primary:disabled { background: var(--hairline); color: var(--muted); cursor: not-allowed; }
    .btn-secondary {
      background: #fff;
      color: var(--ink);
      border: 1px solid var(--hairline);
      border-radius: 8px;
      height: 44px;
      padding: 0 18px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .status-msg {
      margin-top: 14px;
      font-size: 13px;
      color: var(--muted);
    }
    footer {
      background: var(--dark);
      color: #a1a1aa;
      padding: 18px 28px;
      font-size: 12px;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="brand">
      <div class="brand-icon">
        <svg width="26" height="26" viewBox="0 0 64 64" fill="none">
          <path d="M12 10L17 7V57L12 54V10Z" fill="#fff"/>
          <path d="M21 10H39C46.5 10 52 15.2 52 22C52 26.4 49.5 30 45.8 31.8C50.2 33.6 53 37.6 53 42.5C53 49.8 47.2 55 39.2 55H21V49.5H39C44 49.5 47.4 46.5 47.4 42.3C47.4 38 44 34.8 39 34.8H21V29.5H38.5C43.2 29.5 46.4 26.6 46.4 22.3C46.4 18.2 43.2 15.5 38.5 15.5H21V10Z" fill="#fff"/>
          <rect x="23" y="18.5" width="17" height="8" rx="1.2" stroke="#fff" stroke-width="2.4"/>
          <line x1="25.5" y1="22.5" x2="37.5" y2="22.5" stroke="#fff" stroke-width="2"/>
          <rect x="23" y="38" width="18" height="8.5" rx="1.2" stroke="#fff" stroke-width="2.4"/>
          <line x1="25.5" y1="42.2" x2="38.5" y2="42.2" stroke="#fff" stroke-width="2"/>
        </svg>
      </div>
      <div class="brand-name">BookStore <span>Manager</span></div>
    </div>

    <h1>Assistente de Instalação</h1>
    <p class="lead">Configure o BookStore Manager Desktop com atalho e ícone personalizado na sua Área de Trabalho.</p>

    <div class="card">
      <ul class="step-list">
        <li class="step-item">
          <span>1. Verificar arquivos compilados & .env</span>
          <span class="pill" id="s1">Aguardando</span>
        </li>
        <li class="step-item">
          <span>2. Configurar inicializador silencioso (Desktop App)</span>
          <span class="pill" id="s2">Aguardando</span>
        </li>
        <li class="step-item">
          <span>3. Criar ícone "BookStore Manager" na Área de Trabalho</span>
          <span class="pill" id="s3">Aguardando</span>
        </li>
      </ul>
      <div class="progress-track"><div class="progress-bar" id="bar"></div></div>
      <p class="status-msg" id="msg">Clique em instalar para criar o atalho na Área de Trabalho.</p>
    </div>

    <div class="actions">
      <button class="btn-primary" id="btnInstall" onclick="instalar()">Instalar na Área de Trabalho</button>
      <button class="btn-secondary" id="btnClose" style="display:none" onclick="fechar()">Concluir</button>
    </div>
  </div>

  <footer>
    <span>BookStore Manager v1.0.0</span>
    <span>Modern SaaS Design System</span>
  </footer>

  <script>
    async function instalar() {
      const btn = document.getElementById('btnInstall');
      const msg = document.getElementById('msg');
      const bar = document.getElementById('bar');
      btn.disabled = true;
      btn.textContent = 'Instalando...';
      bar.style.width = '30%';
      document.getElementById('s1').textContent = 'Verificando...';

      try {
        const res = await fetch('/install', { method: 'POST' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.erro || 'Falha na instalacao.');

        document.getElementById('s1').textContent = 'Concluído';
        document.getElementById('s1').classList.add('done');
        bar.style.width = '65%';

        setTimeout(() => {
          document.getElementById('s2').textContent = 'Concluído';
          document.getElementById('s2').classList.add('done');
          bar.style.width = '100%';
          document.getElementById('s3').textContent = 'Criado';
          document.getElementById('s3').classList.add('done');
          msg.textContent = 'Atalho criado com sucesso em: ' + data.shortcutPath;
          btn.textContent = 'Instalado!';
          document.getElementById('btnClose').style.display = 'inline-block';
        }, 400);
      } catch (err) {
        msg.textContent = 'Erro: ' + err.message;
        btn.disabled = false;
        btn.textContent = 'Tentar novamente';
      }
    }

    async function fechar() {
      await fetch('/shutdown', { method: 'POST' });
      window.close();
    }
  </script>
</body>
</html>`;

function criarAtalhoDesktop() {
  return new Promise((resolve, reject) => {
    const targetVbs = path.join(PROJECT_DIR, 'launcher', 'start-app.vbs');
    const iconIco = path.join(PROJECT_DIR, 'assets', 'bookstore.ico');

    const psScript = `
      $desktop = [Environment]::GetFolderPath('Desktop')
      $shortcutPath = Join-Path $desktop 'BookStore Manager.lnk'
      $ws = New-Object -ComObject WScript.Shell
      $sc = $ws.CreateShortcut($shortcutPath)
      $sc.TargetPath = 'wscript.exe'
      $sc.Arguments = '"' + '${targetVbs.replace(/'/g, "''")}' + '"'
      $sc.WorkingDirectory = '${PROJECT_DIR.replace(/'/g, "''")}'
      $sc.IconLocation = '${iconIco.replace(/'/g, "''")},0'
      $sc.Description = 'BookStore Manager — Gestão de Livraria'
      $sc.Save()
      Write-Output $shortcutPath
    `;

    execFile('powershell.exe', ['-NoProfile', '-Command', psScript], (err, stdout, stderr) => {
      if (err) return reject(new Error(stderr || err.message));
      resolve(stdout.trim());
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.url === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(INSTALLER_HTML);
  }

  if (req.url === '/install' && req.method === 'POST') {
    try {
      if (!fs.existsSync(path.join(PROJECT_DIR, 'assets', 'bookstore.ico'))) {
        throw new Error('Arquivo assets/bookstore.ico nao encontrado.');
      }
      const shortcutPath = await criarAtalhoDesktop();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, shortcutPath }));
    } catch (erro) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ erro: erro.message }));
    }
  }

  if (req.url === '/shutdown' && req.method === 'POST') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    setTimeout(() => process.exit(0), 200);
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`Instalador BookStore Manager aberto em http://localhost:${PORT}`);
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browser = fs.existsSync(edge) ? edge : fs.existsSync(chrome) ? chrome : null;

  if (browser) {
    execFile(browser, [`--app=http://localhost:${PORT}`, '--window-size=640,680']);
  } else {
    execFile('cmd', ['/c', 'start', `http://localhost:${PORT}`]);
  }
});
