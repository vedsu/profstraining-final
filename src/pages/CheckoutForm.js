
import { useState } from "react";
import axios from "axios";

import {
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

import { useNavigate, useSearchParams } from "react-router-dom";
import { API_URL, WEBSITE } from "../config";

function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();

  const pendingOrderId = searchParams.get("order_id");
  const isPendingOrder = Boolean(pendingOrderId);

  const billing = (() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("billingDetails") || "{}"
      );
    } catch {
      return {};
    }
  })();

  const normalAmount = Number(
    sessionStorage.getItem("grandTotal") || 0
  );

  const pendingAmount = Number(
    sessionStorage.getItem("pendingStripeAmount") || 0
  );

  // Pending order amount or normal order amount
  const amount = isPendingOrder ? pendingAmount : normalAmount;

  // Pending order ID or normal order ID
  const orderId = isPendingOrder
    ? pendingOrderId
    : sessionStorage.getItem("orderId");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements || loading) return;

    const cardElement = elements.getElement(CardElement);

    if (!cardElement || !orderId) {
      alert("Card details or order ID missing.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Invalid order amount. Please check your order.");
      return;
    }

    setLoading(true);

    try {
      // Step 1: Create PaymentIntent
      const response = await axios.post(
        `${API_URL}/create-payment-intent?website=${encodeURIComponent(WEBSITE)}`,
        {
          order_id: Number(orderId),
        }
      );

      if (
        !response.data.success ||
        !response.data.client_secret
      ) {
        throw new Error(
          response.data.message || "Unable to start payment."
        );
      }

      // Step 2: Confirm card payment
      const result = await stripe.confirmCardPayment(
        response.data.client_secret,
        {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: billing?.name || "",
              email: billing?.email || "",
            },
          },
        }
      );

      if (result.error) {
        alert(result.error.message || "Payment failed.");
        return;
      }

      if (result.paymentIntent?.status !== "succeeded") {
        alert("Payment is not completed yet.");
        return;
      }

      // Step 3: Verify payment with backend
      const verifyResponse = await axios.post(
        `${API_URL}/verify-payment-intent?website=${encodeURIComponent(WEBSITE)}`,
        {
          order_id: Number(orderId),
          payment_intent_id: result.paymentIntent.id,
        }
      );


if (verifyResponse.data.success) {
	
	 console.log("Stripe payment verified:", verifyResponse.data);
  // Save order details for PaymentSuccess page
  sessionStorage.setItem("orderId", String(orderId));
  sessionStorage.setItem("grandTotal", String(amount));

  sessionStorage.setItem(
    "stripe_payment_id",
    result.paymentIntent.id
  );

  sessionStorage.setItem("stripe_payment_verified", "true");

  sessionStorage.setItem(
    "paymentDate",
    verifyResponse.data.date_time || new Date().toISOString()
  );

  sessionStorage.setItem(
    "invoice_url",
    verifyResponse.data.invoice_url || ""
  );

  console.log("Stripe payment verified:", verifyResponse.data);
  sessionStorage.setItem("orderId", String(orderId));
sessionStorage.setItem("grandTotal", String(amount));
sessionStorage.setItem("stripe_payment_id", result.paymentIntent.id);
sessionStorage.setItem("stripe_payment_verified", "true");

  // Clear pending checkout details after saving success details
  if (isPendingOrder) {
    sessionStorage.removeItem("pendingStripeOrderId");
    sessionStorage.removeItem("pendingStripeAmount");
  }

  navigate("/payment-success");
} else {
  alert(
    verifyResponse.data.message ||
      "Payment verification is pending. Please contact support before retrying."
  );
}

    } catch (err) {
      console.error(
        "Stripe error:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
          err.message ||
          "Payment failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-container">
      <h2>Stripe Payment</h2>

      <h4>${amount.toFixed(2)}</h4>

      <form onSubmit={handleSubmit}>
        <div
          style={{
            border: "1px solid #ddd",
            padding: 15,
            borderRadius: 5,
            marginBottom: 20,
          }}
        >
          <CardElement
            options={{
              hidePostalCode: true,
              style: {
                base: {
                  fontSize: "16px",
                },
              },
            }}
          />
        </div>

        <button
          type="submit"
          disabled={!stripe || loading || amount <= 0}
          style={{
            width: "100%",
            height: 50,
            background: "#635bff",
            color: "#fff",
            border: 0,
            borderRadius: 5,
            fontSize: 18,
            cursor: "pointer",
          }}
        >
          {loading
            ? "Processing..."
            : `Pay $${amount.toFixed(2)}`}
        </button>
      </form>
    </div>
  );
}

export default CheckoutForm;
