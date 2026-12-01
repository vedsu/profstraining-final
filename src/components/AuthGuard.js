import { Navigate, useLocation } from "react-router-dom";

function AuthGuard({ children }) {
  const location = useLocation();

  const userInfo = sessionStorage.getItem("USERINFO");
  const guestCheckout = sessionStorage.getItem("GUEST_CHECKOUT");
  const stripePaymentVerified =
    sessionStorage.getItem("stripe_payment_verified");

  const searchParams = new URLSearchParams(location.search);
  const pendingOrderId = searchParams.get("order_id");

  // Allow pending-order Stripe checkout
  if (
    location.pathname === "/stripe-checkout" &&
    pendingOrderId
  ) {
    return children;
  }

  // Allow success page after verified Stripe payment
  if (
    location.pathname === "/payment-success" &&
    stripePaymentVerified === "true"
  ) {
    return children;
  }

  // Existing login / guest checkout logic
  if (!userInfo && !guestCheckout) {
    return <Navigate to="/login-register" replace />;
  }

  return children;
}

export default AuthGuard;