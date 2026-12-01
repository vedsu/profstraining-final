
import React, { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";

function Unsubscribe() {
  const [email, setEmail] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const successTimer = useRef(null);

  useEffect(() => {
    return () => {
      if (successTimer.current) {
        clearTimeout(successTimer.current);
      }
    };
  }, []);

  const validation = async (e) => {
    e.preventDefault();

    setSuccessMsg("");
    setErrorMsg("");

    if (successTimer.current) {
      clearTimeout(successTimer.current);
    }

    try {
		
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/unsubscribe`,
        {
          email: email.trim(),
          Website: WEBSITE,
        }
      );

		console.log(response.data);

      if (response.data?.status === true) {
        setEmail("");

        setSuccessMsg(
          response.data.message ||
            "Unsubscribe request submitted successfully."
        );

        successTimer.current = setTimeout(() => {
          setSuccessMsg("");
        }, 4000);
		
      } else {
        setErrorMsg(
          response.data?.message ||
            "Unable to unsubscribe. Please try again."
        );
      }
    } catch (error) {
      console.error(
        "Unsubscribe Error:",
        error.response?.data || error
      );

      setErrorMsg(
        error.response?.data?.message ||
          "Unable to unsubscribe. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>
          Unsubscribe from Webinar Updates | Profs Training Online
        </title>
        <meta
          name="description"
          content="Update your email preferences or unsubscribe from Profs Training webinar updates, course announcements, and professional training notifications."
        />
      </Helmet>

      <section className="section-top">
        <div className="container">
          <div className="col-lg-10 offset-lg-1 text-center">
            <div
              className="section-top-title wow fadeInRight"
              data-wow-duration="1s"
              data-wow-delay="0.3s"
              data-wow-offset="0"
            >
              <h1>Unsubscribe</h1>
              <ul>
                <li>
                  <a href="/">Home</a>
                </li>
                <li> / Unsubscribe</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .unsubscribe_text {
          font-size: 22px;
          line-height: 38px;
          color: #222;
        }

        .unsubscribe_card {
          background: #fff;
          padding: 50px;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
        }

        .unsubscribe_card .form-group label {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 12px;
          color: #0b1f53;
        }

        .unsubscribe_card .form-control {
          height: 60px;
          border: 1px solid #e2e2e2;
          border-radius: 8px;
          padding: 15px 20px;
          font-size: 16px;
          box-shadow: none;
        }

        .unsubscribe_card .form-control:focus {
          border-color: #5a5de6;
        }

        .unsubscribe_success {
          color: #198754;
          background-color: #d1e7dd;
          border: 1px solid #badbcc;
          border-radius: 8px;
          padding: 12px 15px;
          margin-bottom: 25px;
          font-size: 15px;
          text-align: center;
        }

        .unsubscribe_error {
          color: #dc3545;
          margin-top: 8px;
          font-size: 14px;
        }

        @media only screen and (max-width: 767px) {
          .unsubscribe_card {
            padding: 30px 20px;
          }

          .unsubscribe_text {
            font-size: 16px;
            line-height: 30px;
          }
        }
      `}</style>

      <div id="contact" className="contact_area section-padding">
        <div className="container">
          <div className="row justify-content-center mb-5 mt-5 mt-md-0">
            <div className="col-lg-10 text-center">
              <p className="unsubscribe_text">
                Simply email us from your registered email address.
                We'll verify your account and handle the unsubscribe
                process for you. You'll receive confirmation once it's
                done.
              </p>
            </div>
          </div>

          <div className="row justify-content-center">
		  
            <div className="col-lg-8 col-md-10 col-12 wow fadeInUp" data-wow-duration="1s" data-wow-delay="0.2s" data-wow-offset="0" >
              <div className="unsubscribe_card">
                <div className="contact">
				
                  {successMsg && (
                    <div
                      className="unsubscribe_success"
                      role="status"
                    >
                      <i
                        className="fa fa-check-circle"
                        style={{ marginRight: "8px" }}
                      />
                      <strong>{successMsg}</strong>
                    </div>
                  )}
					
                  {errorMsg && (
                    <div
                      className="unsubscribe_error"
                      role="alert"
                    >
                      {errorMsg}
                    </div>
                  )}
				
                <form className="form" onSubmit={validation}>
                    <div className="row">
                      <div className="form-group col-md-12 mb-4">
                        <label>
                          Email <span className="text-danger">*</span>
                        </label>
                        
						<input type="email" className="form-control" placeholder="Enter Your Email" value={email} onChange={(e) => { setEmail(e.target.value); setSuccessMsg(""); setErrorMsg(""); }} required />
                      
					  </div>
					
                      <div className="col-md-12 text-center">
                        <button type="submit" className="btn_one" disabled={loading} >
                          {loading ? "Please Wait..." : "Submit"}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Unsubscribe;
