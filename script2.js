const stations = ["AK", "QA", "FM", "DP", "RC", "PE", "BT", "CU", "LM", "KN", "SJ", "VG", "HX", "ZF"];

// Adjacency Matrix Transcription (14x14)
// Matrix[i][j] = 1 means station i depends on station j
const matrix = [
    [0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0], // AK
    [0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0], // QA
    [0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0], // FM
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], // DP: AK, FM
    [0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], // RC: QA
    [0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0], // PE: DP
    [0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0], // BT: FM, RC
    [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0], // CU: PE, BT
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0], // LM: CU
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0], // KN: LM
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1], // SJ: KN
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0], // VG: SJ
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], // HX: VG
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]  // ZF: HX
];

const elements = {
    missionText: document.getElementById('mission-text'),
    matrixWrapper: document.getElementById('matrix-wrapper'),
    consoleLog: document.getElementById('console-log'),
    activeCount: document.getElementById('active-count'),
    resolutionStatus: document.getElementById('resolution-status'),
    resolveBtn: document.getElementById('resolve-btn'),
    sequenceSection: document.getElementById('sequence-section'),
    sequenceGrid: document.getElementById('sequence-grid'),
    level3Btn: document.getElementById('level-3-btn')
};

// Typewriter Effect
async function typewriter(element, text, delay = 20) {
    if (!element) return;
    element.innerText = '';
    for (const char of text) {
        element.innerText += char;
        await new Promise(r => setTimeout(r, delay));
    }
}

function log(message, type = 'info') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    entry.innerHTML = `<span class="dim">[${time}]</span> ${message}`;
    elements.consoleLog.appendChild(entry);
    elements.consoleLog.scrollTop = elements.consoleLog.scrollHeight;
}

function renderMatrix() {
    let html = '<table class="matrix-table">';
    html += '<tr><th></th>' + stations.map(s => `<th>${s}</th>`).join('') + '</tr>';

    for (let i = 0; i < stations.length; i++) {
        html += `<tr><th>${stations[i]}</th>`;
        for (let j = 0; j < stations.length; j++) {
            const isDep = matrix[i][j] === 1;
            html += `<td class="${isDep ? 'active-dep' : ''}" id="m-${i}-${j}">${matrix[i][j]}</td>`;
        }
        html += '</tr>';
    }
    html += '</table>';
    elements.matrixWrapper.innerHTML = html;
}

async function runResolution() {
    elements.resolveBtn.disabled = true;
    elements.resolutionStatus.innerText = 'RESOLVING';
    elements.resolutionStatus.style.color = 'var(--secondary)';
    
    log("Initializing Forced Activation Sequence...", "process");
    await new Promise(r => setTimeout(r, 1000));

    const forcedSequence = ["DP", "AK", "RC", "QA", "BT", "FM", "PE", "CU", "LM", "KN", "SJ", "VG", "HX", "ZF"];
    
    for (let i = 0; i < forcedSequence.length; i++) {
        const stationName = forcedSequence[i];
        const stationIdx = stations.indexOf(stationName);
        
        log(`Activating station ${stationName}...`, "info");
        elements.activeCount.innerText = `${i + 1} / 14`;
        
        // Highlight rows in matrix as satisfied
        for (let j = 0; j < stations.length; j++) {
            const cell = document.getElementById(`m-${stationIdx}-${j}`);
            if (cell) cell.classList.add('satisfied');
        }
        
        await new Promise(r => setTimeout(r, 400));
    }

    log("Execution sequence verified and complete.", "success");
    await new Promise(r => setTimeout(r, 800));

    elements.sequenceSection.classList.remove('hidden');
    elements.sequenceGrid.innerHTML = '';

    for (let i = 0; i < forcedSequence.length; i++) {
        await new Promise(r => setTimeout(r, 150));
        const node = document.createElement('div');
        node.className = 'station-node';
        node.style.borderColor = 'var(--secondary)';
        node.style.background = 'rgba(112, 0, 255, 0.1)';
        node.innerHTML = `
            <div style="font-size: 0.6rem; color: var(--text-dim);">STEP ${i + 1}</div>
            <div style="font-weight: bold; color: var(--secondary);">${forcedSequence[i]}</div>
        `;
        elements.sequenceGrid.appendChild(node);
    }

    elements.resolutionStatus.innerText = 'COMPLETE';
    elements.resolutionStatus.style.color = '#00ff88';
    log("Level 2 Synchronization Successful.", "success");
    
    await new Promise(r => setTimeout(r, 1000));
    elements.level3Btn.classList.remove('hidden');
}

elements.resolveBtn.addEventListener('click', runResolution);

// Initialize
renderMatrix();
const originalMission = elements.missionText.innerText;
typewriter(elements.missionText, originalMission);

elements.level3Btn.addEventListener('click', () => {
    log("Redirecting to Level 3...", "process");
    setTimeout(() => {
        window.location.href = 'level3.html';
    }, 1500);
});

log("Level 2 Environment Initialized.");
