async function runAudit() {
  const brandName = document.getElementById('brandName').value.trim();
  const productName = document.getElementById('productName').value.trim();
  const productPrice = document.getElementById('productPrice').value.trim();
  const targetAudience = document.getElementById('targetAudience').value.trim();
  const currentHeadline = document.getElementById('currentHeadline').value.trim();
  const currentAd = document.getElementById('currentAd').value.trim();
  const sellingPoints = document.getElementById('sellingPoints').value.trim();
  const problems = document.getElementById('problems').value.trim();
  const platform = document.getElementById('platform').value;

  if (!brandName || !productName || !productPrice || !targetAudience) {
    alert('Brand Name, Product Name, Price aur Target Audience zaroori hain.');
    return;
  }

  const btn = document.getElementById('auditBtn');
  btn.disabled = true;
  btn.textContent = 'Analyzing...';

  const output = document.getElementById('output');
  output.innerHTML = `
    <div class="loading">
      <div class="loading-spinner"></div>
      <p>Aapka brand audit ho raha hai...</p>
      <div>
        <div class="loading-step">→ Brand details analyze ho rahi hain...</div>
        <div class="loading-step">→ Marketing mistakes identify ho rahi hain...</div>
        <div class="loading-step">→ Ad hooks likh rahe hain...</div>
        <div class="loading-step">→ Action plan ready ho raha hai...</div>
      </div>
    </div>`;

  try {
    const response = await fetch('/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brandName, productName, productPrice, targetAudience, currentHeadline, currentAd, sellingPoints, problems, platform })
    });

    const audit = await response.json();
    if (audit.error) throw new Error(audit.error);
    renderAudit(audit, brandName, productName, productPrice, platform);

  } catch (err) {
    output.innerHTML = `
      <div class="error-box">⚠️ Audit generate nahi ho saka. Dobara try karein.<br/><small style="opacity:0.6;margin-top:4px;display:block;">${err.message}</small></div>
      <button class="btn-reset" onclick="resetAudit()">← Wapas Jayen</button>`;
  }

  btn.disabled = false;
  btn.textContent = '⚡ Run Full Brand Audit';
}

function getScoreClass(score) {
  const num = parseFloat(score);
  if (num >= 7) return 'hi';
  if (num >= 5) return 'mi';
  return 'lo';
}

function renderAudit(audit, brandName, productName, productPrice, platform) {
  const output = document.getElementById('output');

  const mistakesHTML = (audit.mistakes || []).map(m => `
    <div class="audit-card mistake">
      <div class="audit-card-label">❌ Mistake</div>
      <h4>${m.title}</h4>
      <p>${m.detail}</p>
      <p style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border)"><strong style="color:#4EBF7A">✅ Fix:</strong> ${m.fix}</p>
    </div>`).join('');

  const psychHTML = (audit.psychology || []).map(p => `
    <div class="audit-card neutral">
      <div class="audit-card-label">🧠 ${p.trigger}</div>
      <p><strong>Mistake:</strong> ${p.mistake}</p>
      <p style="margin-top:8px"><strong style="color:#4EBF7A">Fix:</strong> ${p.fix}</p>
    </div>`).join('');

  const hooksHTML = (audit.hooks || []).map((h, i) => `
    <div class="audit-card neutral">
      <div class="audit-card-label">Hook ${i + 1} — ${h.type}</div>
      <h4 style="font-family:'Cormorant Garamond',serif;font-size:17px">"${h.line}"</h4>
      <p style="margin-top:5px">${h.why}</p>
    </div>`).join('');

  const scriptKeys = ['hook','problem','solution','proof','cta'];
  const scriptLabels = ['HOOK — 0 to 3 sec','PROBLEM — 3 to 8 sec','SOLUTION — 8 to 15 sec','SOCIAL PROOF — 15 to 20 sec','OFFER + CTA — 20 to 28 sec'];
  const scriptHTML = scriptKeys.map((k, i) => `
    <div class="audit-card neutral" style="margin-bottom:8px">
      <div class="audit-card-label">${scriptLabels[i]}</div>
      <p>${audit.adScript?.[k] || ''}</p>
    </div>`).join('');

  const priorityHTML = (audit.priorityFixes || []).map((p, i) => `
    <div class="audit-card mistake">
      <div class="audit-card-label">🔴 Fix ${i + 1}</div>
      <h4>${p.title}</h4>
      <p>${p.impact}</p>
    </div>`).join('');

  const growthHTML = (audit.growthMoves || []).map((g, i) => `
    <div class="audit-card fix">
      <div class="audit-card-label">🟡 Growth ${i + 1}</div>
      <h4>${g.title}</h4>
      <p>${g.impact}</p>
    </div>`).join('');

  const scores = audit.scores || {};
  const scoreItems = [
    { name: 'Copy & Messaging', val: scores.copy },
    { name: 'Customer Psychology', val: scores.psychology },
    { name: 'Offer Structure', val: scores.offer },
    { name: 'Trust Signals', val: scores.trust },
    { name: 'Brand Positioning', val: scores.positioning },
  ].map(s => `
    <div class="score-item">
      <span class="score-item-name">${s.name}</span>
      <span class="score-badge ${getScoreClass(s.val || '0')}">${s.val || 'N/A'}</span>
    </div>`).join('');

  output.innerHTML = `
    <div class="audit-header">
      <div class="audit-header-top">
        <div>
          <div class="audit-brand-name">${brandName}</div>
          <div class="audit-product">${productName} — Rs. ${productPrice} — ${platform}</div>
        </div>
        <div class="overall-score">
          <div class="score-num">${audit.overallScore || '—'}</div>
          <div class="score-label">Overall Score</div>
        </div>
      </div>
      <p style="font-size:13px;color:var(--muted)">${audit.overallVerdict || ''}</p>
    </div>

    <div class="audit-sec-title">Marketing Mistakes</div>${mistakesHTML}
    <div class="audit-sec-title">Customer Psychology</div>${psychHTML}
    <div class="audit-sec-title">Positioning Fix</div>
    <div class="audit-card mistake"><div class="audit-card-label">❌ Current</div><p>${audit.positioning?.current || ''}</p></div>
    <div class="audit-card fix"><div class="audit-card-label">✅ Better</div><h4>${audit.positioning?.better || ''}</h4><p style="margin-top:5px">${audit.positioning?.why || ''}</p></div>
    <div class="audit-sec-title">Offer Fix</div>
    <div class="audit-card fix"><div class="audit-card-label">✅ Restructured Offer</div><p>${audit.offerFix || ''}</p></div>
    <div class="audit-sec-title">Ad Hooks — Copy Ready</div>${hooksHTML}
    <div class="audit-sec-title">Ad Script — 25–30 Seconds</div>${scriptHTML}
    <div class="audit-sec-title">Scoring Dashboard</div>
    <div class="score-grid">${scoreItems}</div>
    <div class="audit-sec-title">Priority Action Plan</div>
    ${priorityHTML}${growthHTML}
    <div class="audit-card neutral" style="margin-top:4px">
      <div class="audit-card-label">⚡ The Bold Move</div>
      <p>${audit.boldMove || ''}</p>
    </div>
    <button class="btn-reset" onclick="resetAudit()">← New Audit Karo</button>`;
}

function resetAudit() {
  document.getElementById('output').innerHTML = `
    <div class="welcome">
      <div class="welcome-icon">🔍</div>
      <h2>Brand Audit Agent</h2>
      <p>Brand details bharein — AI complete marketing audit karega.</p>
      <div class="welcome-steps">
        <div class="ws"><div class="ws-num">1</div>Left panel mein details bharein</div>
        <div class="ws"><div class="ws-num">2</div>Run Audit button dabayein</div>
        <div class="ws"><div class="ws-num">3</div>Complete audit report milega</div>
      </div>
    </div>`;
}
