import { useState } from "react";
import TextField from "./components/TextField";
import PasswordField from "./components/PasswordField";
import Alert from "./components/Alert";
import BiometricButton from "./components/BiometricButton";
import { saveCredentialsForBiometric } from "./services/biometricService";
import { validateIdentifier, validatePassword } from "./utils/validators";
import { Loader2, Mail, Phone } from "lucide-react";

import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { app } from "../firebase";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { clearAuthStorage } from "../utils/authCleanup";

export default function SignInForm() {
  const [loginMode, setLoginMode] = useState("phone");
  const [values, setValues] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({ identifier: "", password: "" });
  const [globalError, setGlobalError] = useState("");
  const [loading, setLoading] = useState(false);

  const auth = getAuth(app);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleModeSwitch = (nextMode) => {
    if (nextMode === loginMode) return;
    setLoginMode(nextMode);
    setValues((v) => ({ ...v, identifier: "" }));
    setErrors((err) => ({ ...err, identifier: "" }));
    setGlobalError("");
  };

  const onChange = (e) => {
    const { id, value } = e.target;
    if (id === "identifier" && loginMode === "phone" && value.includes("@")) {
      setLoginMode("email");
    }
    setValues((v) => ({ ...v, [id]: value }));
    setErrors((err) => ({ ...err, [id]: "" }));
  };

  const validate = (rawIdentifier = values.identifier, rawPassword = values.password) => {
    const trimmed = rawIdentifier.trim();
    const effectiveMode = trimmed.includes("@") ? "email" : loginMode;
    let idErr = "";

    if (!trimmed) {
      idErr = effectiveMode === "phone"
        ? "Phone number is required"
        : "Email address is required";
    } else if (effectiveMode === "phone") {
      if (validateIdentifier(trimmed)) {
        idErr = "Enter a valid phone number";
      }
    } else if (!/\S+@\S+\.\S+/.test(trimmed) || validateIdentifier(trimmed)) {
      idErr = "Enter a valid email address";
    }

    const passErr = validatePassword(rawPassword);
    setErrors({ identifier: idErr, password: passErr });
    return !idErr && !passErr;
  };

  const executeLogin = async (rawIdentifier, password) => {
    setGlobalError("");
    try {
      setLoading(true);

      // 1. Lookup Email if it's a phone number
      let loginEmail = rawIdentifier.trim();
      if (!loginEmail.includes('@')) {
        const lookupRes = await fetch(`${import.meta.env.VITE_BACKEND_SERVER}/auth/lookup-email`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier: loginEmail }),
        });
        const lookupData = await lookupRes.json();
        if (!lookupRes.ok) {
          throw new Error(lookupData.error || "Could not find account for this phone number");
        }
        loginEmail = lookupData.email;
      }

      // 2. Sign in with Firebase
      const userCredential = await signInWithEmailAndPassword(auth, loginEmail, password);
      const user_id = userCredential.user.uid;
      const idToken = await userCredential.user.getIdToken(true);

      // 3. Establish Session
      const res = await fetch(`${import.meta.env.VITE_BACKEND_SERVER}/auth/sessionLogin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ idToken, user_id }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      // 4. Clear stale cached header/query data from any prior user & save biometric credentials
      await clearAuthStorage();
      queryClient.clear();
      await saveCredentialsForBiometric(rawIdentifier.trim(), password);

      if (user_id && data.isadmin === true) {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
      return;
    } catch (err) {
      console.error(err);
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password") {
        setGlobalError("Invalid email/phone number or password.");
      } else if (err.code === "auth/user-not-found") {
        setGlobalError("No account found with this email or phone number.");
      } else if (err.code === "auth/too-many-requests") {
        setGlobalError("Too many failed attempts. Please try again later or reset your password.");
      } else {
        setGlobalError(err.message || "Invalid credentials");
      }
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    const formElements = e.currentTarget.elements;
    const liveIdentifier = typeof formElements?.identifier?.value === "string"
      ? formElements.identifier.value
      : values.identifier;
    const livePassword = typeof formElements?.password?.value === "string"
      ? formElements.password.value
      : values.password;

    if (liveIdentifier !== values.identifier || livePassword !== values.password) {
      if (loginMode === "phone" && liveIdentifier.includes("@")) {
        setLoginMode("email");
      }
      setValues({ identifier: liveIdentifier, password: livePassword });
    }

    if (!validate(liveIdentifier, livePassword)) return;
    await executeLogin(liveIdentifier, livePassword);
  };

  const handleBiometricAuthSuccess = async (credentials) => {
    if (!credentials || !credentials.username || !credentials.password) {
      setGlobalError("No saved credentials found. Please sign in with your email or phone and password once first.");
      return;
    }
    setLoginMode(credentials.username.includes("@") ? "email" : "phone");
    setValues({
      identifier: credentials.username,
      password: credentials.password,
    });
    setErrors({ identifier: "", password: "" });
    await executeLogin(credentials.username, credentials.password);
  };

  const handleBiometricAuthError = (err) => {
    if (err?.message?.includes("No saved credentials")) {
      setGlobalError("No saved biometric credentials found. Please sign in with your email or phone and password once first.");
    }
  };

  const isPhoneMode = loginMode === "phone";

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 text-gray-900 dark:text-gray-100"
      role="form"
      aria-describedby={globalError ? "form-alert" : undefined}
      noValidate
    >
      {globalError && <Alert tone="error" message={globalError} id="form-alert" />}

      <div
        role="tablist"
        aria-label="Sign in method"
        className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 dark:bg-gray-800 p-1 border border-gray-200 dark:border-gray-700"
      >
        <button
          type="button"
          role="tab"
          aria-selected={isPhoneMode}
          onClick={() => handleModeSwitch("phone")}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            isPhoneMode
              ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
          }`}
        >
          <Phone size={15} />
          <span>Phone Number</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isPhoneMode}
          onClick={() => handleModeSwitch("email")}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            !isPhoneMode
              ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
          }`}
        >
          <Mail size={15} />
          <span>Email</span>
        </button>
      </div>

      <TextField
        id="identifier"
        label={isPhoneMode ? "Phone Number" : "Email Address"}
        type={isPhoneMode ? "tel" : "email"}
        inputMode={isPhoneMode ? "tel" : "email"}
        placeholder={isPhoneMode ? "Enter 10-digit mobile number" : "Enter email address"}
        value={values.identifier}
        onChange={onChange}
        error={errors.identifier}
        autoComplete={isPhoneMode ? "tel" : "email"}
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
      />

      <PasswordField
        id="password"
        label="Password"
        value={values.password}
        onChange={onChange}
        error={errors.password}
        autoComplete="current-password"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
      />

      <div className="flex items-center justify-end w-full pt-1">
        <button 
          type="button" 
          onClick={() => navigate('/reset-password')} 
          className="text-xs sm:text-sm font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:underline bg-transparent border-none p-0 cursor-pointer transition-colors"
        >
          Forgot password?
        </button>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-500 active:bg-amber-600 text-gray-950 font-bold py-2.5 px-4 text-sm transition-colors duration-200 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            <span>Signing in...</span>
          </>
        ) : (
          <span>Sign in</span>
        )}
      </button>

      <BiometricButton 
        onBiometricAuthSuccess={handleBiometricAuthSuccess}
        onBiometricAuthError={handleBiometricAuthError}
      />
    </form>
  );
}
