# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, interactive color wheel, and AI-powered color recommendations based on color theory.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Visual color selection with an intuitive circular interface
- **Dual Selection Modes**:
  - **Free Selection Mode**: Click anywhere on the color wheel to freely choose colors
  - **Smart Recommendation Mode**: Select a base color and get AI-recommended harmonious color palettes
- **Color Harmony Algorithms**: Based on professional color theory including:
  - Complementary Colors (180° apart)
  - Analogous Colors (adjacent on wheel)
  - Split Complementary
  - Triadic (120° apart)
  - Tetradic (rectangular)
  - Monochromatic (same hue, different saturation/lightness)
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Testing

Run the color recommendation algorithm tests:

```bash
npx ts-node src/lib/colorRecommendation.test.ts
```

Or use the browser console to run tests when the app is loaded:

```javascript
// Open browser console and run:
import('./lib/colorRecommendation.test.ts').then(m => m.results)
```

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Color Selection Guide

### Free Selection Mode
1. Switch to "Free Selection" mode
2. Click on the color wheel to select colors
3. Click on selected color indicators to remove them
4. Selected colors are automatically applied to the gradient

### Smart Recommendation Mode
1. Switch to "Smart Recommendation" mode
2. Click on the color wheel to select a base color
3. The system will automatically generate harmonious color palettes
4. Choose from 6 different harmony types:
   - **Complementary**: High contrast, opposite on color wheel
   - **Analogous**: Smooth transition, adjacent colors
   - **Split Complementary**: Balanced contrast with variety
   - **Triadic**: Vibrant and balanced, 120° apart
   - **Tetradic**: Rich and complex, rectangular arrangement
   - **Monochromatic**: Clean and unified, same hue variations
5. Click "Apply Recommended Colors" to use the generated palette

## Color Theory Implementation

The color recommendation system is based on established color theory principles:

- **HSV/HSL Color Space**: Used for intuitive color manipulation
- **Color Wheel Geometry**: Harmonies calculated using angular relationships
- **Golden Ratio**: Applied for balanced color distribution
- **Perceptual Uniformity**: Colors optimized for human visual perception

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/            # React components
│   ├── ui/               # UI primitives
│   ├── ColorWheel.tsx    # Interactive color wheel
│   └── ColorSelector.tsx # Color selection with modes
├── hooks/                # Custom React hooks
│   └── useGradientGenerator.tsx
├── lib/                  # Utility functions
│   ├── services/        # Business logic
│   ├── colorRecommendation.ts  # Color theory algorithms
│   ├── colorRecommendation.test.ts  # Algorithm tests
│   ├── constants.ts     # Color presets
│   └── utils.ts         # Helper functions
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Color Theory References

- [Color Wheel Theory - Adobe](https://color.adobe.com/create/color-wheel)
- [Color Harmony - Pantone](https://www.pantone.com/articles/technical/color-rule)
- [The Science of Color Harmony](https://www.sciencedirect.com/topics/computer-science/color-harmony)
