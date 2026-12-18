import { useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { Eye, EyeOff } from "lucide-react"; // Eye icons for toggling password visibility
import { auth, db } from "../firebase"; // Adjust the path as needed

export let userIsPaid = false;

// Allows other modules to update this flag without reassigning the imported
// binding directly (disallowed by the SWC/ESM compiler).
export function setUserIsPaid(value) {
  userIsPaid = value;
}

const Login = ({ variant = "default" }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false); // State for toggling password visibility
  const capturedUsername = "randomUser123"; // Replace with actual username input value
  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    try {
      let userCredential;
      const STARTING_BUDGET = 50;

      // Generate current month key (e.g., "2026-02")
      const now = new Date();
      const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

      if (isLogin) {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
        // await updateProfile(userCredential.user, {
        //   displayName: capturedUsername,
        // });
      } else {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Create Firestore user document with default isPaidUser set to false
        const uid = userCredential.user.uid;
        await setDoc(doc(db, "users", uid), {
          email: userCredential.user.email,
          isPaidUser: false,
          createdAt: new Date(),
        });

        // 2. Initialize Monthly Stats for the new user ⭐️
        const monthlyRef = doc(db, "users", uid, "monthlyStats", monthKey);
        await setDoc(monthlyRef, {
          currentBalance: STARTING_BUDGET,
          initialBudget: STARTING_BUDGET,
          monthlyProfit: 0,
          tipsCount: 0,
          wins: 0
        });
      }

      // Fetch user subscription data from Firestore
      const userRef = doc(db, "users", userCredential.user.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const data = userSnap.data();
        // Update the global variable
        userIsPaid = data.isPaidUser;
        console.log("User isPaid status:", userIsPaid);
      } else {
        console.error("User document not found in Firestore");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const isLanding = variant === "landing";

  return (
    <div className={isLanding ? "Login--landing" : undefined}>
      {isLanding ? (
        <button
          type="button"
          className="GuestLanding-modeToggle"
          id="SignUp"
          onClick={() => setIsLogin(!isLogin)}
        >
          {isLogin
            ? "Don't have an account? Sign up"
            : "Already have an account? Log in"}
        </button>
      ) : (
        <button className="SignUp" id="SignUp" onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? "Switch to sign up form." : "Switch to login form"}
        </button>
      )}
      {error && <p className="Login-error">{error}</p>}

      {/* ⭐️ LoginForm: Main Flex Container ⭐️ */}
      <form onSubmit={handleAuth} className={`LoginForm${isLanding ? " LoginForm--landing" : ""}`} id="LoginForm">

        {/* ⭐️ InputGroup: Groups and stacks the inputs on the left ⭐️ */}
        <div className="InputGroup" id="login-email-input">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="LoginInput1"
          />

          {/* Password Input with Toggle Button */}
          <div className="PasswordContainer">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="LoginInput2"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="TogglePasswordButton"
            >
              {/* Replace with your actual icon components */}
              {showPassword ? '👁️' : '🔒'}
            </button>
          </div>
        </div>

        {/* ⭐️ LoginSignUp: Submit button aligned to the right ⭐️ */}
        <button type="submit" className="LoginSignUp" id="LoginSignUp">
          {isLogin ? (
            "Login"
          ) : isLanding ? (
            <span className="LoginSignUp-label">
              Sign up for a free trial - no card details needed
            </span>
          ) : (
            "Sign Up"
          )}
        </button>
        {isLanding && !isLogin ? (
          <p className="LoginSignUp-reassurance">
            We will never contact you or share your email
          </p>
        ) : null}

        <button
          className="ResetPasswordLink"
          onClick={() => {
            window.location.href = "https://www.soccerstatshub.com/reset";
          }}
        >
          Reset password
        </button>
      </form>
    </div>
  );
};

export default Login;
