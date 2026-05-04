import * as faceapi from 'face-api.js';

const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';

export const loadModels = async () => {
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
  ]);
};

export const getFaceDescriptors = async (videoElement: HTMLVideoElement) => {
  const detections = await faceapi
    .detectAllFaces(videoElement, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptors();
  
  return detections;
};

export const createMatcher = (users: any[]) => {
  if (!users || users.length === 0) return null;
  
  const labeledDescriptors = users.map(user => {
    // Parse descriptors back to Float32Array if they are stored as regular arrays
    const descriptors = user.descriptors.map((d: any) => new Float32Array(Object.values(d)));
    return new faceapi.LabeledFaceDescriptors(user.name, descriptors);
  });

  return new faceapi.FaceMatcher(labeledDescriptors, 0.6);
};
