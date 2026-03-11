import * as THREE from 'three';
import ForceGraph3D from '3d-force-graph';
import { read } from 'graphlib-dot';
import SpriteText from 'three-spritetext';

let Graph;
let lastDotText = '';
let instancedMesh;
let colorAttr;
let dummy = new THREE.Object3D();
let zoneMeshes = [];
let currentZone = null;
let zoneSelectionMode = true;
let colorMode = 'zone'; // 'zone', 'condition', or 'hybrid'

const ZONE_NAMES = [
    "Core Switches Segment",      // Zone 0
    "Edge Switches Segment",    // Zone 1
    "Access Points Network", // Zone 2
    "Data Center Servers",// Zone 3
    "Application Servers",     // Zone 4
    "Database Servers",  // Zone 5
    "User Workstations",   // Zone 6
    "Employee Laptops",// Zone 7
    "IT Admin Devices",// Zone 8
    "Security Cameras"// Zone 9
    /*"Smart Office Devices",// Zone 10
    "Printer Network",       // Zone 11
    "VoIP Phones Network", // Zone 12
    "Remote Worker Devices",    // Zone 13
    "Load Balancer Pool",// Zone 14
    "Firewall & Gateways",// Zone 15
    "Backup & Storage Systems",// Zone 16
    "Development Environment Machines",// Zone 17
    "Testing & Sandbox Machines",// Zone 18
    "Guest Wi-Fi Devices",// Zone 19
    "Wireless Controller Systems",//Zone 20
    "Branch Office Devices",//Zone 21
    "VPN Gateway Nodes",//Zone 22
    "Email & Messaging Servers",//Zone 23
    "Physical Access Control Devices",//Zone 24
    "Environmental Sensors Network",//Zone 25
    "High Performance Compute Nodes",//Zone 26
    "Network Management Appliances",//Zone 27
    "DNS & DHCP Services Cluster",//Zone 28
    "Patch & Update Distribution Systems"//Zone 29*/
];

// Fixed 20-Color Palette (using a highly distinct scheme for zones)
const ZONE_COLOR_PALETTE = [
    '#E67E22', '#3498DB', '#1ABC9C', '#9B59B6', '#F1C40F', // Warm/Cool
    '#E74C3C', '#2ECC71', '#34495E', '#95A5A6', '#D35400', // Saturated/Muted
    '#A569BD', '#5B2C6F', '#1F618D', '#148F77', '#F39C12', // Deep tones
    '#C0392B', '#27AE60', '#BDC3C7', '#7F8C8D', '#2980B9'  // Balanced
];


// Zone Color Lookup
function getZoneColor(zoneIndex, numZones) {
    if (zoneIndex < ZONE_COLOR_PALETTE.length) {
        return ZONE_COLOR_PALETTE[zoneIndex];
    }
    // Fallback for zones > 19
    const hue = (zoneIndex * 137.508) % 360; // Golden ratio color cycling
    return `hsl(${hue}, 70%, 60%)`;
}

// Legend Creation and Update 
function createLegend() {
    // 1. Inject CSS
    const style = document.createElement('style');
    style.innerHTML = `
        #graph-legend {
            position: absolute; top: 10px; right: 10px; padding: 15px;
            background-color: rgba(30, 30, 30, 0.85); color: #fff;
            border-radius: 8px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 350px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3); z-index: 1000;
            max-height: 95vh; overflow-y: auto;
        }
        #legend-header {
            cursor: pointer; display: flex; justify-content: space-between; align-items: center;
            border-bottom: 2px solid #555; padding-bottom: 5px; margin-bottom: 10px; font-size: 1.1em; user-select: none;
        }
        #legend-header h3 { margin: 0; }
        #legend-header::after { content: '▼'; transition: transform 0.2s; margin-left: 10px; }
        #legend-content.collapsed { display: none; }
        #legend-header.collapsed::after { content: '►'; }

        #graph-legend .section-title { font-weight: bold; margin-top: 10px; color: #a0f0a0; }
        #graph-legend ul { list-style: none; padding: 0; margin: 5px 0 15px 0; font-size: 0.9em; }
        #graph-legend li { margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between; }
        #graph-legend .color-swatch { width: 15px; height: 15px; border-radius: 50%; margin-right: 8px; border: 1px solid #777; flex-shrink: 0;}
        #graph-legend .key-bind { font-family: monospace; background-color: #555; padding: 2px 5px; border-radius: 3px; margin-left: 5px; color: #f0f0f0; }
        #graph-legend .zone-color-item { display: flex; align-items: center; }
        #legend-color-description { margin-top: 5px; font-style: italic; color: #ccc; font-size: 0.85em; }
        #zone-list, #condition-list { padding-left: 10px; }
    `;
    document.head.appendChild(style);

    // 2. Inject HTML Structure
    const legendHTML = `
        <div id="legend-header">
            <h3>🌐 Graph Index & Controls</h3>
        </div>
        <div id="legend-content">
            <div class="section-title">Color Mode Key (<span class="key-bind">C</span>)</div>
            <div id="legend-color-description"></div>
            
            <div class="section-title">Zone/Network Colors</div>
            <ul id="zone-list"></ul>
            
            <div class="section-title">Key Controls</div>
            <ul>
                <li>Return to Zone View: <span class="key-bind">ESC</span> / <span class="key-bind">Backspace</span></li>
                <li>Zoom to Zone: <span class="key-bind">0-9</span> then <span class="key-bind">a-r</span></li>
            </ul>
        </div>
    `;

    const legendDiv = document.createElement('div');
    legendDiv.id = 'graph-legend';
    legendDiv.innerHTML = legendHTML;
    document.body.appendChild(legendDiv);
    
    // 3. Add Collapse Functionality
    const contentElement = document.getElementById('legend-content');
    const headerElement = document.getElementById('legend-header');
    
    headerElement.addEventListener('click', () => {
        contentElement.classList.toggle('collapsed');
        headerElement.classList.toggle('collapsed');
    });

    // 4. Populate dynamic content
    updateLegendColorDescription();
    
    return legendDiv;
}

function updateLegendColorDescription() {
    const descriptionElement = document.getElementById('legend-color-description');
    const zoneListElement = document.getElementById('zone-list');
    
    // Update description based on current color mode
    switch (colorMode) {
        case 'zone':
            descriptionElement.textContent = "Color shows the node's permanent Zone/Network grouping.";
            break;
        case 'condition':
            descriptionElement.textContent = "Color shows the node's current operating condition (Red/Yellow/Green).";
            break;
        case 'hybrid':
            descriptionElement.textContent = "Color is a blend of the Zone color (70%) and Condition color (30%).";
            break;
    }
    
    // Populate the Zone list
    zoneListElement.innerHTML = '';
    
    // Get actual number of zones
    const nodes = Graph.graphData().nodes;
    const zoneSet = new Set();
    nodes.forEach(node => {
        const zoneMatch = node.id.match(/zone(\d+)_node/);
        if (zoneMatch) zoneSet.add(parseInt(zoneMatch[1]));
    });
    
    const numZones = zoneSet.size;
    const zonesToDisplay = Math.min(Math.max(numZones, ZONE_NAMES.length), 28); // Display up to 28 names

    for (let i = 0; i < zonesToDisplay; i++) {
        const zoneName = ZONE_NAMES[i] || `Unknown Zone ${i + 1}`;
        const color = getZoneColor(i, numZones);
        const li = document.createElement('li');
        
        // Add zoom key hint
        let zoomKey = '';
        if (i < 10) {
            zoomKey = i.toString();
        } else if (i < 28) {
            // 10 = 'a', 11 = 'b', etc.
            zoomKey = String.fromCharCode('a'.charCodeAt(0) + (i - 10));
        }

        li.innerHTML = `
            <div class="zone-color-item">
                <div class="color-swatch" style="background-color: ${color};"></div>
                ${i + 1}. ${zoneName}
            </div>
            ${zoomKey ? `<span class="key-bind">${zoomKey}</span>` : ''}
        `;
        zoneListElement.appendChild(li);
    }
}

// convertGraph()
function convertGraph(graph) {
    // Dynamically count the number of zones
    const zoneSet = new Set();
    graph.nodes().forEach(id => {
        const zoneMatch = id.match(/zone(\d+)_node/);
        if (zoneMatch) {
            zoneSet.add(parseInt(zoneMatch[1]));
        }
    });
    const numZones = zoneSet.size;
    const zoneIndices = Array.from(zoneSet).sort((a, b) => a - b);
    
    console.log(`Found ${numZones} zones:`, zoneIndices);

    const nodes = graph.nodes().map((id, i) => {
        const attrs = graph.node(id) || {};
        
        // Extract zone number
        const zoneMatch = id.match(/zone(\d+)_node/);
        const zoneIndex = zoneMatch ? parseInt(zoneMatch[1]) : 0;

        // Sperate zone distribution to avoid overlap
        const zoneSpacing = 800; // Minimum distance between zone centers
        const zoneRadius = 150; // Maximum spread of nodes within a zone
        
        // Calculate zone center positions in a spherical arrangement
        const zonePosition = getZonePosition(zoneIndex, numZones);
        const zoneCenterX = zonePosition.x;
        const zoneCenterY = zonePosition.y;
        const zoneCenterZ = zonePosition.z;
        
        // Individual node position around zone center
        const nodeAngle = Math.random() * Math.PI * 2;
        const nodeDistance = Math.random() * zoneRadius;
        const verticalSpread = (Math.random() - 0.5) * zoneRadius * 0.3;
        
        const nodeX = zoneCenterX + Math.cos(nodeAngle) * nodeDistance;
        const nodeY = zoneCenterY + verticalSpread;
        const nodeZ = zoneCenterZ + Math.sin(nodeAngle) * nodeDistance;

        return {
            id,
            label: attrs.label || id,
            color: attrs.fillcolor || attrs.color || getZoneColor(zoneIndex, numZones), // Use zone color as default node color
            x: nodeX,
            y: nodeY,
            z: nodeZ,
            zone: zoneIndex,
            zoneCenter: { x: zoneCenterX, y: zoneCenterY, z: zoneCenterZ },
            zoneRadius: zoneRadius,
            index: i,
            ...attrs
        };
    });

    const links = graph.edges().map(edge => ({
        source: edge.v,
        target: edge.w
    }));

    return { nodes, links };
}

// Zone Position Calculation
function getZonePosition(zoneIndex, numZones) {
    const baseRadius = 1000;
    const radiusIncrement = 200;
    
    // Use Fibonacci sphere distribution for even spacing
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    
    // For large numbers of zones, use multiple layers
    const layers = Math.ceil(numZones / 20);
    const zonesPerLayer = Math.ceil(numZones / layers);
    const layer = Math.floor(zoneIndex / zonesPerLayer);
    const indexInLayer = zoneIndex % zonesPerLayer;
    
    const radius = baseRadius + (layer * radiusIncrement);
    
    // Fibonacci sphere coordinates
    const theta = 2 * Math.PI * indexInLayer / goldenRatio;
    const phi = Math.acos(1 - 2 * (indexInLayer + 0.5) / zonesPerLayer);
    
    const x = Math.cos(theta) * Math.sin(phi) * radius;
    const y = Math.sin(theta) * Math.sin(phi) * radius;
    const z = Math.cos(phi) * radius;
    
    // Add some random variation to avoid perfect symmetry
    const variation = 0.1;
    return {
        x: x + (Math.random() - 0.5) * radius * variation,
        y: y + (Math.random() - 0.5) * radius * variation,
        z: z + (Math.random() - 0.5) * radius * variation
    };
}

// Create Zone Clickable Areas
function createZoneClickableAreas(nodes) {
    // Clear existing zone meshes
    zoneMeshes.forEach(mesh => Graph.scene().remove(mesh));
    zoneMeshes = [];
    
    // Group nodes by zone
    const zones = {};
    nodes.forEach(node => {
        if (!zones[node.zone]) {
            zones[node.zone] = [];
        }
        zones[node.zone].push(node);
    });
    
    // Create invisible sphere for each zone
    Object.keys(zones).forEach(zoneKey => {
        const zoneNodes = zones[zoneKey];
        const zoneNumber = parseInt(zoneKey);
        
        // Calculate zone bounds
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;
        let minZ = Infinity, maxZ = -Infinity;
        
        zoneNodes.forEach(node => {
            minX = Math.min(minX, node.x);
            maxX = Math.max(maxX, node.x);
            minY = Math.min(minY, node.y);
            maxY = Math.max(maxY, node.y);
            minZ = Math.min(minZ, node.z);
            maxZ = Math.max(maxZ, node.z);
        });
        
        // Calculate center and radius
        const center = {
            x: (minX + maxX) / 2,
            y: (minY + maxY) / 2,
            z: (minZ + maxZ) / 2
        };
        
        const radius = Math.max(
            (maxX - minX) / 2,
            (maxY - minY) / 2,
            (maxZ - minZ) / 2
        ) * 1.5; // Add padding
        
        // Create invisible sphere geometry
        const geometry = new THREE.SphereGeometry(radius, 8, 6);
        const material = new THREE.MeshBasicMaterial({
            visible: false, // Make it invisible
            transparent: true,
            opacity: 0.0
        });
        
        const zoneMesh = new THREE.Mesh(geometry, material);
        zoneMesh.position.set(center.x, center.y, center.z);
        zoneMesh.userData = {
            isZone: true,
            zoneNumber: zoneNumber,
            nodes: zoneNodes
        };
        
        Graph.scene().add(zoneMesh);
        zoneMeshes.push(zoneMesh);
    });
}

// Handle Zone Click
function handleZoneClick(zoneNumber, zoneNodes) {
    currentZone = zoneNumber;
    zoneSelectionMode = false;
    
    console.log(`Selected zone ${zoneNumber} with ${zoneNodes.length} nodes`);
    
    // Zoom to zone
    const center = zoneNodes.reduce((acc, node) => ({
        x: acc.x + node.x,
        y: acc.y + node.y,
        z: acc.z + node.z
    }), { x: 0, y: 0, z: 0 });
    
    center.x /= zoneNodes.length;
    center.y /= zoneNodes.length;
    center.z /= zoneNodes.length;
    
    const zoneSize = Math.max(100, zoneNodes.length * 2);
    const cameraDistance = zoneSize * 2;
    
    Graph.cameraPosition(
        { 
            x: center.x + cameraDistance * 0.7, 
            y: center.y + cameraDistance * 0.5, 
            z: center.z + cameraDistance * 0.7 
        },
        center,
        1000
    );
    
    // Update UI state
    updateUIState();
}

// Handle Node Click
function handleNodeClick(node) {
    if (zoneSelectionMode) return; // Ignore node clicks when in zone selection mode
    
    console.log(`Selected node: ${node.id} in zone ${node.zone}`);
    console.log(`Node details:`, {
        label: node.label,
        color: node.color,
        fillcolor: node.fillcolor,
        condition: getNodeCondition(node),
        infection: getInfectionPercentage(node)
    });
    
    // Zoom to node
    const distance = 80;
    const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z);
    const newPos = node.x || node.y || node.z
        ? { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio }
        : { x: 0, y: 0, z: distance };
    
    Graph.cameraPosition(newPos, node, 1000);
}

// Update UI State
function updateUIState() {
    const statusElement = document.getElementById('graph-status') || createStatusElement();
    const colorModeElement = document.getElementById('color-mode-display') || createColorModeDisplay();
    
    if (zoneSelectionMode) {
        statusElement.textContent = 'Mode: Zone Selection - Click on a zone to select it';
        statusElement.style.backgroundColor = '#4CAF50';
    } else {
        const zoneName = ZONE_NAMES[currentZone] || `Zone ${currentZone}`;
        statusElement.textContent = `Mode: Node Selection - Viewing ${zoneName} (${currentZone}). Click on nodes to inspect.`;
        statusElement.style.backgroundColor = '#2196F3';
    }
    
    // Update color mode display
    colorModeElement.textContent = `Color Mode: ${colorMode.charAt(0).toUpperCase() + colorMode.slice(1)} (Press 'C' to toggle)`;
    
    // Update legend description whenever UI state changes
    updateLegendColorDescription();
}

// Create Status Element
function createStatusElement() {
    const statusElement = document.createElement('div');
    statusElement.id = 'graph-status';
    statusElement.style.position = 'absolute';
    statusElement.style.top = '10px';
    statusElement.style.left = '10px';
    statusElement.style.padding = '10px';
    statusElement.style.backgroundColor = '#4CAF50';
    statusElement.style.color = 'white';
    statusElement.style.borderRadius = '5px';
    statusElement.style.fontFamily = 'Arial, sans-serif';
    statusElement.style.zIndex = '1000';
    document.body.appendChild(statusElement);
    return statusElement;
}

// Create Color Mode Display
function createColorModeDisplay() {
    const colorModeElement = document.createElement('div');
    colorModeElement.id = 'color-mode-display';
    colorModeElement.style.position = 'absolute';
    colorModeElement.style.top = '60px';
    colorModeElement.style.left = '10px';
    colorModeElement.style.padding = '10px';
    colorModeElement.style.backgroundColor = '#666';
    colorModeElement.style.color = 'white';
    colorModeElement.style.borderRadius = '5px';
    colorModeElement.style.fontFamily = 'Arial, sans-serif';
    colorModeElement.style.zIndex = '1000';
    document.body.appendChild(colorModeElement);
    return colorModeElement;
}

// Back to Zone Selection
function backToZoneSelection() {
    currentZone = null;
    zoneSelectionMode = true;
    
    // Reset camera to view all zones
    Graph.cameraPosition({ x: 0, y: 0, z: 2000 }, { x: 0, y: 0, z: 0 }, 1000);
    updateUIState();
}

// Color Mode Functions
function toggleColorMode() {
    // Removed 'hybrid'
    const modes = ['zone', 'condition']; 
    const currentIndex = modes.indexOf(colorMode);
    colorMode = modes[(currentIndex + 1) % modes.length];
    
    console.log(`Color mode changed to: ${colorMode}`);
    
    // Test a node to see what color it should be
    const nodes = Graph.graphData().nodes;
    if (nodes && nodes.length > 0) {
        const zoneSet = new Set(nodes.map(node => node.zone));
        const testColor = getNodeColorBasedOnMode(nodes[0], zoneSet.size);
        console.log(`Test node color in ${colorMode} mode:`, testColor, 'Condition:', getNodeCondition(nodes[0]));
    }
    
    updateNodeColors();
    updateUIState(); // Calls updateLegendColorDescription
}

function updateNodeColors() {
    const nodes = Graph.graphData().nodes;
    if (!nodes || nodes.length === 0) return;
    
    const zoneSet = new Set(nodes.map(node => node.zone));
    const numZones = zoneSet.size;

    nodes.forEach(node => {
        const newColor = getNodeColorBasedOnMode(node, numZones);
        node.color = newColor;
        
        // Force update the node in the graph's internal state
        if (Graph && Graph.graphData) {
            node.__threeObj = null; // Clear any cached three.js objects
        }
    });
    
    // Update the instanced mesh colors
    if (instancedMesh && colorAttr) {
        nodes.forEach((node, i) => {
            const color = new THREE.Color(node.color);
            colorAttr.setXYZ(i, color.r, color.g, color.b);
        });
        instancedMesh.instanceColor.needsUpdate = true;
        colorAttr.needsUpdate = true;
    }
    
    // Force the graph to refresh
    if (Graph) {
        // Trigger a refresh of the graph visualization
        Graph.refresh();
    }
}

function getNodeColorBasedOnMode(node, numZones) {
    const zoneIndex = node.zone || 0;
    const zoneColor = getZoneColor(zoneIndex, numZones);
    const conditionColor = getConditionColor(getNodeCondition(node));
    
    let resultColor;
    switch (colorMode) {
        case 'zone':
            resultColor = zoneColor;
            break;
        case 'condition':
            resultColor = conditionColor;
            break;
        case 'hybrid':
            resultColor = blendColors(zoneColor, conditionColor, 0.7);
            break;
        default:
            resultColor = zoneColor;
    }
    
    // Ensure we return a format that THREE.js can use
    return resultColor;
}

function getNodeCondition(node) {
    // Use the color attribute from DOT file as primary indicator
    if (node.color === 'red') return 'bad';
    if (node.color === 'yellow') return 'warning';
    if (node.color === 'green') return 'good';
    
    // Fallback: parse infection percentage from label
    const infectionPercent = getInfectionPercentage(node);
    if (infectionPercent !== null) {
        if (infectionPercent >= 80) return 'bad';
        if (infectionPercent >= 50) return 'warning';
        return 'good';
    }
    
    // Fallback: use fillcolor if color is not set
    if (node.fillcolor === 'red') return 'bad';
    if (node.fillcolor === 'yellow') return 'warning';
    if (node.fillcolor === 'green') return 'good';
    
    // Default to good if no information available
    return 'good';
}

function getInfectionPercentage(node) {
    if (node.label && node.label.includes('Infection:')) {
        const infectionMatch = node.label.match(/Infection:\s*(\d+)%/);
        if (infectionMatch) {
            return parseInt(infectionMatch[1]);
        }
    }
    return null;
}

function getConditionColor(condition) {
    switch (condition) {
        case 'bad': return '#ff4444'; // Red
        case 'warning': return '#ffaa00'; // Yellow
        default: return '#44ff44'; // Green
    }
}

function blendColors(color1, color2, ratio) {
    const c1 = new THREE.Color(color1);
    const c2 = new THREE.Color(color2);
    
    const r = c1.r * ratio + c2.r * (1 - ratio);
    const g = c1.g * ratio + c2.g * (1 - ratio);
    const b = c1.b * ratio + c2.b * (1 - ratio);
    
    // Return as hex string for THREE.js compatibility
    return `#${new THREE.Color(r, g, b).getHexString()}`;
}

// Update Graph
function updateGraph(newData) {
    Graph.graphData(newData);
    
    // Create zone clickable areas
    createZoneClickableAreas(newData.nodes);
    
    // Count zones for dynamic force adjustment
    const zoneSet = new Set();
    newData.nodes.forEach(node => zoneSet.add(node.zone));
    const numZones = zoneSet.size;
    
    // Dynamic force settings based on zone counts
    const baseRepulsion = -50;
    const repulsionStrength = Math.max(baseRepulsion, -20 - (numZones * 3));
    
    Graph.d3Force('charge')
        .strength(repulsionStrength)
        .distanceMax(400);
    
    Graph.d3Force('center')
        .strength(0.01);
    
    Graph.d3Force('link')
        .distance(link => 60)
        .strength(link => 0.3);
    
    // Custom force to maintain zone separation
    Graph.d3Force('zoneSeparation', (alpha) => {
        const nodes = Graph.graphData().nodes;
        const zoneCenters = {};
        
        // Calculate current zone centers
        nodes.forEach(node => {
            if (!zoneCenters[node.zone]) {
                zoneCenters[node.zone] = { x: 0, y: 0, z: 0, count: 0 };
            }
            zoneCenters[node.zone].x += node.x;
            zoneCenters[node.zone].y += node.y;
            zoneCenters[node.zone].z += node.z;
            zoneCenters[node.zone].count++;
        });
        
        // Normalize zone centers
        Object.keys(zoneCenters).forEach(zone => {
            const data = zoneCenters[zone];
            data.x /= data.count;
            data.y /= data.count;
            data.z /= data.count;
        });
        
        // Calculate repulsion between zones
        const zoneKeys = Object.keys(zoneCenters);
        for (let i = 0; i < zoneKeys.length; i++) {
            for (let j = i + 1; j < zoneKeys.length; j++) {
                const zoneA = zoneCenters[zoneKeys[i]];
                const zoneB = zoneCenters[zoneKeys[j]];
                
                const dx = zoneB.x - zoneA.x;
                const dy = zoneB.y - zoneA.y;
                const dz = zoneB.z - zoneA.z;
                const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
                
                // Dynamic minimum distance based on zone count
                const minDistance = 400 + (numZones * 20);
                if (distance < minDistance) {
                    const force = (minDistance - distance) / minDistance * 0.1 * alpha;
                    const forceX = (dx / distance) * force;
                    const forceY = (dy / distance) * force;
                    const forceZ = (dz / distance) * force;
                    
                    // Apply force to all nodes in both zones
                    nodes.forEach(node => {
                        if (node.zone === parseInt(zoneKeys[i])) {
                            node.x -= forceX;
                            node.y -= forceY;
                            node.z -= forceZ;
                        } else if (node.zone === parseInt(zoneKeys[j])) {
                            node.x += forceX;
                            node.y += forceY;
                            node.z += forceZ;
                        }
                    });
                }
            }
        }
        
        // Gentle pull toward original zone center to maintain zone shape
        nodes.forEach(node => {
            if (node.zoneCenter) {
                const dx = node.zoneCenter.x - node.x;
                const dy = node.zoneCenter.y - node.y;
                const dz = node.zoneCenter.z - node.z;
                const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                
                if (dist > 200) {
                    const force = 0.002 * alpha;
                    node.x += dx * force;
                    node.y += dy * force;
                    node.z += dz * force;
                }
            }
        });
    });
    
    Graph.d3VelocityDecay(0.8);
    setTimeout(() => Graph.d3ReheatSimulation(false), 2000);

    // Apply color mode to nodes
    updateNodeColors();

    // Rebuild instanced mesh
    if (instancedMesh) Graph.scene().remove(instancedMesh);

    const { nodes } = newData;
    const geometry = new THREE.SphereGeometry(3, 4, 4);
    const material = new THREE.MeshBasicMaterial({ vertexColors: true });

    instancedMesh = new THREE.InstancedMesh(geometry, material, nodes.length);
    colorAttr = new THREE.InstancedBufferAttribute(new Float32Array(nodes.length * 3), 3);

    nodes.forEach((node, i) => {
        dummy.position.set(node.x, node.y, node.z);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);

        const color = new THREE.Color(node.color);
        colorAttr.setXYZ(i, color.r, color.g, color.b);
    });

    instancedMesh.instanceColor = colorAttr;
    instancedMesh.frustumCulled = true;
    Graph.scene().add(instancedMesh);
    
    // Initialize UI
    updateUIState();
}

// Poll DOT Files
async function pollDotFiles(url, interval = 60000) {
    try {
        const res = await fetch(url, { cache: "no-store" });
        const newDotText = await res.text();

        if (newDotText !== lastDotText) {
            lastDotText = newDotText;
            const graph = read(newDotText);
            const { nodes, links } = convertGraph(graph);
            updateGraph({ nodes, links });
        }
    } catch (err) {
        console.error('Failed to fetch or parse DOT:', err);
    }
    setTimeout(() => pollDotFiles(url, interval), interval);
}

// ForceGraph3D Setup
const elem = document.getElementById('3d-graph');
Graph = ForceGraph3D()(elem)
    .nodeLabel('id')
    .nodeThreeObject(node => {
        // Detect label nodes (e.g., zone0_label)
        if (node.id.endsWith('_label')) {
            const sprite = new SpriteText(node.label || node.id);
            sprite.color = 'white';
            sprite.textHeight = 30;
            sprite.material.depthWrite = false; // Keeps text visible through objects
            sprite.position.y += 10; //lift label slightly above cluster
            return sprite;
        }
        // Default nodes → handled by built-in sphere rendering
        //return null;
        const label = new SpriteText(node.label || node.id);
        label.color = 'white';
        label.textHeight = 6;   // Smaller than zone labels
        label.material.depthWrite = false; // Makes text always visible
        label.position.y = 12;  // Lift label above the node sphere

        return label;
    })
    .nodeThreeObjectExtend(true)
    .linkDirectionalParticles(0)
    .linkWidth(0.5)
    .linkOpacity(0.4)
    .linkColor(link => {
        const sourceZone = parseInt(link.source.id.match(/zone(\d+)_node/)[1]);
        const zoneSet = new Set();
        Graph.graphData().nodes.forEach(node => {
            const zoneMatch = node.id.match(/zone(\d+)_node/);
            if (zoneMatch) zoneSet.add(parseInt(zoneMatch[1]));
        });
        return getZoneColor(sourceZone, zoneSet.size);
    })
    .nodeColor(node => {
        // Compute color dynamically based on current mode
        if (!node.zone) return '#ccc'; // fallback
        
        const zoneSet = new Set();
        Graph.graphData().nodes.forEach(n => {
            const match = n.id.match(/zone(\d+)_node/);
            if (match) zoneSet.add(parseInt(match[1]));
        });
        
        return getNodeColorBasedOnMode(node, zoneSet.size);
    })
    .linkMaterial(() => new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.4
    }))
    .onNodeClick((node, event) => {
        event.stopPropagation();
        handleNodeClick(node);
    });

// Click handler for the graph container to detect zone clicks
Graph.onBackgroundClick((event) => {
    if (!zoneSelectionMode) return;
    
    const mouse = new THREE.Vector2();
    const rect = elem.getBoundingClientRect();
    
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, Graph.camera());
    
    // Check for zone mesh intersections
    const intersects = raycaster.intersectObjects(zoneMeshes);
    
    if (intersects.length > 0) {
        const zoneMesh = intersects[0].object;
        handleZoneClick(zoneMesh.userData.zoneNumber, zoneMesh.userData.nodes);
    }
});

// Lighting
Graph.scene().add(new THREE.AmbientLight(0x404040, 1));
const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(100, 100, 100);
Graph.scene().add(dirLight);

// Responsive
window.addEventListener('resize', () => {
    Graph.width(window.innerWidth);
    Graph.height(window.innerHeight);
});

// Start
createLegend(); // Initialize the Legend UI
pollDotFiles('/test1.dot');

// Zone Navigation
function zoomToZone(zoneNumber) {
    const nodes = Graph.graphData().nodes;
    const zoneNodes = nodes.filter(node => {
        const zoneMatch = node.id.match(/zone(\d+)_node/);
        return zoneMatch && parseInt(zoneMatch[1]) === zoneNumber;
    });
    
    if (zoneNodes.length > 0) {
        handleZoneClick(zoneNumber, zoneNodes);
    }
}

// Add keyboard controls
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' || event.key === 'Backspace') {
        backToZoneSelection();
    } else if (event.key === 'c' || event.key === 'C') {
        toggleColorMode();
    } else if (event.key >= '0' && event.key <= '9') {
        zoomToZone(parseInt(event.key));
    } else if (event.key >= 'a' && event.key <= 'j') { // Keys 'a' through 'j' map to zones 10 through 19
        const zoneNumber = event.key.charCodeAt(0) - 'a'.charCodeAt(0) + 10;
        zoomToZone(zoneNumber);
    }
});

console.log('Press keys 0-9 (for Zones 0-9) or a-j (for Zones 10-19) to zoom to different zones');
console.log('Press Escape or Backspace to return to zone selection');
console.log('Press C to toggle color modes (Zone/Condition)');