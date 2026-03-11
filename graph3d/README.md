# Visualization Project

Below are the steps to set up the environment, clone the repository, and run the project.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Setup Instructions](#setup-instructions)
  - [Cloning the Repository](#cloning-the-repository)
  - [Setting Up the Project](#setting-up-the-project)
  - [Running the Project](#running-the-project)
- [Test and Debugging](#test-and-debugging)

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v16 or later)
- [Git](https://git-scm.com/)
- [Vite](https://vitejs.dev/)

To check if you have Node.js, run:
```bash
node -v
```
## Setup Instructions
### Cloning the Repository

- In your terminal, clone the github repository
- Navigate to the project directory

### Setting up the project

- Install the project dependencies with npm(Node package manager):
```bash
npm install
```
- This will insatll all the required dependencies as defined in the package.json
- If you want to install any specific dependencies, use the folllowing command:
```bash
npm install your-dependency
```

### Running the Project

- Once the dependencies are all set, you can start the development server with Vite:
```bash
npm run dev
```
- Open the url it outputs, on your browser  

- You only need to do this once, then keep the server running if you make changes to the code since the server should automatically reload according to any changes

- you can kill the server with ctrl + C after you are done with the development process

## Test and Debugging

Project not starting after running 'npm run dev'

- Ensure you have insatlled all the dependencies
- Check the terminal and the web inspector for any error messages, which might point to any missing dependencies or configuration issues

Page not rendering correctly

- Check Vite output on the terminal for any messages related to building or bundling process

Issues with npm or Node.js

- Ensure you are using a compatible version of Node.js and npm (Check the project's 'package.json' for any specific versions)
- If you are encountering issues related to permissions, try running the command with 'sudo'


