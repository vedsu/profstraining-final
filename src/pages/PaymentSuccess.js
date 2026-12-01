
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";

function PaymentSuccess() {
	
    const [displayOrderId, setDisplayOrderId] = useState("");
    const [displayAmount, setDisplayAmount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState("");
    const [processing, setProcessing] = useState(true);
    const [paymentError, setPaymentError] = useState("");
    const [invoiceUrl, setInvoiceUrl] = useState("");

    useEffect(() => {
        processPayment();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

		const clearPurchaseSession = (actualOrderId) => {
		
        const userInfo = sessionStorage.getItem("USERINFO");

        // Preserve login session for logged-in customers.
        if (!userInfo) {
            sessionStorage.clear();
        } else {
            [
                "cart",
                "billingDetails",
                "subtotal",
                "discount",
                "couponCode",
                "grandTotal",
                "invoice_number",
                "orderId",
                "order_datetimezone",
                "GUEST_CHECKOUT",
            ].forEach((key) => sessionStorage.removeItem(key));
        }

        sessionStorage.setItem("lastOrderId", String(actualOrderId));
        window.dispatchEvent(new Event("cartUpdated"));
    };

    const showSuccessfulOrder = (order, fallbackOrderId, fallbackAmount) => 
	{
		
		const actualOrderId =
			order?.order_no ||
			order?.orderNo ||
			`PTOR00${order?.id || fallbackOrderId}`;

        const actualAmount =
            order?.grand_total ??
            order?.amount ??
            fallbackAmount ??
            0;

        const actualInvoiceUrl =
            order?.invoice_url ||
            order?.invoiceUrl ||
            sessionStorage.getItem("invoice_url") ||
            "";
		
        setDisplayOrderId(String(actualOrderId));
        setDisplayAmount(Number(actualAmount));
        setInvoiceUrl(actualInvoiceUrl);
		
        if (actualInvoiceUrl) 
		{
			sessionStorage.setItem("invoice_url", actualInvoiceUrl);
        }
		
        sessionStorage.setItem("lastOrderId", String(actualOrderId));
		
        clearPurchaseSession(actualOrderId);
    };

    const processPayment = async () => 
	{
		
        try {
			
            const params = new URLSearchParams(window.location.search);

            const paypalOrderId = params.get("token");
            const urlOrderId = params.get("order_id");
            const paymentParam = params.get("payment");

            const orderId =
                urlOrderId ||
                sessionStorage.getItem("orderId");

            const storedAmount =
                sessionStorage.getItem("grandTotal") || "0";
			
            if (!orderId) {
                throw new Error(
                    "Order ID not found. Please contact support."
                );
            }

            // ================================================
            // PAYPAL PAYMENT CAPTURE
            // ================================================
            if (paymentParam === "paypal" || paypalOrderId) {
                setPaymentMethod("paypal");

                if (!paypalOrderId) {
                    throw new Error(
                        "PayPal token not found in the return URL."
                    );
                }

                const response = await axios.post(
                    `${API_URL}/paypal/capture-order?website=${WEBSITE}`,
                    {
                        orderID: paypalOrderId,
                        order_id: Number(orderId),
                    }
                );
			
                console.log("PAYPAL CAPTURE RESPONSE:", response.data);
				
				console.log("Payment response:", response.data);
				console.log("Invoice URL:", response.data?.invoice_url);
				console.log("Order data:", response.data?.order);
				
                if (!response.data?.success) {
					
                    throw new Error(
                        response.data?.message ||
                        "PayPal payment capture failed."
                    );
                }

                // The backend must confirm capture before returning success.
                const order = response.data.order || {};

                showSuccessfulOrder(
                    {
                        ...order,
                        id: order.id || response.data.order_id || orderId,
                        grand_total:
                            order.grand_total ??
                            response.data.grand_total ??
                            storedAmount,
                        order_no:
                            order.order_no ||
                            response.data.order_no,
                        invoice_url:
                            response.data.invoice_url ||
                            order.invoice_url,
                    },
                    orderId,
                    storedAmount
                );

                return;
            }

            // ================================================
            // STRIPE PAYMENT INTENT
            // ================================================
			
			
            setPaymentMethod("stripe");
			
            const paymentIntentId =
                params.get("payment_intent_id") ||
                sessionStorage.getItem("stripe_payment_id");

            const stripeAlreadyVerified =
                sessionStorage.getItem("stripe_payment_verified") === "true";
				
				console.log("========== STRIPE DEBUG ==========");
				console.log("Current URL:", window.location.href);
				console.log("Order ID:", orderId);
				console.log("Payment Intent ID:", paymentIntentId);
				console.log("Stripe Already Verified:", stripeAlreadyVerified);
				console.log(
					"Session Storage Payment ID:",
					sessionStorage.getItem("stripe_payment_id")
				);
				
			
            if (paymentIntentId) {
                // Verify with the Laravel backend. Never trust the
                // frontend alone to declare a payment successful.
                const response = await axios.post(
                    `${API_URL}/verify-payment-intent?website=${WEBSITE}`,
                    {
                        order_id: Number(orderId),
                        payment_intent_id: paymentIntentId,
                    }
                );

                console.log("STRIPE VERIFICATION RESPONSE:", response.data);
				
				console.log("Payment response:", response.data);
				console.log("Invoice URL:", response.data?.invoice_url);
				console.log("Order data:", response.data?.order);
				

                if (!response.data?.success) {
                    throw new Error(
                        response.data?.message ||
                        "Stripe payment verification failed."
                    );
                }
			
                const order = response.data.order || {};
				

                sessionStorage.setItem(
                    "stripe_payment_verified",
                    "true"
                );
				
				
                showSuccessfulOrder(
                    {
                        ...order,
                        id: order.id || response.data.order_id || orderId,
                        grand_total:
                            order.grand_total ??
                            response.data.grand_total ??
                            storedAmount,
                        order_no:
                            order.order_no ||
                            response.data.order_no,
                        invoice_url:
                            response.data.invoice_url ||
                            order.invoice_url,
                    },
                    orderId,
                    storedAmount
                );

                return;
            }

            // If CheckoutForm already verified the PaymentIntent,
            // it should set this flag before navigating here.
			
            if (stripeAlreadyVerified) {
				
                showSuccessfulOrder(
				
                    {},
                    orderId,
                    storedAmount
                );
				
                return;
            }

            throw new Error(
			
                "Stripe payment verification details are missing. Please contact support before retrying payment."
            );
        } catch (error) {
			
            console.error(
                "PAYMENT SUCCESS PAGE ERROR:",
                error.response?.data || error.message
            );

            setPaymentError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.message ||
                "Unable to verify payment."
            );
			
        } finally {
            setProcessing(false);
        }
    };

    return (
        <>
            <style>{`
                .success-area {
                    min-height: 85vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #f4f8ff, #eef8f4);
                    padding: 60px 15px;
                }

                .success-box {
                    width: 100%;
                    max-width: 700px;
                    background: #fff;
                    border-radius: 20px;
                    text-align: center;
                    padding: 55px 45px;
                    box-shadow: 0 15px 40px rgba(0,0,0,.08);
                }

                .success-icon {
                    width: 110px;
                    height: 110px;
                    margin: 0 auto 25px;
                    border-radius: 50%;
                    background: #22c55e;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 55px;
                    color: #fff;
                    box-shadow: 0 10px 30px rgba(34,197,94,.35);
                }

                .error-icon {
                    background: #dc2626;
                }

                .success-box h2 {
                    font-size: 38px;
                    font-weight: 700;
                    color: #082567;
                    margin-bottom: 15px;
                }

                .success-box p {
                    color: #666;
                    font-size: 18px;
                    line-height: 32px;
                    margin-bottom: 35px;
                }

                .order-card {
                    background: #f7f9fc;
                    border: 1px dashed #4f46e5;
                    border-radius: 12px;
                    padding: 20px;
                    margin-bottom: 30px;
                }

                .order-card h5 {
                    margin: 0;
                    color: #555;
                    font-size: 16px;
                    font-weight: 600;
                }

                .order-card h3 {
                    margin-top: 10px;
                    color: #4f46e5;
                    font-size: 28px;
                    font-weight: 700;
                    overflow-wrap: anywhere;
                }

                .payment-method {
                    margin-top: 10px;
                    font-size: 14px;
                    color: #777;
                }

                .success-info {
                    display: flex;
                    justify-content: space-between;
                    gap: 20px;
                    margin-bottom: 35px;
                    flex-wrap: wrap;
                }

                .info-box {
                    flex: 1;
                    min-width: 180px;
                    background: #f8fafc;
                    border-radius: 12px;
                    padding: 18px;
                }

                .info-box h6 {
                    color: #777;
                    margin-bottom: 8px;
                    font-size: 15px;
                }

                .info-box h4 {
                    margin: 0;
                    color: #082567;
                    font-size: 22px;
                    font-weight: 700;
                    overflow-wrap: anywhere;
                }

                .payment-error {
                    background: #fff1f2;
                    color: #b91c1c;
                    padding: 15px;
                    border-radius: 8px;
                    margin-bottom: 25px;
                    line-height: 25px;
                }

                .success-buttons {
                    display: flex;
                    justify-content: center;
                    gap: 15px;
                    flex-wrap: wrap;
                }

                .success-btn {
                    display: inline-block;
                    background: #4f46e5;
                    color: #fff;
                    text-decoration: none;
                    padding: 14px 28px;
                    border-radius: 8px;
                    font-weight: 600;
                    border: 2px solid #4f46e5;
                }

                .success-btn:hover {
                    background: #082567;
                    border-color: #082567;
                    color: #fff;
                }

                .secondary-btn {
                    background: #fff;
                    color: #4f46e5;
                }

                @media(max-width: 768px) {
                    .success-box {
                        padding: 35px 20px;
                    }

                    .success-box h2 {
                        font-size: 30px;
                    }

                    .success-box p {
                        font-size: 16px;
                        line-height: 28px;
                    }

                    .success-info {
                        flex-direction: column;
                    }

                    .order-card h3 {
                        font-size: 24px;
                    }
                }
            `}</style>

            <section className="success-area">
                <div className="success-box">
                    {processing ? (
                        <>
                            <div className="success-icon">...</div>
                            <h2>Verifying Payment</h2>
                            <p>
                                Please wait while we verify your{" "}
                                {paymentMethod || "online"} payment.
                            </p>
                        </>
                    ) : paymentError ? (
                        <>
                            <div className="success-icon error-icon">!</div>
                            <h2>Payment Verification Failed</h2>

                            <div className="payment-error">
                                {paymentError}
                            </div>

                            <p>
                                Do not pay again until you confirm the
                                payment status with support.
                            </p>

                            <div className="success-buttons">
                                <Link to="/cart" className="success-btn">
                                    Return to Cart
                                </Link>
                                <Link
                                    to="/"
                                    className="success-btn secondary-btn"
                                >
                                    Home
                                </Link>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="success-icon">✓</div>

                            <h2>Payment Successful</h2>

                            <p>
                                Thank you for your purchase. Your payment
                                has been verified successfully.
                            </p>

                            <div className="order-card">
                                <h5>Order Number</h5>
                                <h3>{displayOrderId}</h3>

                                <div className="payment-method">
                                    Payment Method:{" "}
                                    {paymentMethod === "paypal"
                                        ? "PayPal"
                                        : "Stripe"}
                                </div>
                            </div>

                            <div className="success-info">
                                <div className="info-box">
                                    <h6>Payment Status</h6>
                                    <h4 style={{ color: "#22c55e" }}>
                                        Paid
                                    </h4>
                                </div>

                                <div className="info-box">
                                    <h6>Order Amount</h6>
                                    <h4>
                                        $
                                        {Number(displayAmount || 0).toFixed(2)}
                                    </h4>
                                </div>
                            </div>

                            <div className="success-buttons">
                                <Link
                                    to="/"
                                    className="success-btn secondary-btn"
                                >
                                    Continue Shopping
                                </Link>

                                {invoiceUrl && (
                                    <a
                                        href={invoiceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="success-btn"
                                    >
                                        View Invoice
                                    </a>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </section>
        </>
    );
}

export default PaymentSuccess;
