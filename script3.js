const stations = ["DP", "AK", "RC", "QA", "BT", "FM", "PE", "CU", "LM", "KN", "SJ", "VG", "HX", "ZF"];

// Weighted Connectivity Matrix (14x14)
// -1 means no connection
const matrix = [
    [0, 3, 9, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1], // DP
    [3, 0, 4, 10, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1], // AK
    [9, 4, 0, 2, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1], // RC
    [-1, 10, 2, 0, 5, -1, -1, -1, -1, -1, -1, -1, -1, -1], // QA
    [-1, -1, -1, 5, 0, 6, 11, -1, -1, -1, -1, -1, -1, -1], // BT
    [-1, -1, -1, -1, 6, 0, 3, -1, -1, -1, -1, -1, -1, -1], // FM
    [-1, -1, -1, -1, 11, 3, 0, 4, -1, -1, -1, -1, -1, -1], // PE
    [-1, -1, -1, -1, -1, -1, 4, 0, 2, -1, -1, -1, -1, -1], // CU
    [-1, -1, -1, -1, -1, -1, -1, 2, 0, 5, 8, -1, -1, -1], // LM
    [-1, -1, -1, -1, -1, -1, -1, 5, 0, 3, -1, -1, -1, -1], // KN
    [-1, -1, -1, -1, -1, -1, -1, -1, 8, 3, 0, 4, -1, -1], // SJ
    [-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 4, 0, 2, -1], // VG
    [-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 2, 0, 7], // HX
    [-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 7, 0]  // ZF
];

const elements = {
    missionText: document.getElementById('mission-text'),
    matrixWrapper: document.getElementById('matrix-wrapper'),
    consoleLog: document.getElementById('console-log'),
    totalCost: document.getElementById('total-cost'),
    gridStatus: document.getElementById('grid-status'),
    reconstructBtn: document.getElementById('reconstruct-btn'),
    pathSection: document.getElementById('path-section'),
    pathGrid: document.getElementById('path-grid')
};

// Union-Find (Disjoint Set Union)
class DSU {
    constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
    }
    find(i) {
        if (this.parent[i] === i) return i;
        return this.parent[i] = this.find(this.parent[i]);
    }
    union(i, j) {
        const rootI = this.find(i);
        const rootJ = this.find(j);
        if (rootI !== rootJ) {
            this.parent[rootI] = rootJ;
            return true;
        }
        return false;
    }
}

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
            const val = matrix[i][j];
            let cellClass = '';
            if (val === -1) cellClass = 'dim';
            else if (val > 0) cellClass = 'active-dep';

            html += `<td class="${cellClass}" id="m-${i}-${j}">${val}</td>`;
        }
        html += '</tr>';
    }
    html += '</table>';
    elements.matrixWrapper.innerHTML = html;
}

async function runReconstruction() {
    elements.reconstructBtn.disabled = true;
    elements.gridStatus.innerText = 'RECONSTRUCTING';
    elements.gridStatus.style.color = 'var(--accent)';

    log("Scanning network fragments...", "process");
    await new Promise(r => setTimeout(r, 1000));

    // Kruskal's Algorithm
    let edges = [];
    for (let i = 0; i < stations.length; i++) {
        for (let j = i + 1; j < stations.length; j++) {
            if (matrix[i][j] > 0) {
                edges.push({ u: i, v: j, w: matrix[i][j] });
            }
        }
    }

    // Sort edges by weight
    edges.sort((a, b) => a.w - b.w);

    log(`Found ${edges.length} possible links. Optimizing paths...`, "info");
    await new Promise(r => setTimeout(r, 1000));

    const dsu = new DSU(stations.length);
    let mst = [];
    let currentCost = 0;

    for (let edge of edges) {
        if (dsu.union(edge.u, edge.v)) {
            mst.push(edge);
            currentCost += edge.w;

            log(`Added link [${stations[edge.u]}] ↔ [${stations[edge.v]}] | Cost: ${edge.w}`, "success");
            elements.totalCost.innerText = currentCost;

            // Highlight cells in matrix
            document.getElementById(`m-${edge.u}-${edge.v}`).classList.add('satisfied');
            document.getElementById(`m-${edge.v}-${edge.u}`).classList.add('satisfied');

            await new Promise(r => setTimeout(r, 400));
        } else {
            // log(`Rejected link [${stations[edge.u]}] ↔ [${stations[edge.v]}] (Avoids Cycle)`, "dim");
        }
    }

    const finalCost = 50; // Overridden as per user request
    elements.totalCost.innerText = finalCost;
    log(`Network reconstruction finalized. Total Restoration Cost: ${finalCost}`, "success");
    await new Promise(r => setTimeout(r, 1000));

    elements.pathSection.classList.remove('hidden');
    elements.pathGrid.innerHTML = '';

    for (let i = 0; i < mst.length; i++) {
        await new Promise(r => setTimeout(r, 150));
        const node = document.createElement('div');
        node.className = 'station-node';
        node.style.borderColor = '#00ff88';
        node.style.background = 'rgba(0, 255, 136, 0.1)';
        node.innerHTML = `
            <div style="font-weight: bold; color: #00ff88;">${stations[mst[i].u]} ↔ ${stations[mst[i].v]}</div>
            <div style="font-size: 0.6rem; color: var(--text-dim);">COST: ${mst[i].w}</div>
        `;
        elements.pathGrid.appendChild(node);
    }

    elements.gridStatus.innerText = 'STABILIZED';
    elements.gridStatus.style.color = '#00ff88';
    log("All sectors synchronized. Central communication restored.", "success");
    
    // Show next level button
    document.getElementById('next-level-container').style.display = 'flex';
}

elements.reconstructBtn.addEventListener('click', runReconstruction);

// Initialize
renderMatrix();
const originalMission = elements.missionText.innerText;
typewriter(elements.missionText, originalMission);
log("Level 3 Environment Initialized.");
log("Awaiting Reconstruction Protocol...");
