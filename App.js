import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState, useRef, useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, Image, Alert, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [screen, setScreen] = useState("login");
  const [facing, setFacing] = useState('front');
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const [photoUri, setPhotoUri] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasFaceRegistered, setHasFaceRegistered] = useState(false);
  const [cuil, setCuil] = useState("");

  // Productos
  const [productos, setProductos] = useState([]);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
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

  // -------- Mock API ----------
  async function uploadPhotoToAPI(endpoint, extraData = {}) {
    setLoading(true);

    try {
      // Simula tiempo de espera
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (endpoint === "register") {
        await AsyncStorage.setItem("faceRegistered", "true");
        setHasFaceRegistered(true);
        Alert.alert("Registro exitoso ", "Tu rostro quedó registrado.");
        setScreen("login");
      } else if (endpoint === "recognize") {
        Alert.alert("Bienvenido ", "Reconocimiento facial exitoso.");
        setScreen("home");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error de red", "No se pudo conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  }

  // -------- Pantallas ----------
  if (screen === "login") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Inicio de sesión</Text>

        <TouchableOpacity style={styles.loginButton} onPress={() => setScreen("home")}>
          <Text style={styles.loginText}>Login clásico</Text>
        </TouchableOpacity>

        {hasFaceRegistered && (
          <TouchableOpacity style={styles.loginButton} onPress={() => setScreen("recognizeFace")}>
            <Text style={styles.loginText}>Ingresar con rostro</Text>
          </TouchableOpacity>
        )}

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
            Alert.alert("Error", "Debes ingresar tu CUIL.");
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
        <CameraView style={styles.camera} facing={facing} ref={cameraRef} />
        <View style={styles.overlay}>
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
              <Text style={styles.text}>{screen === "registerFace" ? "Registrar" : "Ingresar"}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  if (screen === "home") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}> Bienvenido al Panel</Text>
        {photoUri && <Image source={{ uri: photoUri }} style={styles.preview} />}
        
        <TouchableOpacity style={styles.loginButton} onPress={() => setScreen("productos")}>
          <Text style={styles.loginText}>📦 Gestionar Productos</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.loginButton} onPress={() => setScreen("login")}>
          <Text style={styles.loginText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // -------- Gestión de Productos ----------
  if (screen === "productos") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}> Gestión de Productos</Text>

        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => {
            setScanned(false);
            setScreen("scanner");
          }}
        >
          <Text style={styles.loginText}> Escanear Producto</Text>
        </TouchableOpacity>

        {productos.length === 0 ? (
          <Text style={{ marginTop: 20 }}>No hay productos cargados.</Text>
        ) : (
          productos.map((p, i) => (
            <View key={i} style={{ flexDirection: "row", marginTop: 10 }}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={p.nombre}
                onChangeText={(nuevo) => {
                  const nuevos = [...productos];
                  nuevos[i].nombre = nuevo;
                  setProductos(nuevos);
                }}
                onEndEditing={() => {
                  Alert.alert("Modificado ", "Producto actualizado correctamente");
                }}
              />
              <TouchableOpacity
                style={[styles.loginButton, { backgroundColor: "red", marginLeft: 5 }]}
                onPress={() => {
                  setProductos(productos.filter((_, idx) => idx !== i));
                  Alert.alert("Eliminado ", "Producto eliminado con éxito");
                }}
              >
                <Text style={styles.loginText}>🗑️</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <TouchableOpacity style={styles.loginButton} onPress={() => setScreen("home")}>
          <Text style={styles.loginText}>⬅ Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // -------- Scanner de Códigos ----------
  if (screen === "scanner") {
    return (
      <View style={{ flex: 1 }}>
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: ["qr", "ean13", "ean8", "code128"],
          }}
          onBarcodeScanned={({ data }) => {
            if (!scanned) {
              setScanned(true);
              setLoading(true);

              setTimeout(() => {
                setProductos([...productos, { codigo: data, nombre: `Producto ${productos.length + 1}` }]);
                setLoading(false);
                Alert.alert("Escaneo exitoso ", `Código: ${data}`);
                setScreen("productos");
              }, 500);
            }
          }}
        />
        <View style={styles.overlay}>
          {loading ? <ActivityIndicator size="large" color="#fff" /> : <Text style={{ color: "white", fontSize: 18 }}>Apunte al código</Text>}
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5', padding: 20 },
  message: { textAlign: 'center', paddingBottom: 10 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, width: "100%", marginBottom: 20 },
  camera: { flex: 1, width: '100%' },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  button: { padding: 20, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 50 },
  text: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  loginButton: { backgroundColor: '#1e90ff', padding: 15, borderRadius: 10, marginTop: 10, width: "100%", alignItems: "center" },
  loginText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
  preview: { width: 150, height: 200, borderRadius: 10, marginTop: 20 },
});
