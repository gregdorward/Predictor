import { useAuth } from "../logic/authProvider";

export default function CancelSubscriptionLink() {
  const { user, isPaidUser, loading } = useAuth();

  if (loading || !user || !isPaidUser) return null;

  return (
    <div className="CancelSubscriptionLink">
      <button
        type="button"
        onClick={() => {
          window.location.href = "/cancelsubscription/";
        }}
        className="GhostButton CancelButton"
      >
        Cancel Subscription
      </button>
    </div>
  );
}
