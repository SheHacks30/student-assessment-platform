const labDocument = ({ title, testId, environment }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Sunrise Secure Lab · ${testId}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    padding: 32px;
    background: #faf4e9;
    color: #2b1b14;
    font: 14px/1.6 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
  .frame { max-width: 980px; margin: 0 auto; border: 1px solid #eadfcc; border-radius: 14px; overflow: hidden; background: #ffffff; box-shadow: 0 1px 2px rgba(12, 48, 55, .04); }
  header { display: flex; justify-content: space-between; gap: 16px; padding: 14px 18px; border-bottom: 1px solid #eadfcc; background: #ffffff; }
  header strong { color: #a62f1e; letter-spacing: .04em; }
  header span { color: #9a887b; font-size: 12px; }
  .body { padding: 24px; }
  h1 { margin: 0 0 8px; font: 600 28px/1.2 'Manrope', 'Inter', system-ui, sans-serif; letter-spacing: -.02em; color: #2b1b14; }
  p { margin: 0 0 20px; color: #77655a; }
  .terminal { border: 1px solid #ddccb6; border-radius: 10px; background: #2b1b14; overflow: hidden; }
  .terminal-bar { padding: 9px 12px; border-bottom: 1px solid #55433a; background: #55433a; color: #ddccb6; font-size: 11px; }
  .terminal-body { min-height: 260px; padding: 18px; color: #d8c6b1; }
  .prompt { color: #d9952b; }
  .muted { color: #c9beb2; }
  input { width: 100%; margin-top: 8px; padding: 10px 12px; border: 1px solid #77655a; border-radius: 7px; background: #2b1b14; color: #ffffff; font: inherit; }
  input::placeholder { color: #9a887b; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
  .chips span { padding: 5px 8px; border: 1px solid #eadfcc; border-radius: 5px; background: #faf4e9; color: #77655a; font-size: 11px; }
  .note { margin-top: 18px; padding: 12px 14px; border: 1px solid #f2d8aa; border-radius: 8px; background: #fbf2de; color: #8a5a12; font-size: 12px; }
</style>
</head>
<body>
  <div class="frame">
    <header><strong>SUNRISE SECURE LAB</strong><span>${testId} · ${environment}</span></header>
    <div class="body">
      <h1>${title}</h1>
      <p>This window is your practical working environment. Use it alongside the examination tab; switching tabs and returning to the exam is expected in practical mode.</p>
      <div class="terminal">
        <div class="terminal-bar">lab-shell · authorized session</div>
        <div class="terminal-body">
          <div class="muted">Connected to the practical range. Work through the tasks in the examination tab.</div>
          <div style="margin-top:18px"><span class="prompt">student@sunrise-lab:~$</span> <span id="echo"></span></div>
          <input id="command" autocomplete="off" spellcheck="false" placeholder="Type a command and press Enter to keep it in your session log" />
        </div>
      </div>
      <div class="chips"><span>Terminal</span><span>Command-line tools</span><span>Notes</span><span>Browser resources</span></div>
      <div class="note">Practical mode does not force full-screen and does not treat tab or page exits as violations by default. Copy/paste and right-click remain available unless faculty enable those restrictions in the security matrix.</div>
    </div>
  </div>
  <script>
    const input = document.getElementById('command')
    const echo = document.getElementById('echo')
    input?.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || !input.value.trim()) return
      echo.textContent = input.value
      input.value = ''
    })
    input?.focus()
  </script>
</body>
</html>`

export function openPracticalLab({ title, testId, environment = 'Kali Linux' }) {
  const blob = new Blob([labDocument({ title, testId, environment })], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const win = window.open(url, '_blank')
  if (!win) {
    URL.revokeObjectURL(url)
    return false
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60000)
  return true
}
