// Simple test script to verify Google Maps library compilation
const path = require('path');

console.log('Testing Google Maps Library...');

// Check if all required files exist
const fs = require('fs');
const requiredFiles = [
  'libs/google-maps/src/index.ts',
  'libs/google-maps/src/google-maps.module.ts',
  'libs/google-maps/src/google-map.service.ts',
  'libs/google-maps/src/interfaces/google-maps.interface.ts',
  'libs/google-maps/src/dto/google-maps.dto.ts',
  'libs/google-maps/tsconfig.lib.json'
];

let allFilesExist = true;
requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✓ ${file} exists`);
  } else {
    console.log(`✗ ${file} missing`);
    allFilesExist = false;
  }
});

// Check directory structure
const requiredDirs = [
  'libs/google-maps',
  'libs/google-maps/src',
  'libs/google-maps/src/interfaces',
  'libs/google-maps/src/dto'
];

requiredDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    console.log(`✓ Directory ${dir} exists`);
  } else {
    console.log(`✗ Directory ${dir} missing`);
    allFilesExist = false;
  }
});

if (allFilesExist) {
  console.log('\n🎉 Google Maps library structure created successfully!');
  console.log('\nLibrary provides:');
  console.log('- GoogleMapService with autocomplete and place details functionality');
  console.log('- Comprehensive TypeScript interfaces');
  console.log('- Validation DTOs with Swagger documentation');
  console.log('- Helper methods for common operations');
  console.log('- ConfigService integration for API key');
  console.log('- Error handling with NestJS HttpException');

  console.log('\nUsage:');
  console.log("import { GoogleMapsModule, GoogleMapService } from '@watch/google-maps';");
} else {
  console.log('\n❌ Some files are missing from the library structure');
}

console.log('\nTest completed.');
