import AsyncStorage from "@react-native-async-storage/async-storage"; // Usamos AsyncStorage
import { useRouter } from "expo-router"; // Usamos el router de expo-router para navegar
// /app/index.tsx
import React, { useState, useEffect } from "react";
import { Modal } from "react-native"; // Usamos el componente Modal de React Native
import Login from "./components/Login"; // Componente de Login
import Register from "./components/Register"; // Componente de Register

export default function Index() {
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Estado para verificar si el usuario está logueado
  const [showLoginModal, setShowLoginModal] = useState(true); // Controlamos si mostramos el modal de login
  const [showRegisterModal, setShowRegisterModal] = useState(false); // Controlamos si mostramos el modal de register
  const router = useRouter(); // Usamos el hook de router para la navegación

  useEffect(() => {
    // Verificamos si el usuario está autenticado
    const checkLoginStatus = async () => {
      try {
        const userToken = await AsyncStorage.getItem("userToken"); // Recuperamos el token guardado
        console.log("Token encontrado:", userToken); // Verificamos si el token existe

        if (userToken) {
          setIsLoggedIn(true); // Si hay un token, consideramos que el usuario está logueado
          router.push("/(tabs)"); // Redirigimos a la página de los tabs si el usuario está logueado
        }
      } catch (error) {
        console.error("Error al obtener el token:", error); // Si hay un error al obtener el token
      }
    };

    checkLoginStatus(); // Llamamos la función para verificar el estado de login
  }, [router]);

  // Si no está logueado, mostramos el modal de Login o Register
  if (!isLoggedIn) {
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={showLoginModal || showRegisterModal} // Mostramos cualquiera de los modales
        onRequestClose={() => {
          setShowLoginModal(false);
          setShowRegisterModal(false);
        }}
      >
        {showLoginModal ? (
          <Login
            setShowLoginModal={setShowLoginModal}
            setShowRegisterModal={setShowRegisterModal}
          />
        ) : (
          <Register
            setShowRegisterModal={setShowRegisterModal}
            setShowLoginModal={setShowLoginModal}
          />
        )}
      </Modal>
    );
  }

  return <></>; // Si está logueado, no mostramos nada aquí
}
