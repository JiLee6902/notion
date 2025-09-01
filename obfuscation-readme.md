# JavaScript Obfuscation

This project uses [javascript-obfuscator](https://github.com/javascript-obfuscator/javascript-obfuscator) to obfuscate the compiled JavaScript code. This document explains how the obfuscation is set up and how to use it.

## Overview

JavaScript obfuscation is a technique used to make JavaScript code harder to understand and reverse engineer. It transforms the code into a functionally equivalent version that is much more difficult to read and analyze.

## Configuration

The obfuscation configuration is defined in `obfuscator.config.js` in the root directory of the project. This file contains various options that control how the code is obfuscated. You can modify these options to adjust the level of obfuscation according to your needs.

For a complete list of available options and their descriptions, see the [javascript-obfuscator documentation](https://github.com/javascript-obfuscator/javascript-obfuscator#javascript-obfuscator-options).

## Automatic Obfuscation

The obfuscation process is automatically triggered after building any of the apps in the project. When you run a build command like `npm run build:client-api`, the corresponding post-build script will automatically run the obfuscation for that app.

## Manual Obfuscation

You can also manually obfuscate the JavaScript code using the following npm scripts:

- `npm run obfuscate`: Obfuscate all JavaScript files in the dist directory
- `npm run obfuscate:client-api`: Obfuscate only the client-api app
- `npm run obfuscate:cms-api`: Obfuscate only the cms-api app
- `npm run obfuscate:background-worker`: Obfuscate only the background-worker app
- `npm run obfuscate:payment-processor`: Obfuscate only the payment-processor app

## How It Works

The obfuscation process is implemented in `obfuscate.js` in the root directory of the project. This script:

1. Recursively finds all JavaScript files in the specified directory
2. Reads each file and obfuscates the code using the configuration from `obfuscator.config.js`
3. Writes the obfuscated code back to the original file

## Customizing Obfuscation

If you need to customize the obfuscation process, you can:

1. Modify the options in `obfuscator.config.js` to adjust the level of obfuscation
2. Edit `obfuscate.js` to change how files are found and processed
3. Update the npm scripts in `package.json` to change when obfuscation is triggered

## Troubleshooting

If you encounter issues with the obfuscation process:

1. Check the console output for error messages
2. Verify that the dist directory exists and contains JavaScript files
3. Try running the obfuscation script manually with `node obfuscate.js`
4. Check if the obfuscation configuration is valid
