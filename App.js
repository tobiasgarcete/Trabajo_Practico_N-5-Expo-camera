import React, { useState, useEffect, useRef } from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { Camera, CameraType, FaceDetector } from "expo-camera";

export default function App() {
  const [hasPermission, setHasPermission] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const cameraRef = useRef(null);

  // Pedir permisos de cámara
  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === "granted");
    })();
  }, []);

  // Manejar detección de rostro
  const handleFacesDetected = ({ faces }) => {
    if (faces.length > 0) {
      setIsLoggedIn(true);
      setShowCamera(false);
    }
  };

  if (hasPermission === null) {
    return <View />;
  }

  if (hasPermission === false) {
    return <Text>No se concedió acceso a la cámara</Text>;
  }

  return (
    <View style={styles.container}>
      {!isLoggedIn ? (
        <>
          {!showCamera ? (
            <View style={styles.loginBox}>
              <Text style={styles.title}>Login con Reconocimiento Facial</Text>
              <TouchableOpacity
                style={styles.button}
                onPress={() => setShowCamera(true)}
              >
                <Text style={styles.buttonText}>Iniciar sesión</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Camera
              style={styles.camera}
              type={CameraType.front}
              ref={cameraRef}
              onFacesDetected={handleFacesDetected}
              faceDetectorSettings={{
                mode: FaceDetector.FaceDetectorMode.fast,
                detectLandmarks: FaceDetector.FaceDetectorLandmarks.none,
                runClassifications: FaceDetector.FaceDetectorClassifications.none,
              }}
            />
          )}
        </>
      ) : (
        <View style={styles.successBox}>
          <Text style={styles.successText}>✅ Login exitoso</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
  },
  loginBox: {
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  camera: {
    flex: 1,
    width: "100%",
  },
  successBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    width: "100%",
  },
  successText: {
    fontSize: 26,
    color: "green",
    fontWeight: "bold",
  },
});
