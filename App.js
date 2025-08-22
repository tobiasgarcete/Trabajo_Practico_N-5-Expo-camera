import { CameraView, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { useState, useRef, useEffect } from 'react';
import { Button, StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';

export default function App() {
  const [screen, setScreen] = useState("login"); // login | camera | home
  const [facing, setFacing] = useState('front'); // cámara frontal
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const cameraRef = useRef(null);
  const [photoUri, setPhotoUri] = useState(null);

  useEffect(() => {
    if (!mediaPermission?.granted) {
      requestMediaPermission();
    }
  }, []);

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Necesitamos permiso para usar la cámara</Text>
        <Button onPress={requestPermission} title="Dar permiso" />
      </View>
    );
  }

  async function handleLoginFace() {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      setPhotoUri(photo.uri);

      // Guardar en galería (opcional)
      if (mediaPermission?.granted) {
        await MediaLibrary.saveToLibraryAsync(photo.uri);
      }

      // Simulación de login exitoso
      setTimeout(() => {
        setScreen("home");
      }, 1500);
    }
  }

  // -------- Pantallas ----------
  if (screen === "login") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Bienvenido 👋</Text>
        <TouchableOpacity style={styles.loginButton} onPress={() => setScreen("camera")}>
          <Text style={styles.loginText}>Login con cara</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (screen === "camera") {
    return (
      <View style={styles.container}>
        <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={handleLoginFace}>
              <Text style={styles.text}>📸 Login</Text>
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }

  if (screen === "home") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>✅ Login Exitoso</Text>
        {photoUri && (
          <Image source={{ uri: photoUri }} style={styles.preview} />
        )}
        <TouchableOpacity style={styles.loginButton} onPress={() => setScreen("login")}>
          <Text style={styles.loginText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

// -------- Estilos ----------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5'
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  camera: {
    flex: 1,
    width: '100%',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
  },
  button: {
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 50,
  },
  text: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  loginButton: {
    backgroundColor: '#1e90ff',
    padding: 15,
    borderRadius: 10,
  },
  loginText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  preview: {
    width: 150,
    height: 200,
    borderRadius: 10,
    marginTop: 20,
  },
});