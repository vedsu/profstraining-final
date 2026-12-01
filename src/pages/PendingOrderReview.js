
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";

function PendingOrderReview() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const encodedOrderId = searchParams.get("order_id");

    const [adminOrder, setAdminOrder] = useState(null);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [orderLoading, setOrderLoading] = useState(true);
    const [paymentLoading, setPaymentLoading] = useState(true);
    const [orderError, setOrderError] = useState("");
    const [paymentProcessingMethod, setPaymentProcessingMethod] = useState("");

    // Fetch pending order from admin URL
    useEffect(() => {
        let cancelled = false;

        const fetchAdminOrder = async () => {
            if (!encodedOrderId) {
                setOrderError("Order ID is missing in URL.");
                setOrderLoading(false);
                return;
            }

            try {
                setOrderLoading(true);
                setOrderError("");

                const response = await axios.get(
                    `${API_URL}/get-payment-order/${encodeURIComponent(encodedOrderId)}?website=${encodeURIComponent(WEBSITE)}`
                );

                console.log("Pending order API response:", response.data);

                if (cancelled) return;

                // Supports the API response format used by the order endpoint
                const order = response.data?.data;

                if (
                    order &&
                    (
                        response.data?.success === true ||
                        response.data?.status === true ||
                        response.data?.status === 1
                    )
                ) {
                    setAdminOrder(order);
                } else {
                    setAdminOrder(null);
                    setOrderError(
                        response.data?.message || "Order details not found."
                    );
                }
            } catch (error) {
                if (cancelled) return;

                console.error(
                    "Pending order fetch error:",
                    error.response?.data || error.message
                );

                setOrderError(
                    error.response?.data?.message ||
                    "Unable to load pending order."
                );
            } finally {
                if (!cancelled) setOrderLoading(false);
            }
        };

        fetchAdminOrder();

        return () => {
            cancelled = true;
        };
    }, [encodedOrderId]);

    // Fetch active payment methods (only once)
    useEffect(() => {
        let cancelled = false;

        const fetchPaymentMethods = async () => {
            try {
                setPaymentLoading(true);

                const response = await axios.get(
                    `${API_URL}/payment-methods?website=${encodeURIComponent(WEBSITE)}`
                );

                console.log("Payment methods response:", response.data);

                if (cancelled) return;

                if (
                    response.data?.success === true &&
                    Array.isArray(response.data?.data)
                ) {
                    setPaymentMethods(
                        response.data.data.filter(
                            (method) => Number(method.status) === 1
                        )
                    );
                } else {
                    setPaymentMethods([]);
                }
            } catch (error) {
                if (cancelled) return;

                console.error(
                    "Payment methods error:",
                    error.response?.data || error.message
                );

                setPaymentMethods([]);
            } finally {
                if (!cancelled) setPaymentLoading(false);
            }
        };

        fetchPaymentMethods();

        return () => {
            cancelled = true;
        };
    }, []);

    // Active payment methods
    const isStripeActive = paymentMethods.some(
        (method) =>
            method.payment_name?.toLowerCase().trim() === "stripe"
    );

    const isPayPalActive = paymentMethods.some(
        (method) =>
            method.payment_name?.toLowerCase().trim() === "paypal"
    );

    const orderId = adminOrder?.id
        ? String(adminOrder.id)
        : "";

    const subtotal = Number(adminOrder?.subtotal ?? 0);
    const discount = Number(adminOrder?.discount ?? 0);

    const finalGrandTotal = Number(
        adminOrder?.grand_total ??
        adminOrder?.grandTotal ??
        adminOrder?.amount ??
        0
    );

    const isOrderReady =
        Boolean(orderId) &&
        !orderLoading &&
        !orderError;

    // Stripe payment — same checkout route as OrderReview
    

const handleStripePayment = () => {
  if (paymentProcessingMethod) return;

  if (!orderId) {
    alert("Order ID missing. Please check your order.");
    return;
  }

  if (!Number.isFinite(finalGrandTotal) || finalGrandTotal <= 0) {
    alert("Please check your order amount.");
    return;
  }

  if (!isStripeActive) {
    alert("Stripe payment is not active.");
    return;
  }

  // Pending order details for existing Stripe checkout
  sessionStorage.setItem("pendingStripeOrderId", String(orderId));
  sessionStorage.setItem(
    "pendingStripeAmount",
    finalGrandTotal.toFixed(2)
  );

  setPaymentProcessingMethod("stripe");

  navigate(`/stripe-checkout?order_id=${encodeURIComponent(orderId)}`);
};



    // PayPal payment — same API as OrderReview
    const handlePayPalPayment = async () => {
		
        if (paymentProcessingMethod) return;

        if (!isPayPalActive) {
            alert("PayPal payment is not active.");
            return;
        }

        if (!isOrderReady || !orderId) {
            alert("Order details are not available.");
            return;
        }

        if (!Number.isFinite(finalGrandTotal) || finalGrandTotal <= 0) {
            alert("Invalid order amount.");
            return;
        }

        try {
			
            setPaymentProcessingMethod("paypal");

            const response = await axios.post(
               `${API_URL}/paypal/create-order?website=${WEBSITE}`,
                {
                    order_id: Number(orderId),
                    amount: Number(finalGrandTotal.toFixed(2)),
                }
            );
			
            console.log("PayPal response:", response.data);
			
            if (
                response.data?.success &&
                response.data?.approval_url
            ) {
                window.location.assign(response.data.approval_url);
                return;
            }

            throw new Error(
                response.data?.message || "Unable to create PayPal order."
            );
			
        } catch (error) {
            console.error(
                "Pending order PayPal error:",
                error.response?.data || error.message
            );

            console.error(
                "PayPal provider response:",
                error.response?.data?.paypal_response
            );

            alert(
                error.response?.data?.message ||
                error.message ||
                "PayPal payment failed."
            );
			
            setPaymentProcessingMethod("");
        }
    };

    const webinars = Array.isArray(adminOrder?.items)
        ? adminOrder.items
        : [];

    return (
        <>
            <section className="section-top">
                <div className="container">
                    <div className="col-lg-10 offset-lg-1 text-center">
                        <div className="section-top-title">
                            <h1>Pending Order Review</h1>
                            <ul>
                                <li><a href="/">Home</a></li>
                                <li> / Pending Order Review</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            <style>{`
                .pending-review-box {
                    border: 1px solid #ececec;
                    border-radius: 12px;
                    overflow: hidden;
                    background: #fff;
                }

                .pending-review-title {
                    background: #f5f5f5;
                    padding: 16px 25px;
                    border-bottom: 1px solid #ececec;
                }

                .pending-review-title h3 {
                    margin: 0;
                    font-size: 26px;
                    font-weight: 700;
                    color: #082567;
                }

                .pending-webinar {
                    padding: 22px 25px;
                    border-bottom: 1px solid #eee;
                }

                .pending-webinar h4 {
                    color: #4f7df3;
                    font-size: 22px;
                    font-weight: 600;
                    margin-bottom: 10px;
                }

                .pending-training-title {
                    margin-top: 18px;
                    color: #082567;
                    font-weight: 700;
                }

                .pending-total-box {
                    background: #f7f7f7;
                    padding: 20px 25px;
                }

                .pending-total-row {
                    display: flex;
                    justify-content: flex-end;
                    align-items: center;
                    gap: 35px;
                    margin: 12px 0;
                }

                .pending-total-row h4 {
                    margin: 0;
                    font-size: 24px;
                    color: #222;
                }

                .pending-total-row span {
                    min-width: 130px;
                    text-align: right;
                    font-size: 28px;
                    font-weight: 700;
                    color: #082567;
                }

                .pending-payment-area {
                    text-align: right;
                    padding: 20px 25px 30px;
                }

                .pending-payment-footer {
                    display: flex;
                    justify-content: flex-end;
                    gap: 12px;
                    flex-wrap: wrap;
                }

                .pending-pay-btn {
                    display: inline-block;
                    background: linear-gradient(90deg, #4f7df3, #5f63ff);
                    color: #fff;
                    padding: 14px 30px;
                    border: 0;
                    border-radius: 8px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                }

                .pending-pay-btn:hover {
                    background: #082567;
                    color: #fff;
                }

                .pending-pay-btn:disabled {
                    opacity: .65;
                    cursor: not-allowed;
                }

                .pending-paypal-btn {
                    background: #003087;
                }

                .pending-paypal-btn:hover {
                    background: #001f5b;
                }

                @media (max-width: 767px) {
                    .pending-review-title,
                    .pending-webinar,
                    .pending-total-box {
                        padding: 18px 15px;
                    }

                    .pending-review-title h3 {
                        font-size: 22px;
                    }

                    .pending-total-row {
                        justify-content: space-between;
                        gap: 10px;
                    }

                    .pending-total-row h4 {
                        font-size: 18px;
                    }

                    .pending-total-row span {
                        min-width: auto;
                        font-size: 22px;
                    }

                    .pending-payment-area {
                        text-align: center;
                        padding: 20px 15px;
                    }

                    .pending-payment-footer {
                        flex-direction: column;
                    }

                    .pending-pay-btn {
                        width: 100%;
                    }
                }
            `}</style>

            <section className="section-padding">
                <div className="container">
                    <div className="pending-review-box">
                        <div className="pending-review-title">
                            <h3>Pending Order Review</h3>
                        </div>

                        {orderLoading && (
                            <div className="alert alert-info m-3">
                                Loading order details...
                            </div>
                        )}

                        {!orderLoading && orderError && (
                            <div className="alert alert-danger m-3">
                                <strong>Order Error:</strong> {orderError}
                            </div>
                        )}

                        {!orderLoading && !orderError && adminOrder && (
                            <>
                                {webinars.length > 0 ? (
                                    webinars.map((webinar, webinarIndex) => {
                                        const options = Array.isArray(webinar.trainingOptions)
                                            ? webinar.trainingOptions
                                            : [];

                                        return (
                                            <div
                                                className="pending-webinar"
                                                key={webinar.webinarId || webinarIndex}
                                            >
                                                <h4>
                                                    Webinar {webinarIndex + 1}:{" "}
                                                    {webinar.topic ||
                                                        webinar.title ||
                                                        "Webinar"}
                                                </h4>

                                                {webinar.speaker && (
                                                    <p>
                                                        <strong>Speaker:</strong>{" "}
                                                        {webinar.speaker}
                                                    </p>
                                                )}

                                                {(webinar.webinardate ||
                                                    webinar.webinarDate ||
                                                    webinar.webinar_date) && (
                                                    <p>
                                                        <strong>Date:</strong>{" "}
                                                        {webinar.webinardate ||
                                                            webinar.webinarDate ||
                                                            webinar.webinar_date}
                                                    </p>
                                                )}

                                                <h5 className="pending-training-title">
                                                    Training Options
                                                </h5>

                                                {options.length > 0 ? (
                                                    <div className="table-responsive">
                                                        <table className="table table-bordered">
                                                            <thead>
                                                                <tr>
                                                                    <th>Training Option</th>
                                                                    <th>Quantity</th>
                                                                    <th>Price</th>
                                                                    <th>Total</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {options.map((option, optionIndex) => {
                                                                    const quantity = Number(option.quantity || 1);
                                                                    const price = Number(option.price || 0);
                                                                    const total = Number(
                                                                        option.totalPrice ??
                                                                        option.total_price ??
                                                                        price * quantity
                                                                    );

                                                                    return (
                                                                        <tr key={optionIndex}>
                                                                            <td>
                                                                                {option.optionName ||
                                                                                    option.training_option ||
                                                                                    option.option_name ||
                                                                                    "Training Option"}
                                                                            </td>
                                                                            <td>{quantity}</td>
                                                                            <td>${price.toFixed(2)}</td>
                                                                            <td>${total.toFixed(2)}</td>
                                                                        </tr>
                                                                    );
                                                                })}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                ) : (
                                                    <p>No training options found for this webinar.</p>
                                                )}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="alert alert-warning m-3">
                                        No webinars found in this order.
                                    </div>
                                )}

                                <div className="pending-total-box">
                                    <div className="pending-total-row">
                                        <h4>Subtotal:</h4>
                                        <span>${subtotal.toFixed(2)}</span>
                                    </div>

                                    <div className="pending-total-row">
                                        <h4>Discount:</h4>
                                        <span style={{ color: "green" }}>
                                            -${discount.toFixed(2)}
                                        </span>
                                    </div>

                                    <hr />

                                    <div className="pending-total-row">
                                        <h4>Grand Total:</h4>
                                        <span>${finalGrandTotal.toFixed(2)}</span>
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="pending-payment-area">
                            {paymentLoading ? (
                                <p>Loading payment methods...</p>
                            ) : (
                                <div className="pending-payment-footer">
                                    {isStripeActive && (
                                        <button
                                            type="button"
                                            className="pending-pay-btn"
                                            disabled={!isOrderReady || !!paymentProcessingMethod}
                                            onClick={handleStripePayment}
                                        >
                                            {paymentProcessingMethod === "stripe"
                                                ? "Opening Stripe..."
                                                : "Pay with Stripe"}
                                        </button>
                                    )}

                                    {isPayPalActive && (
                                        <button
                                            type="button"
                                            className="pending-pay-btn pending-paypal-btn"
                                            disabled={!isOrderReady || !!paymentProcessingMethod}
                                            onClick={handlePayPalPayment}
                                        >
                                            {paymentProcessingMethod === "paypal"
                                                ? "Opening PayPal..."
                                                : "Pay with PayPal"}
                                        </button>
                                    )}

                                    {!isStripeActive && !isPayPalActive && (
                                        <div className="alert alert-warning mb-0">
                                            No payment method is currently available.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

export default PendingOrderReview;
