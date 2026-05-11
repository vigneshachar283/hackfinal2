const zones = [
    { id: 'A', cost: 6, benefit: 12, rule: 'If before B, reduce B cost: 8 → 5' },
    { id: 'B', cost: 8, benefit: 14, rule: 'Costs 5 only if A already activated' },
    { id: 'C', cost: 5, benefit: 9, rule: 'If after D: +4 ben | If with E: cost -1' },
    { id: 'D', cost: 7, benefit: 13, rule: 'Stabilizes grid (no direct numerical effect)' },
    { id: 'E', cost: 4, benefit: 8, rule: 'If with C, reduce C cost by 1' },
    { id: 'F', cost: 3, benefit: 0, rule: 'Consumes energy, provides no benefit' }
];

let selectedZones = [];

const elements = {
    zoneGrid: document.getElementById('zone-grid'),
    missionText: document.getElementById('mission-text'),
    consoleLog: document.getElementById('console-log'),
    totalEnergy: document.getElementById('total-energy'),
    totalBenefit: document.getElementById('total-benefit'),
    resetBtn: document.getElementById('reset-btn'),
    verificationSection: document.getElementById('verification-section'),
    verificationSteps: document.getElementById('verification-steps'),
    unlockCard: document.getElementById('unlock-card'),
    unlockCode: document.getElementById('unlock-code')
};

function log(message, type = 'info') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    entry.innerHTML = `<span class="dim">[${time}]</span> ${message}`;
    elements.consoleLog.appendChild(entry);
    elements.consoleLog.scrollTop = elements.consoleLog.scrollHeight;
}

function digitSum(n) {
    return String(Math.abs(Math.floor(n))).split('').reduce((sum, d) => sum + parseInt(d), 0);
}

function calculateZoneStats(id) {
    const zone = zones.find(z => z.id === id);
    let cost = zone.cost;
    let benefit = zone.benefit;

    const hasA = selectedZones.includes('A');
    const hasD = selectedZones.includes('D');
    const hasE = selectedZones.includes('E');
    
    const indexA = selectedZones.indexOf('A');
    const indexB = selectedZones.indexOf('B');
    const indexD = selectedZones.indexOf('D');
    const indexC = selectedZones.indexOf('C');

    if (id === 'B' && hasA && indexA < indexB && indexB !== -1) {
        cost = 5;
    }

    if (id === 'C' && indexC !== -1) {
        if (hasE) cost = 4;
        if (hasD && indexD < indexC) benefit += 4;
    }

    return { cost, benefit };
}

function updateUI() {
    elements.zoneGrid.innerHTML = '';
    let energyUsed = 0;
    let totalBenefit = 0;

    zones.forEach(zone => {
        const isSelected = selectedZones.includes(zone.id);
        const order = selectedZones.indexOf(zone.id) + 1;
        const effective = calculateZoneStats(zone.id);
        
        if (isSelected) {
            energyUsed += effective.cost;
            totalBenefit += effective.benefit;
        }

        const card = document.createElement('div');
        card.className = `zone-card ${isSelected ? 'selected' : ''}`;
        card.innerHTML = `
            <div class="zone-id">ZONE ${zone.id}</div>
            <div class="stats">
                <span title="Base: ${zone.cost}">⚡ ${effective.cost} kWh</span>
                <span title="Base: ${zone.benefit}">💎 ${effective.benefit} Ben</span>
            </div>
            <div class="rule">${zone.rule}</div>
            ${isSelected ? `<div class="order-indicator">${order}</div>` : ''}
        `;
        elements.zoneGrid.appendChild(card);
    });

    elements.totalEnergy.innerText = `${energyUsed} / 20 kWh`;
    elements.totalBenefit.innerText = totalBenefit;

    if (energyUsed > 20) {
        elements.totalEnergy.style.color = 'var(--error)';
    } else {
        elements.totalEnergy.style.color = 'var(--accent-level4)';
    }

    if (selectedZones.length > 0) {
        elements.verificationSection.classList.remove('hidden');
        renderVerification(totalBenefit, energyUsed, selectedZones.length);
    } else {
        elements.verificationSection.classList.add('hidden');
    }
}

function renderVerification(B, E, n) {
    const S = B + E + n;
    const dsB = digitSum(B);
    const dsE = digitSum(E);
    const F = dsB * dsE;
    const K = Math.floor(S + (F / 3));
    const final = K + (n - 1);

    let html = `
        <div class="calc-step"><span>1. Grid Sum (B + E + n)</span> <span class="val">${B} + ${E} + ${n} = ${S}</span></div>
        <div class="calc-step"><span>2. Stability Factor (Digit sum ${B} × Digit sum ${E})</span> <span class="val">${dsB} × ${dsE} = ${F}</span></div>
        <div class="calc-step"><span>3. Numeric Access Key K = ${S} + floor(${F}/3)</span> <span class="val">${S} + ${Math.floor(F/3)} = ${K}</span></div>
        <div class="calc-step"><span>4. Final Numeric Key = ${K} + (${n} - 1)</span> <span class="val">${K} + ${n-1} = ${final}</span></div>
    `;
    elements.verificationSteps.innerHTML = html;

    if (final === 92 && E <= 20) {
        elements.unlockCard.classList.remove('hidden');
        elements.unlockCode.innerText = `${final}GRID`;
        document.getElementById('next-level-container').style.display = 'flex';
        if (!window.loggedSuccess) {
            log(`CRITICAL STABILITY REACHED. Access Key: ${final}`, "success");
            window.loggedSuccess = true;
        }
    } else {
        elements.unlockCard.classList.add('hidden');
        window.loggedSuccess = false;
    }
}

async function autoSolve() {
    log("AUTO-SYNCHRONIZATION PROTOCOL INITIATED.", "process");
    await new Promise(r => setTimeout(r, 1000));

    const solution = ['A', 'B', 'E', 'C'];
    
    for (const zoneId of solution) {
        selectedZones.push(zoneId);
        log(`Zone ${zoneId} Activated. Calculating dynamic cost adjustments...`, "info");
        updateUI();
        await new Promise(r => setTimeout(r, 1000));
    }

    log("OPTIMAL ENERGY GRID CONFIGURATION ESTABLISHED.", "success");
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    log("Level 4 Environment Ready.");
    autoSolve();
});


