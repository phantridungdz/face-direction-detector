## Face Direction Detector

A minimal Next.js app that uses MediaPipe Face Mesh and the webcam to detect whether a user is looking Left, Right, or Center.

### Features
- **Real-time detection**: Uses MediaPipe Face Mesh to estimate head direction from landmarks
- **Simple UI**: Live mirrored webcam preview with clear text status
- **Client-only**: Runs fully in the browser; no server processing

### Tech stack
- **Framework**: Next.js 15 (App Router), React 19
- **Styling**: Tailwind CSS 4
- **Media**: MediaPipe Face Mesh, react-webcam
- **UI Primitives**: Radix/shadcn-like components present in `components/ui/`

### Quick start
```bash
# install deps (recommended)
pnpm install

# start dev server
pnpm dev
# open http://localhost:3000
```

- The app requests camera permission on first load. Approve to start detection.
- For non-local deployments, use HTTPS. Browsers block camera access on insecure origins.

### How it works
1. **MediaPipe scripts** are injected globally in `app/layout.tsx` via Next `Script` tags:
   - `public/libs/mediapipe/face_mesh.js`
   - `public/libs/mediapipe/camera_utils.js`
2. After scripts load, the component `components/face-direction-detector.tsx`:
   - Initializes `FaceMesh` and a `Camera` that feeds frames from the `<Webcam/>` element
   - Receives `onResults` callbacks with facial landmarks
   - Computes face center from min/max X of landmarks and compares the nose tip (index 1) to the center
   - Applies a small threshold (≈0.05 normalized width) to classify: **Looking Left**, **Looking Right**, or **Looking Center**

### Key files
- `app/page.tsx`: Renders the detector page
- `app/layout.tsx`: Loads MediaPipe scripts before interactive
- `components/face-direction-detector.tsx`: Core detection logic and UI
- `public/libs/mediapipe/*`: Bundled MediaPipe assets
- `next.config.mjs`: Build configuration (ignores type and ESLint errors during builds; images unoptimized)

### Use the component elsewhere
```tsx
import FaceDirectionDetector from "@/components/face-direction-detector";

export default function Demo() {
  return <FaceDirectionDetector />;
}
```

### Build and run
```bash
# production build
pnpm build
pnpm start
```

### Troubleshooting
- **No camera feed**: Ensure the browser has permission, and you are on `http://localhost` or an HTTPS origin
- **Blank or mirrored confusion**: The preview is mirrored to match typical selfie view; the logic accounts for this
- **Face not detected**: Improve lighting, center the face, and ensure only one face is in frame (configured for `maxNumFaces: 1`)
- **Scripts not loading**: Confirm the `<Script>` tags in `app/layout.tsx` are present and `public/libs/mediapipe/*` exists

### License
Specify your license here (e.g., MIT).
