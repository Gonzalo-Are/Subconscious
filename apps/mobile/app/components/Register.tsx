import AsyncStorage from "@react-native-async-storage/async-storage";
// /app/components/Register.tsx
import type React from "react";
import { useState } from "react";
import styled from "styled-components";

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%);
`;

const RegisterCard = styled.div`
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

interface RegisterProps {
  setShowRegisterModal: React.Dispatch<React.SetStateAction<boolean>>;
  setShowLoginModal: React.Dispatch<React.SetStateAction<boolean>>;
}

const RegisterForm: React.FC<RegisterProps> = ({ setShowRegisterModal, setShowLoginModal }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string>("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError("All fields are required!");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    await AsyncStorage.setItem("userToken", "dummy-token");

    setShowRegisterModal(false);
    setShowLoginModal(true);
  };

  return (
    <Container>
      <RegisterCard>
        <Title>Register</Title>
        <form onSubmit={handleSubmit}>
          <Input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
          />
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
          <Input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
          />
          {error && <p style={{ color: "red" }}>{error}</p>}
          <Button type="submit">Register</Button>
        </form>
        <RegisterLink>
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => {
              setShowRegisterModal(false);
              setShowLoginModal(true);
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
            Login here
          </button>
        </RegisterLink>
      </RegisterCard>
    </Container>
  );
};

export default RegisterForm;
