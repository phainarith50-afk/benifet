// ============================================================
// PAGE: BENEFITS PLAN
// ============================================================
const BenefitsPage = {
  render() {
    return `
    <div class="benefits-grid">
      ${BENEFITS_DATA.map(b => this.renderCard(b)).join('')}
    </div>
    <div class="card mt-20">
      <div class="card-header">
        <div>
          <div class="card-title">📜 Terms & Conditions</div>
          <div class="card-subtitle">Important rules and eligibility requirements</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px">
        ${TERMS_DATA.map(t => `
          <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:10px;padding:18px">
            <div style="font-size:22px;margin-bottom:8px">${t.icon}</div>
            <div class="font-semibold text-sm mb-4">${t.title}</div>
            <div class="text-xs text-muted" style="line-height:1.6">${t.text}</div>
          </div>`).join('')}
      </div>
    </div>`;
  },

  renderCard(b) {
    const condHtml = b.conditions ? `
      <div class="benefit-exclusions" style="margin-top:10px;background:rgba(245,158,11,0.05);border-color:rgba(245,158,11,0.2)">
        <div class="benefit-exclusions-title" style="color:var(--warning)">⚠ Conditions</div>
        <ul class="benefit-items">${b.conditions.map(i=>`<li style="color:var(--text-muted)">${i}</li>`).join('')}</ul>
      </div>` : '';
    const reqHtml = b.requirement ? `<div class="text-xs" style="color:var(--info);margin-top:8px">📋 ${b.requirement}</div>` : '';
    return `
    <div class="benefit-card">
      <div class="benefit-header">
        <div class="benefit-icon ${b.color}">${b.icon}</div>
        <div>
          <div class="benefit-title">${b.title}</div>
          ${b.limit ? `<div class="benefit-limit">⚠ ${b.limit}</div>` : ''}
        </div>
      </div>
      <div class="benefit-divider"></div>
      <div class="benefit-body">
        <ul class="benefit-items mt-12">
          ${b.items.map(i=>`<li>${i}</li>`).join('')}
        </ul>
        ${b.exclusions && b.exclusions.length ? `
        <div class="benefit-exclusions">
          <div class="benefit-exclusions-title">✗ Exclusions</div>
          <ul class="benefit-items">${b.exclusions.map(i=>`<li>${i}</li>`).join('')}</ul>
        </div>` : ''}
        ${condHtml}${reqHtml}
      </div>
    </div>`;
  },
};
