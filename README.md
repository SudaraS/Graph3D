# 3D Graph Visualization in the Web Browser

**Version 1.0, February 24th, 2025**  
**Prepared By:** Prasiddhi Upadhyay, Sudara Subhawickrama, and Brandon Sharp  

> ⚠️ **Repository Note**  
> This repository contains a **cleaned and organized version** of our Senior Computer Science Project developed at Southern Illinois University Edwardsville.  
>  
> The original development repository included experimental files, intermediate prototypes, and iterative commits created during the development process. This version has been streamlined to highlight the core implementation and make the project easier to review and run.
---

## Table of Contents

1. [Introduction](#1-introduction)  
   1.1 [Purpose](#11-purpose)  
   1.2 [Scope](#12-scope)  
   1.3 [Definitions, Acronyms, and Abbreviations](#13-definitions-acronyms-and-abbreviations)  
   1.4 [References](#14-references)  
   1.5 [Overview](#15-overview)  

2. [General Description](#2-general-description)  
   2.1 [Product Perspective](#21-product-perspective)  
   2.2 [Product Features](#22-product-features)  
   2.3 [User Needs](#23-user-needs)  
   2.4 [Constraints](#24-constraints)  

3. [Specific Requirements](#3-specific-requirements)  
   3.1 [External Interfaces](#31-external-interfaces)  
   3.2 [Functional Requirements](#32-functional-requirements)  
   3.3 [Non-Functional Requirements](#33-non-functional-requirements)  
   3.4 [Performance Requirements](#34-performance-requirements)  
   3.5 [Design Constraints](#35-design-constraints)  

4. [Additional Requirements](#4-additional-requirements)  
   4.1 [Attributes](#41-attributes)  
   4.2 [Future Considerations](#42-future-considerations)  

5. [Appendices](#5-appendices)  
   5.1 [Glossary](#51-glossary)  
   5.2 [References](#52-references)  
   5.3 [Other Relevant Material](#53-other-relevant-material)  

---

## 1. Introduction

### 1.1 Purpose
This project explores rendering and interacting with graph-based data structures in a 3D web environment. Nodes and edges are visualized in an interactive scene, allowing users to explore relationships within complex datasets. The system leverages modern web technologies and GPU-based rendering to efficiently visualize graph structures directly in the browser.

### 1.2 Scope
The scope of this project is to develop a high-performance 3D graph visualization tool designed to help engineers and users analyze complex relationships within systems built using the **steady_state** framework. The software will render interactive 3D graphs within web browsers using **WebGPU** for rendering and **WebAssembly (Wasm)** for computational efficiency.

### 1.3 Definitions, Acronyms, and Abbreviations
- **3D Graph Visualization Tool**: A software tool designed to render interactive 3D visualizations of graph data.
- **DOT File**: A plain-text graph description file format used by Graphviz.
- **WebGPU**: A modern graphics API for rendering 3D graphics in web browsers.
- **WebAssembly (Wasm)**: A binary instruction format for running code in web browsers at near-native speed.

### 1.4 References
- [Rust for Programmers](https://www.codecademy.com/enrolled/courses/rust-for-programmers)  
- [WebGPU API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API)  
- [Learn wgpu](https://sotrh.github.io/learn-wgpu/#what-is-wgpu)  

### 1.5 Overview
This document outlines the development of a high-performance 3D graph visualization tool designed for systems built using the **steady_state** framework. It details the software's functional and non-functional requirements, system features, design constraints, and performance objectives.

---

## 2. General Description

### 2.1 Product Perspective
The 3D graph visualization tool is designed as a client-side application that integrates with systems built using the **steady_state** framework. It visualizes relationships in real-time, helping users explore complex system interactions.

### 2.2 Product Features
- **3D Rendering**: Nodes as spheres and edges as dynamic lines or cylinders.  
- **Real-time Updates**: Poll servers at configurable intervals (40ms to 1 second).  
- **WebAssembly Integration**: Efficient parsing and delta computation.  
- **Interactive Features**: Pan, zoom, and rotate the 3D scene.  

### 2.3 User Needs
- Fast and efficient visualization of large graphs.  
- Cross-platform and browser-based accessibility.  

### 2.4 Constraints
- Web-based architecture using WebAssembly and WebGPU.  
- Limited to modern browsers supporting WebGPU.  

---

## 3. Specific Requirements

### 3.1 External Interfaces
- **Interaction with Servers**: Poll servers for DOT files and compute deltas.  
- **Interaction with Web Browser**: Render 3D graphs using WebGPU.  
- **Interaction with Users**: Provide intuitive controls for panning, zooming, and rotating.  

### 3.2 Functional Requirements
- Graph data retrieval, parsing, and delta computation.  
- Real-time updates and 3D rendering.  
- User interaction and filtering capabilities.  

### 3.3 Non-Functional Requirements
- Performance, scalability, efficiency, and reliability.  
- Compatibility with modern web browsers.  

### 3.4 Performance Requirements
- Render up to 64 nodes (stretch goal: 1,000 nodes).  
- Smooth user interaction with minimal input lag.  

### 3.5 Design Constraints
- Web-based architecture using WebAssembly and WebGPU.  
- Use of Rust and WebGPU for rendering.  

---

## 4. Additional Requirements

### 4.1 Attributes
- Scalability, responsiveness, modularity, and cross-browser compatibility.  
- Open-source under the MIT license.  

### 4.2 Future Considerations
- Multi-server support, advanced graph layout algorithms, and augmented reality (AR) support.  

---

## 5. Appendices

### 5.1 Glossary
- **steady_state**: A Rust-based framework for building concurrent systems.  
- **WebGPU**: A modern graphics API for high-performance rendering.  
- **WebAssembly**: A binary instruction format for efficient computation.  

### 5.2 References
- [Rust Documentation](https://doc.rust-lang.org/)  
- [WebGPU Fundamentals](https://webgpufundamentals.org/)  

### 5.3 Other Relevant Material
- [Graphviz Documentation](https://graphviz.org/)  
- [WebAssembly Specification](https://webassembly.org/)  

---

**License:** MIT  
**Developed By:** Prasiddhi Upadhyay, Sudara Subhawickrama, and Brandon Sharp  
