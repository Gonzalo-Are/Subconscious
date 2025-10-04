import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
// /app/components/Login.tsx
import type React from "react";
import { useState } from "react";
import { Platform } from "react-native";
import styled from "styled-components";

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%);
`;

const LoginCard = styled.div`
  background: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
  text-align: center;
`;

const Title = styled.h2`
  margin-bottom: 20px;
  font-family: 'Arial', sans-serif;
  color: #333;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px;
  margin: 10px 0;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 16px;
  box-sizing: border-box;
  &:focus {
    border-color: #4fa3f7;
    outline: none;
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 12px;
  background-color: #4fa3f7;
  border: none;
  border-radius: 4px;
  color: white;
  font-size: 16px;
  cursor: pointer;
  &:hover {
    background-color: #3e8bb1;
  }
`;

const RegisterLink = styled.p`
  margin-top: 20px;
  font-size: 14px;
  color: #333;
`;

interface LoginProps {
  setShowLoginModal: React.Dispatch<React.SetStateAction<boolean>>;
  setShowRegisterModal: React.Dispatch<React.SetStateAction<boolean>>;
}

const LoginForm: React.FC<LoginProps> = ({ setShowLoginModal, setShowRegisterModal }) => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState<string>("");
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError("Both fields are required!");
      return;
    }

    if (Platform.OS === "web") {
      await AsyncStorage.setItem("userToken", "dummy-token");
    } else {
      await SecureStore.setItemAsync("userToken", "dummy-token");
    }

    setShowLoginModal(false);
    router.replace("/(tabs)");
  };

  return (
    <Container>
      <LoginCard>
        <Title>Login</Title>
        <form onSubmit={handleSubmit}>
          <Input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
          />
          <Input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
          />
          {error && <p style={{ color: "red" }}>{error}</p>}
          <Button type="submit">Login</Button>
        </form>
        <RegisterLink>
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => {
              setShowLoginModal(false);
              setShowRegisterModal(true);
            }}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              color: "#4fa3f7",
              cursor: "pointer",
              fontSize: "inherit",
            }}
          >
            Register here
          </button>
        </RegisterLink>
      </LoginCard>
    </Container>
  );
};

export default LoginForm;
