import usePost from "@/hooks/usePost";
import {
  loginSuccess,
  registerSuccess,
  setToken,
} from "@/store/Slices/authSlice";
import React, { useEffect, useState } from "react";
import { toaster } from "@/components/ui/toaster";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Field,
  Heading,
  Input,
  Text,
  Link,
  VStack,
} from "@chakra-ui/react";
import { useColorModeValue } from "./ui/color-mode";
import { AuthLogin } from "@/types/auth";
import { validateEmail, validatePassword } from "@/utils/validators";
import { setLoading } from "@/store/Slices/messageSlice";

interface AuthFormProps {
  isLogin: boolean; // Check if the form is for login or register
}

const AuthForm: React.FC<AuthFormProps> = ({ isLogin }) => {
  const dispatch = useDispatch(); // Make the dispatch function to send actions
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const BASE_URL = import.meta.env.VITE_DATABASE_API_URL;

  // Use the usePost hook for login and register
  const {
    postData,
    error: postError,
    loading,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = usePost<any>(
    isLogin ? `${BASE_URL}/api/auth/login` : `${BASE_URL}/api/auth/register`
  );

  useEffect(() => {
    setError("");
  }, [name, email, password]);

  // Handle the form and the submit event
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setConfirmPasswordError("");

    if (!isLogin && !validateEmail(email)) {
      setError("Invalid email address.");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setConfirmPasswordError("Your confirmed password doesn't match");
      return;
    }

    if (!isLogin && !validatePassword(password)) {
      setError(
        "Password must be at least 8 characters long, include an uppercase letter, a lowercase letter, a number, and a special character."
      );
      return;
    }

    if (!email || !password || (!isLogin && !name)) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      let response;

      if (isLogin) {
        response = await postData({ email, password }); // Post login data
      } else {
        response = await postData({ name, email, password }); // Post register data
      }
      if (!response) {
        if (postError) setError(postError);
        setError(postError || "invalid creadinals");
        return;
      }
      if (response && isLogin) {
        if (response.role !== "user") {
          setError("You do not have permission to log in here.");
          return;
        }

        // Make a user object and save it in localStorage and redux
        const user: AuthLogin = {
          id: response._id,
          name: response.name,
          email: response.email,
          role: response.role,
          profilePic: response.profilePic,
        };
        const token = response.token;

        localStorage.setItem("token", token);
        localStorage.setItem("user_id", user.id);
        localStorage.setItem("username", user.name);
        localStorage.setItem("email", user.email);
        dispatch(loginSuccess(user));
        dispatch(setLoading(true));
        dispatch(setToken(token));
        navigate("/");
        toaster.create({
          title: "Login successful",
          description: `Welcome back, ${user.name}!`,
          type: "success",
        });
      }

      // Handle the register response
      if (!isLogin && response) {
        const { user } = response;
        dispatch(registerSuccess(user));
        toaster.create({
          title: "Account created",
          description: "You can now log in.",
          type: "success",
        });
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message);
      alert(error);
    }
  };

  return (
    <Box
      minH="100vh"
      display="flex"
      justifyContent="center"
      alignItems="center"
      bg={useColorModeValue("gray.100", "gray.900")}
    >
      <Box
        maxW="md"
        w="full"
        p={6}
        bg={useColorModeValue("white", "gray.800")}
        boxShadow="lg"
        borderRadius="lg"
      >
        <Heading size="lg" textAlign="center" color="gray.800" mb={6}>
          {isLogin ? "Log in" : "Create account"}
        </Heading>

        <form onSubmit={handleSubmit}>
          <VStack gap={4}>
            {!isLogin && (
              <Field.Root required>
                <Field.Label fontSize="sm" fontWeight="semibold">
                  User name
                  <Field.RequiredIndicator />
                </Field.Label>
                <Input
                  variant="subtle"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your username"
                />
              </Field.Root>
            )}

            <Field.Root required>
              <Field.Label fontSize="sm" fontWeight="semibold">
                E-post
                <Field.RequiredIndicator />
              </Field.Label>
              <Input
                variant="subtle"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
              />
            </Field.Root>

            <Field.Root required>
              <Field.Label fontSize="sm" fontWeight="semibold">
                Password
                <Field.RequiredIndicator />
              </Field.Label>
              <Input
                variant="subtle"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </Field.Root>

            {!isLogin && (
              <Field.Root required>
                <Field.Label fontSize="sm" fontWeight="semibold">
                  Confirm Password
                  <Field.RequiredIndicator />
                </Field.Label>
                <Input
                  variant="subtle"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                  }}
                  placeholder="Enter your password"
                />
              </Field.Root>
            )}

            {error && (
              <Text color="red.500" fontSize="sm" alignSelf="start">
                {error}
              </Text>
            )}
            {confirmPasswordError && (
              <Text color="red.500" fontSize="sm" alignSelf="start">
                {confirmPasswordError}
              </Text>
            )}

            <Button
              type="submit"
              width="full"
              colorScheme="blue"
              variant="solid"
            >
              {isLogin
                ? loading
                  ? "Logging..."
                  : "Log in"
                : loading
                ? "Creating..."
                : "Create account"}
            </Button>
          </VStack>
        </form>

        <Box textAlign="center" mt={4}>
          <Text fontSize="sm">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <Link
              href={isLogin ? "/register" : "/login"}
              color="blue.500"
              _hover={{ color: "blue.600", textDecoration: "underline" }}
            >
              {isLogin ? "Create account" : "Log in"}
            </Link>
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export default AuthForm;
