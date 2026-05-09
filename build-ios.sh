#!/bin/bash
# Kink Mentor — iOS Build Script
# Run this on macOS with Xcode installed

set -e

echo "=== Kink Mentor iOS Build ==="

# Check dependencies
if ! command -v xcodebuild &> /dev/null; then
    echo "❌ Xcode not found. Install from App Store."
    exit 1
fi

if ! command -v pod &> /dev/null; then
    echo "📦 Installing CocoaPods..."
    sudo gem install cocoapods
fi

# Navigate to project
cd "$(dirname "$0")"

# Build web
echo "🔨 Building web..."
npm run build

# Sync to iOS
echo "📱 Syncing to iOS..."
npx cap sync ios

# Install pods
echo "📦 Installing CocoaPods dependencies..."
cd ios/App
pod install
cd ../..

# Open in Xcode
echo "🍎 Opening Xcode..."
open ios/App/App.xcworkspace

echo ""
echo "✅ Done! In Xcode:"
echo "   1. Select your team (Signing & Capabilities)"
echo "   2. Change Bundle Identifier if needed"
echo "   3. Select target device or simulator"
echo "   4. Product → Archive to build for distribution"
echo ""
echo "For App Store: Product → Archive → Distribute App → App Store Connect"
