const nodes = {
    Z1: { x: 100, y: 50, id: '1' },
    Z2: { x: 20, y: 180, id: '2', type: 'source' },
    Z3: { x: 180, y: 310, id: '3' },
    Z4: { x: 340, y: 310, id: '4' },
    Z5: { x: 160, y: 180, id: '5' },
    Z6: { x: 480, y: 180, id: '6', type: 'destination' },
    Z7: { x: 300, y: 50, id: '7' }
};

const matrix = {
    Z1: { Z2: 6, Z3: 9, Z5: 3, Z7: 4 },
    Z2: { Z1: 6, Z3: 5, Z4: 8, Z5: 2 },
    Z3: { Z1: 9, Z2: 5, Z4: 4, Z5: 7, Z6: 12 },
    Z4: { Z2: 8, Z3: 4, Z5: 6, Z6: 9, Z7: 10 },
    Z5: { Z1: 3, Z2: 2, Z3: 7, Z4: 6, Z6: 11, Z7: 8 },
    Z6: { Z3: 12, Z4: 9, Z5: 11, Z7: 3 },
    Z7: { Z1: 4, Z4: 10, Z5: 8, Z6: 3 }
};

let currentPath = ['Z2'];
let totalCost = 0;

const elements = {
    graph: document.getElementById('graph-container'),
    pathDisplay: document.getElementById('path-display'),
    consoleLog: document.getElementById('console-log'),
    pathCost: document.getElementById('path-cost'),
    nodeCount: document.getElementById('node-count'),
    distMatrix: document.getElementById('dist-matrix'),
    resetBtn: document.getElementById('reset-btn'),
    unlockSection: document.getElementById('unlock-section'),
    accessKey: document.getElementById('access-key')
};

function log(message, type = 'info') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    entry.innerHTML = `<span class="dim">[${time}]</span> ${message}`;
    elements.consoleLog.appendChild(entry);
    elements.consoleLog.scrollTop = elements.consoleLog.scrollHeight;
}

function renderMatrix() {
    const nodeNames = Object.keys(nodes);
    let html = '<tr><th></th>' + nodeNames.map(n => `<th>${n}</th>`).join('') + '</tr>';
    nodeNames.forEach(row => {
        html += `<tr><th>${row}</th>`;
        nodeNames.forEach(col => {
            if (row === col) html += '<td>0</td>';
            else {
                const val = matrix[row][col] || '∞';
                html += `<td>${val}</td>`;
            }
        });
        html += '</tr>';
    });
    elements.distMatrix.innerHTML = html;
}

function renderGraph() {
    elements.graph.innerHTML = '';
    
    // Render Edges
    Object.keys(matrix).forEach(u => {
        Object.keys(matrix[u]).forEach(v => {
            if (u < v) {
                const n1 = nodes[u];
                const n2 = nodes[v];
                const dx = n2.x - n1.x;
                const dy = n2.y - n1.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                const angle = Math.atan2(dy, dx) * 180 / Math.PI;

                const edge = document.createElement('div');
                edge.className = 'edge';
                edge.id = `edge-${u}-${v}`;
                edge.style.width = `${dist}px`;
                edge.style.left = `${n1.x + 25}px`;
                edge.style.top = `${n1.y + 25}px`;
                edge.style.transform = `rotate(${angle}deg)`;
                
                for (let i = 0; i < currentPath.length - 1; i++) {
                    if ((currentPath[i] === u && currentPath[i+1] === v) || 
                        (currentPath[i] === v && currentPath[i+1] === u)) {
                        edge.classList.add('active');
                    }
                }
                elements.graph.appendChild(edge);

                const label = document.createElement('div');
                label.className = 'edge-label';
                label.innerText = matrix[u][v];
                label.style.left = `${n1.x + 25 + dx/2 - 10}px`;
                label.style.top = `${n1.y + 25 + dy/2 - 10}px`;
                elements.graph.appendChild(label);
            }
        });
    });

    Object.keys(nodes).forEach(id => {
        const node = nodes[id];
        const el = document.createElement('div');
        el.className = `node ${node.type || ''} ${currentPath.includes(id) ? 'selected' : ''}`;
        el.innerText = id;
        el.style.left = `${node.x}px`;
        el.style.top = `${node.y}px`;
        elements.graph.appendChild(el);
    });
}

function updateUI(stepCost = 0) {
    totalCost += stepCost;
    renderGraph();
    
    elements.pathDisplay.innerHTML = '<span style="font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-dim);">OPTIMAL ROUTE:</span>';
    currentPath.forEach((node, i) => {
        const span = document.createElement('span');
        span.className = 'path-node';
        span.innerText = node;
        elements.pathDisplay.appendChild(span);
        if (i < currentPath.length - 1) {
            const arrow = document.createElement('span');
            arrow.className = 'path-arrow';
            arrow.innerText = ' → ';
            elements.pathDisplay.appendChild(arrow);
        }
    });

    elements.pathCost.innerText = totalCost;
    elements.nodeCount.innerText = `${currentPath.length} / 7`;
}

async function autoSolve() {
    log("DIJKSTRA RECONSTRUCTION PROTOCOL INITIATED.", "process");
    await new Promise(r => setTimeout(r, 1000));

    const solution = ['Z5', 'Z1', 'Z7', 'Z6'];
    const costs = [2, 3, 4, 3];

    for (let i = 0; i < solution.length; i++) {
        const nextNode = solution[i];
        const cost = costs[i];
        const lastNode = currentPath[currentPath.length - 1];
        
        log(`Analyzing neighbors of ${lastNode}...`, "info");
        await new Promise(r => setTimeout(r, 800));
        
        currentPath.push(nextNode);
        log(`Relaxation success: ${nextNode} selected | Distance: ${cost}`, "success");
        updateUI(cost);
        await new Promise(r => setTimeout(r, 600));
    }

    log("DESTINATION Z6 REACHED. PATH FINALIZED.", "success");
    const code = currentPath.map(n => nodes[n].id).join('');
    elements.accessKey.innerText = code;
    elements.unlockSection.classList.remove('hidden');
    log(`Access Key Generated: ${code}`, "success");
}

document.addEventListener('DOMContentLoaded', () => {
    renderMatrix();
    updateUI(0);
    autoSolve();
});

