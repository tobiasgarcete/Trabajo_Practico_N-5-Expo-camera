import { CameraView, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useRef, useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, Image, Alert, TextInput } from 'react-native';

export default function App() {
  const [screen, setScreen] = useState("login"); 
  const [facing, setFacing] = useState('front');
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const cameraRef = useRef(null);
  const [photoUri, setPhotoUri] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasFaceRegistered, setHasFaceRegistered] = useState(false);
  const [cuil, setCuil] = useState("");

  useEffect(() => {
    if (!mediaPermission?.granted) requestMediaPermission();
    AsyncStorage.getItem("faceRegistered").then(value => {
      setHasFaceRegistered(value === "true");
    });
  }, []);

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Necesitamos permiso para usar la cámara</Text>
        <TouchableOpacity style={styles.loginButton} onPress={requestPermission}>
          <Text style={styles.loginText}>Dar permiso</Text>
        </TouchableOpacity>
      </View>
    );
  }

  async function uploadPhotoToAPI(endpoint, extraData = {}) {
    if (!cameraRef.current) return;

    setLoading(true);
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
    setPhotoUri(photo.uri);

    const file = {
      uri: photo.uri,
      name: "face.jpg",
      type: "image/jpeg"
    };

    const formData = new FormData();
    if (extraData.cuil) formData.append("cuil", extraData.cuil);
    formData.append("image", file);

    try {
      const res = await fetch(`https://52ve8mm1q0ra.share.zrok.io/${endpoint}`, {
        method: "POST",
        headers: { "skip_zrok_interstitial": "true" },
        body: formData
      });

      const data = await res.json();
      console.log("API response:", data);

      if (res.ok) {
        if (endpoint === "register") {
          await AsyncStorage.setItem("faceRegistered", "true");
          setHasFaceRegistered(true);
          Alert.alert(" Registro exitoso", "Tu rostro quedó registrado.");
          setScreen("login");
        } else if (endpoint === "recognize") {
          Alert.alert(" Bienvenido", "Reconocimiento facial exitoso.");
          setScreen("home");
        }
      } else {
        Alert.alert(" Error", data.message || "Ocurrió un error con la API.");
      }
    } catch (err) {
      console.error(err);
      Alert.alert(" Error de red", "No se pudo conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  }

  // -------- Pantallas ----------
  if (screen === "login") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Inicio de sesión</Text>

        {/* Login */}
        <TouchableOpacity style={styles.loginButton} onPress={() => setScreen("home")}>
          <Text style={styles.loginText}>Login clásico</Text>
        </TouchableOpacity>

        {/* Login facial */}
        {hasFaceRegistered && (
          <TouchableOpacity style={styles.loginButton} onPress={() => setScreen("recognizeFace")}>
            <Text style={styles.loginText}>Ingresar con rostro</Text>
          </TouchableOpacity>
        )}

        {/* Ir al registro */}
        <TouchableOpacity style={[styles.loginButton, { backgroundColor: "green" }]} onPress={() => setScreen("register")}>
          <Text style={styles.loginText}>Registrarse</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (screen === "register") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Registro de Usuario</Text>
        <TextInput
          placeholder="Ingrese su CUIL"
          style={styles.input}
          value={cuil}
          onChangeText={setCuil}
        />
        <TouchableOpacity style={[styles.loginButton, { backgroundColor: "green" }]} onPress={() => {
          if (!cuil) {
            Alert.alert(" Error", "Debes ingresar tu CUIL.");
            return;
          }
          setScreen("registerFace");
        }}>
          <Text style={styles.loginText}>Registrar rostro</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.loginButton} onPress={() => setScreen("login")}>
          <Text style={styles.loginText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (screen === "registerFace" || screen === "recognizeFace") {
    return (
      <View style={styles.container}>
        <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
          <View style={styles.buttonContainer}>
            {loading ? (
              <ActivityIndicator size="large" color="#fff" />
            ) : (
              <TouchableOpacity
                style={styles.button}
                onPress={() => {
                  if (screen === "registerFace") {
                    uploadPhotoToAPI("register", { cuil });
                  } else {
                    uploadPhotoToAPI("recognize");
                  }
                }}
              >
                <Text style={styles.text}>{screen === "registerFace" ? "📸 Registrar" : "📸 Ingresar"}</Text>
              </TouchableOpacity>
            )}
          </View>
        </CameraView>
      </View>
    );
  }

  if (screen === "home") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>✅ Bienvenido al Panel</Text>
        {photoUri && <Image source={{ uri: photoUri }} style={styles.preview} />}
        <TouchableOpacity style={styles.loginButton} onPress={() => setScreen("login")}>
          <Text style={styles.loginText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

// -------- Estilos ----------
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5', padding: 20 },
  message: { textAlign: 'center', paddingBottom: 10 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, width: "100%", marginBottom: 20 },
  camera: { flex: 1, width: '100%' },
  buttonContainer: { position: 'absolute', bottom: 30, alignSelf: 'center' },
  button: { padding: 20, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 50 },
  text: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  loginButton: { backgroundColor: '#1e90ff', padding: 15, borderRadius: 10, marginTop: 10, width: "100%", alignItems: "center" },
  loginText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
  preview: { width: 150, height: 200, borderRadius: 10, marginTop: 20 },
});
