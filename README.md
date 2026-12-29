# LinkForge

LinkForge uses [React](https://react.dev/) for its web interface and [Express.js](https://expressjs.com/) on [Node.js](https://nodejs.org/) to handle requests from the browser.

## Local development

The application source and `package.json` files are not included yet. Once they are available, use the steps below for an npm-based setup.

1. Install Node.js and npm. Check that both are available in your terminal.

   ```sh
   node --version
   npm --version
   ```

   On Windows, if PowerShell blocks `npm.ps1`, use `npm.cmd` in place of `npm` throughout this guide. For example, run `npm.cmd --version`.

2. Open the directory containing `package.json`. If the frontend and backend are separate packages, open a terminal in each directory.

3. Install dependencies and list the available scripts.

   ```sh
   npm install
   npm run
   ```

4. Start each package using its listed development script. For example, if `dev` is listed, run `npm run dev`. If the package defines `start` instead, run `npm start`.

5. Open the local URL printed by the React development server. Keep the Express server running while using features that make API requests.
