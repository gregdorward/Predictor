import { createContext, useContext, useState, useEffect } from "react";
import {
  getFixturesEpoch,
  shouldApplyPredictionFixtures,
} from "./fixturesEpoch";
import {
  clearPremiumAdFreeCached,
  setPremiumAdFreeCached,
} from "../utils/premiumAdFreeStorage";

const AuthContext = createContext({
  user: null,
  isPaidUser: false,
  trialAvailable: false,
  loading: true,
  fixtures: [],
  setFixtures: () => {},
  handleGetPredictions: async () => {},
  isPredicting: false,
});

export let userDetail;
export let triggerGlobalPredictions;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isPaidUser, setIsPaidUser] = useState(false);
  const [trialAvailable, setTrialAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fixtures, setFixtures] = useState([]);
  const [isPredicting, setIsPredicting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let unsubscribeAuth = () => {};
    let unsubscribeUser = () => {};

    (async () => {
      const [{ auth, db }, { onAuthStateChanged }, { doc, onSnapshot }] =
        await Promise.all([
          import("../firebase"),
          import("firebase/auth"),
          import("firebase/firestore"),
        ]);

      if (cancelled) return;

      if (!auth) {
        setLoading(false);
        return;
      }

      unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
        unsubscribeUser();
        unsubscribeUser = () => {};
        setUser(currentUser);
        userDetail = currentUser;

        if (!currentUser || !db) {
          setIsPaidUser(false);
          setTrialAvailable(false);
          clearPremiumAdFreeCached();
          setLoading(false);
          return;
        }

        const userRef = doc(db, "users", currentUser.uid);
        unsubscribeUser = onSnapshot(
          userRef,
          (userSnap) => {
            if (cancelled) return;
            if (!userSnap.exists()) {
              console.log("User document does not exist in Firestore.");
              setIsPaidUser(false);
              setTrialAvailable(false);
              clearPremiumAdFreeCached();
              setLoading(false);
              return;
            }

            const userData = userSnap.data();
            const paid = userData.isPaidUser === true;
            currentUser.isPaid = userData.isPaidUser;
            setIsPaidUser(paid);
            setTrialAvailable(
              !paid &&
                userData.trialConsumed !== true &&
                !userData.stripeSubscriptionId
            );
            if (paid) {
              setPremiumAdFreeCached();
            } else {
              clearPremiumAdFreeCached();
            }
            setLoading(false);
          },
          (error) => {
            console.error("Error watching user subscription:", error);
            setLoading(false);
          }
        );
      });
    })();

    return () => {
      cancelled = true;
      unsubscribeAuth();
      unsubscribeUser();
    };
  }, []);

  const handleGetPredictions = async (day) => {
    const epochAtStart = getFixturesEpoch();
    setIsPredicting(true);
    let corePredictionsApplied = false;
    try {
      const { getScorePrediction } = await import("../logic/getScorePredictions");
      const data = await getScorePrediction(day, {
        onCorePredictions: (coreData) => {
          if (shouldApplyPredictionFixtures(epochAtStart)) {
            corePredictionsApplied = true;
            setFixtures([...coreData]);
          }
        },
      });
      if (!corePredictionsApplied && shouldApplyPredictionFixtures(epochAtStart)) {
        setFixtures([...data]);
      }
    } catch (error) {
      console.error("Prediction failed:", error);
    } finally {
      setIsPredicting(false);
    }
  };

  triggerGlobalPredictions = handleGetPredictions;

  return (
    <AuthContext.Provider
      value={{
        user,
        isPaidUser,
        trialAvailable,
        loading,
        fixtures,
        setFixtures,
        handleGetPredictions,
        isPredicting,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
