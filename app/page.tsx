import FaceDirectionDetector from "@/components/face-direction-detector"

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-gray-100">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">Face Direction Detector</h1>
      <FaceDirectionDetector />
    </main>
  )
}
