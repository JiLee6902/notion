const fs = require('fs');
const path = require('path');
const JavaScriptObfuscator = require('javascript-obfuscator');
const obfuscatorConfig = require('./obfuscator.config');

// Get app name from command line arguments
const appArg = process.argv[2];
const validApps = ['client-api', 'cms-api', 'background-worker', 'payment-processor', "notification"];

// Directory containing compiled JavaScript files
const distDir = path.join(__dirname, 'dist');

// Function to recursively find all JavaScript files
function findJsFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      findJsFiles(filePath, fileList);
    } else if (file.endsWith('.js')) {
      fileList.push(filePath);
    }
  });

  return fileList;
}

// Function to obfuscate a single file
function obfuscateFile(filePath) {
  console.log(`Obfuscating: ${filePath}`);

  try {
    const code = fs.readFileSync(filePath, 'utf8');
    const obfuscatedCode = JavaScriptObfuscator.obfuscate(code, obfuscatorConfig).getObfuscatedCode();
    fs.writeFileSync(filePath, obfuscatedCode);
    console.log(`Successfully obfuscated: ${filePath}`);
  } catch (error) {
    console.error(`Error obfuscating ${filePath}:`, error);
  }
}

// Main function
function main() {
  console.log('Starting JavaScript obfuscation process...');

  // Check if dist directory exists
  if (!fs.existsSync(distDir)) {
    console.error(`Error: Directory ${distDir} does not exist. Build the project first.`);
    process.exit(1);
  }

  // Determine which directory to obfuscate
  let targetDir = distDir;
  if (appArg) {
    if (!validApps.includes(appArg)) {
      console.error(`Error: Invalid app name "${appArg}". Valid options are: ${validApps.join(', ')}`);
      process.exit(1);
    }

    targetDir = path.join(distDir, 'apps', appArg);

    if (!fs.existsSync(targetDir)) {
      console.error(`Error: Directory ${targetDir} does not exist. Build the app first.`);
      process.exit(1);
    }

    console.log(`Obfuscating only the ${appArg} app...`);
  } else {
    console.log('No app specified. Obfuscating all JavaScript files in the dist directory...');
  }

  // Find all JavaScript files
  const jsFiles = findJsFiles(targetDir);
  console.log(`Found ${jsFiles.length} JavaScript files to obfuscate.`);

  // Obfuscate each file
  jsFiles.forEach(obfuscateFile);

  console.log('JavaScript obfuscation completed.');
}

main();
