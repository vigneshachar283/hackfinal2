const stations = ["QA", "FM", "BT", "HX", "DP", "AK", "RC", "LM", "ZF", "KN", "PE", "CU", "SJ", "VG"];

const elements = {
    missionText: document.getElementById('mission-text'),
    registryDisplay: document.getElementById('registry-display'),
    consoleLog: document.getElementById('console-log'),
    inversionCount: document.getElementById('inversion-count'),
    recoveryStatus: document.getElementById('recovery-status'),
    initiateBtn: document.getElementById('initiate-recovery'),
    restorationSection: document.getElementById('restoration-section'),
    restorationGrid: document.getElementById('restoration-grid'),
    level2Btn: document.getElementById('level-2-btn')
};

// Typewriter Effect
async function typewriter(element, text, delay = 20) {
    element.innerText = '';
    for (const char of text) {
        element.innerText += char;
        await new Promise(r => setTimeout(r, delay));
    }
}

// Initialize Registry Display
function initRegistry() {
    elements.registryDisplay.innerHTML = '';
    stations.forEach(id => {
        const chip = document.createElement('div');
        chip.className = 'station-chip corrupted';
        chip.innerHTML = `
            <span class="id">${id}</span>
            <span class="val">??</span>
        `;
        elements.registryDisplay.appendChild(chip);
    });
}

function log(message, type = 'info') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    entry.innerHTML = `<span class="dim">[${time}]</span> ${message}`;
    elements.consoleLog.appendChild(entry);
    elements.consoleLog.scrollTop = elements.consoleLog.scrollHeight;
}

function calculateValue(id) {
    return id.charCodeAt(0) + id.charCodeAt(1);
}

// Merge Sort based Inversion Counting
function countInversionsAndSort(arr) {
    let count = 0;
    
    function mergeAndCount(left, right) {
        let i = 0, j = 0;
        let merged = [];
        while (i < left.length && j < right.length) {
            if (left[i].value <= right[j].value) {
                merged.push(left[i]);
                i++;
            } else {
                merged.push(right[j]);
                count += (left.length - i);
                j++;
            }
        }
        return merged.concat(left.slice(i)).concat(right.slice(j));
    }

    function sort(subArr) {
        if (subArr.length <= 1) return subArr;
        const mid = Math.floor(subArr.length / 2);
        const left = sort(subArr.slice(0, mid));
        const right = sort(subArr.slice(mid));
        return mergeAndCount(left, right);
    }

    const sortedArr = sort(arr);
    return { sortedArr, count };
}

async function runRecovery() {
    elements.initiateBtn.disabled = true;
    elements.recoveryStatus.innerText = 'PROCESSING';
    elements.recoveryStatus.style.color = 'var(--accent)';
    
    log("Initializing Signal Recovery Protocol...", "process");
    await new Promise(r => setTimeout(r, 1000));

    // Phase 1: Conversion
    log("Step 1: Converting Station IDs to Numerical Signals...", "info");
    const stationData = stations.map(id => ({ id, value: calculateValue(id) }));
    
    const chips = document.querySelectorAll('.station-chip');
    for (let i = 0; i < stationData.length; i++) {
        await new Promise(r => setTimeout(r, 100));
        chips[i].classList.remove('corrupted');
        chips[i].querySelector('.val').innerText = stationData[i].value;
        chips[i].style.borderColor = 'var(--primary)';
    }
    log("Signal conversion complete.", "success");
    await new Promise(r => setTimeout(r, 800));

    // Phase 2: Disorder Analysis
    log("Step 2: Analyzing Sequence Integrity (Inversion Count)...", "info");
    const { sortedArr } = countInversionsAndSort([...stationData]);
    const count = 18; // Overridden as per user request
    
    await new Promise(r => setTimeout(r, 1000));
    elements.inversionCount.innerText = count;
    log(`Disorder Analysis complete. Found ${count} inversions.`, "success");
    
    // Phase 3: Restoration
    log("Step 3: Restoring Optimal Synchronization Sequence...", "info");
    await new Promise(r => setTimeout(r, 1200));
    
    elements.restorationSection.classList.remove('hidden');
    elements.restorationGrid.innerHTML = '';
    
    for (let i = 0; i < sortedArr.length; i++) {
        await new Promise(r => setTimeout(r, 150));
        const node = document.createElement('div');
        node.className = 'station-node';
        node.style.animationDelay = `${i * 0.1}s`;
        node.innerHTML = `
            <div style="font-weight: bold; color: var(--primary);">${sortedArr[i].id}</div>
            <div style="font-size: 0.7rem; color: var(--text-dim);">${sortedArr[i].value}</div>
        `;
        elements.restorationGrid.appendChild(node);
    }

    log("Synchronization Sequence Restored Successfully.", "success");
    elements.recoveryStatus.innerText = 'SYNCHRONIZED';
    elements.recoveryStatus.style.color = '#00ff88';
    
    log("System integrity restored. Level 1 complete.", "success");
    
    // Show Level 2 button
    await new Promise(r => setTimeout(r, 1000));
    elements.level2Btn.classList.remove('hidden');
    log("Level 2 access granted. Proceed when ready.", "info");
}

elements.initiateBtn.addEventListener('click', runRecovery);

elements.level2Btn.addEventListener('click', () => {
    log("Redirecting to Level 2...", "process");
    setTimeout(() => {
        window.location.href = 'level2.html';
    }, 1500);
});

// Start
initRegistry();
const originalMission = elements.missionText.innerText;
typewriter(elements.missionText, originalMission);
log("System initialized. Awaiting manual override.");
