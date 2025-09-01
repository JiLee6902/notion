// Test script for Kakao Map Library
// This script tests basic functionality of the Kakao Map lib

const { exec } = require('child_process');
const fs = require('fs');

console.log('🚀 Testing Kakao Map Library...');

// Test 1: Check if lib can be compiled
console.log('\n📦 Test 1: Compiling Kakao Map Library...');
exec('npx tsc --project libs/kakao-map/tsconfig.lib.json --noEmit', (error, stdout, stderr) => {
  if (error) {
    console.log('❌ Compilation failed:');
    console.error(error);
    return;
  }

  if (stderr) {
    console.log('⚠️ Compilation warnings:');
    console.error(stderr);
  }

  console.log('✅ Compilation successful!');

  // Test 2: Check if all exports are available
  console.log('\n📤 Test 2: Checking exports...');
  try {
    // This would be done in a real Node.js environment
    const indexContent = fs.readFileSync('libs/kakao-map/src/index.ts', 'utf8');

    const requiredExports = [
      'interfaces/kakao-map.interface',
      'dto/kakao-map.dto',
      'kakao-map.service',
      'kakao-map.module'
    ];

    let allExportsFound = true;
    requiredExports.forEach(exportName => {
      if (indexContent.includes(exportName)) {
        console.log(`✅ Export found: ${exportName}`);
      } else {
        console.log(`❌ Export missing: ${exportName}`);
        allExportsFound = false;
      }
    });

    if (allExportsFound) {
      console.log('✅ All exports are properly defined!');
    }

  } catch (err) {
    console.log('❌ Error checking exports:', err.message);
  }

  // Test 3: Verify file structure
  console.log('\n📁 Test 3: Verifying file structure...');
  const requiredFiles = [
    'libs/kakao-map/src/index.ts',
    'libs/kakao-map/src/kakao-map.module.ts',
    'libs/kakao-map/src/kakao-map.service.ts',
    'libs/kakao-map/src/interfaces/kakao-map.interface.ts',
    'libs/kakao-map/src/dto/kakao-map.dto.ts',
    'libs/kakao-map/tsconfig.lib.json'
  ];

  let allFilesExist = true;
  requiredFiles.forEach(filePath => {
    if (fs.existsSync(filePath)) {
      console.log(`✅ File exists: ${filePath}`);
    } else {
      console.log(`❌ File missing: ${filePath}`);
      allFilesExist = false;
    }
  });

  if (allFilesExist) {
    console.log('✅ All required files are present!');
  }

  // Test 4: Check TypeScript path mapping
  console.log('\n🔗 Test 4: Checking TypeScript path mapping...');
  try {
    const tsconfigContent = fs.readFileSync('tsconfig.json', 'utf8');

    if (tsconfigContent.includes('@watch/kakao-map')) {
      console.log('✅ TypeScript path mapping is configured!');
    } else {
      console.log('❌ TypeScript path mapping is missing!');
    }

  } catch (err) {
    console.log('❌ Error checking tsconfig:', err.message);
  }

  console.log('\n🎉 Kakao Map Library test completed!');
  console.log('\n📋 Usage example:');
  console.log(`
// Import in your NestJS app:
import { KakaoMapModule, KakaoMapService } from '@watch/kakao-map';

// Add to your module:
@Module({
  imports: [KakaoMapModule],
  // ... other module config
})

// Use in your service:
constructor(private readonly kakaoMapService: KakaoMapService) {}

async searchPlaces() {
  const result = await this.kakaoMapService.searchPlacesByKeyword('카카오프렌즈', {
    coordinates: { latitude: 37.514322572335935, longitude: 127.06283102249932 },
    radius: 20000
  });
  return result;
}
`);

});
