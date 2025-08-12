"use client"

import type React from "react"
import { useRef, useEffect, useState, useCallback } from "react"
import Webcam from "react-webcam"

// Declare global MediaPipe objects to satisfy TypeScript
declare global {
  interface Window {
    FaceMesh: any
    Camera: any
  }
}

const FaceDirectionDetector: React.FC = () => {
  const webcamRef = useRef<Webcam>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [direction, setDirection] = useState<string>("Loading MediaPipe libraries...")
  const [isWebcamReady, setIsWebcamReady] = useState(false)
  const faceMeshRef = useRef<any | null>(null) // Will store the FaceMesh instance
  const cameraRef = useRef<any | null>(null) // Will store the Camera instance

  // State to track if MediaPipe libraries are loaded
  const [areMediaPipeLibsLoaded, setAreMediaPipeLibsLoaded] = useState(false)

  // Effect to check if MediaPipe libraries are available on the window object
  useEffect(() => {
    const checkLibs = () => {
      if (typeof window !== "undefined" && window.FaceMesh && window.Camera) {
        setAreMediaPipeLibsLoaded(true)
        setDirection("Loading camera...")
      } else {
        // Retry checking after a short delay if not loaded yet
        setTimeout(checkLibs, 100)
      }
    }
    checkLibs()
  }, [])

  // Callback for FaceMesh results
  const onResults = useCallback((results: any) => {
    if (!canvasRef.current || !webcamRef.current?.video) return

    const videoWidth = webcamRef.current.video.videoWidth
    const videoHeight = webcamRef.current.video.videoHeight

    canvasRef.current.width = videoWidth
    canvasRef.current.height = videoHeight

    const canvasElement = canvasRef.current
    const canvasCtx = canvasElement.getContext("2d")

    if (!canvasCtx) return

    canvasCtx.save()
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height)
    // Flip the canvas horizontally to match the mirrored webcam feed
    canvasCtx.translate(canvasElement.width, 0)
    canvasCtx.scale(-1, 1)

    if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
      const landmarks = results.multiFaceLandmarks[0] // Get landmarks for the first detected face

      // Calculate the horizontal bounding box of the face
      let minX = Number.POSITIVE_INFINITY,
        maxX = Number.NEGATIVE_INFINITY
      for (const landmark of landmarks) {
        minX = Math.min(minX, landmark.x)
        maxX = Math.max(maxX, landmark.x)
      }

      // Calculate the normalized center X-coordinate of the face
      const faceCenterXNormalized = (minX + maxX) / 2

      // Get the normalized X-coordinate of the nose tip (landmark index 1)
      const noseTip = landmarks[1]
      const noseTipXNormalized = noseTip.x

      // Define a threshold for direction detection (e.g., 5% of the normalized image width)
      // This threshold determines how much the nose tip needs to deviate from the face center
      // to be considered "looking left" or "looking right".
      const thresholdNormalized = 0.05

      // Determine face direction based on nose tip position relative to face center
      if (noseTipXNormalized < faceCenterXNormalized - thresholdNormalized) {
        // If nose tip is significantly to the left of the face center, the head is turned right
        setDirection("Looking Right")
      } else if (noseTipXNormalized > faceCenterXNormalized + thresholdNormalized) {
        // If nose tip is significantly to the right of the face center, the head is turned left
        setDirection("Looking Left")
      } else {
        // Otherwise, the head is facing forward
        setDirection("Looking Center")
      }
    } else {
      setDirection("No face detected")
    }
    canvasCtx.restore()
  }, [])

  // Effect to initialize FaceMesh instance once libraries are loaded
  useEffect(() => {
    if (areMediaPipeLibsLoaded && !faceMeshRef.current) {
      faceMeshRef.current = new window.FaceMesh({
        locateFile: (file: string) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/${file}`
        },
      })

      faceMeshRef.current.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      })

      faceMeshRef.current.onResults(onResults)
    }

    return () => {
      if (faceMeshRef.current) {
        faceMeshRef.current.close()
        faceMeshRef.current = null
      }
    }
  }, [areMediaPipeLibsLoaded, onResults])

  // Callback for when webcam media stream is successfully accessed
  const handleUserMedia = useCallback(() => {
    setIsWebcamReady(true)
  }, [])

  // Effect to initialize and start the Camera feed to FaceMesh
  useEffect(() => {
    const videoElement = webcamRef.current?.video
    const faceMeshInstance = faceMeshRef.current

    // Start camera only when webcam is ready, FaceMesh instance is initialized, and Camera constructor is loaded
    if (isWebcamReady && videoElement && faceMeshInstance && areMediaPipeLibsLoaded) {
      cameraRef.current = new window.Camera(videoElement, {
        onFrame: async () => {
          if (videoElement) {
            await faceMeshInstance.send({ image: videoElement })
          }
        },
        width: 640,
        height: 480,
      })
      cameraRef.current.start()
      setDirection("Looking Center")

      return () => {
        if (cameraRef.current) {
          cameraRef.current.stop()
          cameraRef.current = null
        }
      }
    }
  }, [isWebcamReady, areMediaPipeLibsLoaded]) // Depend on libs being loaded

  return (
    <div className="flex flex-col items-center p-4 bg-white rounded-lg shadow-lg">
      <div className="relative w-[640px] h-[480px] bg-black rounded-md overflow-hidden">
        <Webcam
          ref={webcamRef}
          mirrored={true}
          videoConstraints={{ width: 640, height: 480, facingMode: "user" }}
          className="absolute top-0 left-0 w-full h-full object-cover"
          onUserMedia={handleUserMedia}
          onUserMediaError={(error) => {
            console.error("Webcam error:", error)
            setDirection("Error: Could not access webcam. Please ensure camera permissions are granted.")
          }}
        />
        {/* Canvas is used by MediaPipe internally for processing, even if not drawing */}
        <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full z-10" />
      </div>
      <p className="mt-4 text-2xl font-semibold text-gray-800">{direction}</p>
    </div>
  )
}

export default FaceDirectionDetector
