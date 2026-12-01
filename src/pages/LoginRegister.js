import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { API_URL, WEBSITE } from "../config";
function LoginRegister() {
	
	const navigate = useNavigate();

  // Use the same session login state as WebinarDetails.
  useEffect(() => {
    const userInfo = sessionStorage.getItem("USERINFO");
    if (userInfo) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("login");

  const [showPassword, setShowPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("danger");

  const [loginData, setLoginData] = useState({
    Email: "",
    Password: "",
    UserType: "Attendee",
  });

  const [registerData, setRegisterData] = useState({
    Name: "",
    Email: "",
    Password: "",
    Contact: "",
    Role: "",
    UserType: "",
  });
  
  
 
const handleLogin = async (e) => {
  if (e?.preventDefault) e.preventDefault();

  setMessage("");

  if (!loginData.Email || !loginData.Password) {
    setMessageType("danger");
    setMessage("Please enter email and password.");
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  try {
    setLoading(true);

    const response = await axios.post(`${API_URL}/customer-login`, {
      Email: loginData.Email,
      Password: loginData.Password,
      UserType: loginData.UserType || "Attendee",
      Website: WEBSITE,
    });

    if (response.data.success) {
      const user = response.data.user || response.data.message;
      const token = response.data.token || response.data.api_token;

      sessionStorage.setItem("USERINFO", JSON.stringify(user));

      if (token) {
        sessionStorage.setItem("AUTH_TOKEN", token);
      }

      window.dispatchEvent(new Event("authChanged"));
      navigate("/dashboard", { replace: true });
    } else {
      setMessageType("danger");
      setMessage(response.data.message || "Invalid credentials.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  } catch (error) {
    console.error("Login error:", error);

    setMessageType("danger");
    setMessage(
      error.response?.data?.message ||
      "Login failed. Please check your details and try again."
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  } finally {
    setLoading(false);
  }
};




const handleRegister = async (e) => {
  if (e?.preventDefault) e.preventDefault();

  setMessage("");

  if (
    !registerData.Name ||
    !registerData.Email ||
    !registerData.Password ||
    !registerData.Contact ||
    !registerData.UserType
  ) {
    setMessageType("danger");
    setMessage("Please fill all required fields and select a user type.");
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  try {
    setLoading(true);

    const formData = new FormData();
    formData.append("Name", registerData.Name);
    formData.append("Email", registerData.Email);
    formData.append("Password", registerData.Password);
    formData.append("Contact", registerData.Contact);
    formData.append("Role", registerData.Role || "");
    formData.append("UserType", registerData.UserType);
    formData.append("Website", WEBSITE);

    const response = await axios.post(
      `${API_URL}/customer-register`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    if (response.data.success) {
      const user = response.data.user;
      const token = response.data.token || response.data.api_token;

      if (user) {
        sessionStorage.setItem("USERINFO", JSON.stringify(user));
      }

      if (token) {
        sessionStorage.setItem("AUTH_TOKEN", token);
      }

      if (user || token) {
        window.dispatchEvent(new Event("authChanged"));
        navigate("/dashboard", { replace: true });
      } else {
        setMessageType("success");
        setMessage(
          response.data.message || "Registration successful! Please login."
        );

        setActiveTab("login");
        setLoginData({
          Email: registerData.Email,
          Password: "",
          UserType: registerData.UserType || "Attendee",
        });

        setRegisterData({
          Name: "",
          Email: "",
          Password: "",
          Contact: "",
          Role: "",
          UserType: "",
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else {
      setMessageType("danger");
      setMessage(response.data.message || "Registration failed.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  } catch (error) {
    console.error("Registration error:", error);

    setMessageType("danger");
    setMessage(
      error.response?.data?.message ||
      (error.response?.status === 203
        ? "This user may already be registered."
        : "Registration failed. Please try again.")
    );

    window.scrollTo({ top: 0, behavior: "smooth" });
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="container py-5">
      <div
        style={{
          maxWidth: "500px",
          margin: "auto",
          border: "1px solid #ddd",
          padding: "20px",
        }}
      >
        {/* Tabs */}
        <div className="d-flex mb-4">
          <button
            className={`btn w-50 ${
              activeTab === "login" ? "btn_one" : "btn-light"
            }`}
            onClick={() => { setActiveTab("login");  setMessage(""); }}
          >
            Login
          </button>

          <button
            className={`btn w-50 ${
              activeTab === "register" ? "btn_one" : "btn-light"
            }`}
           onClick={() => { setActiveTab("register"); setMessage(""); }}
          >
            Register
          </button>
        </div>

        {/* LOGIN */}
        {activeTab === "login" ? (
          <>
            <h3 className="text-center mb-4">LOGIN HERE</h3>
			
			
			{message && (
			  <div
				className={`alert alert-${messageType} alert-dismissible fade show mb-4`}
				role="alert"
			  >
				{message}

				<button
				  type="button"
				  className="btn-close"
				  aria-label="Close"
				  onClick={() => setMessage("")}
				/>
			  </div>
			)}


            <input
              className="form-control mb-3"
              placeholder="Email"
              value={loginData.Email}
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  Email: e.target.value,
                })
              }
            />
			
            <div style={{ position: "relative" }}>
              <input
                type={showLoginPassword ? "text" : "password"}
                className="form-control mb-3"
                placeholder="Password"
                value={loginData.Password}
                onChange={(e) =>
                  setLoginData({
                    ...loginData,
                    Password: e.target.value,
                  })
                }
              />

              <i
                className={`fa ${
                  showLoginPassword ? "fa-eye" : "fa-eye-slash"
                }`}
                onClick={() =>
                  setShowLoginPassword(!showLoginPassword)
                }
                style={{
                  position: "absolute",
                  right: "15px",
                  top: "15px",
                  cursor: "pointer",
                  color: "#666",
                }}
              ></i>
            </div>
			
			      {/* User Type */}

            <div className="row mb-3">
              <div className="col-6">
                <label>
                  <input
                    type="checkbox"
                    checked={loginData.UserType === "Attendee"}
                    onChange={() => setLoginData({ ...loginData, UserType: "Attendee" })}
                  />{" "}
                  Customer
                </label>
              </div>

              <div className="col-6">
                <label>
                  <input
                    type="checkbox"
                    checked={loginData.UserType === "Speaker"}
                    onChange={() => setLoginData({ ...loginData, UserType: "Speaker" })}
                  />{" "}
                  Speaker
                </label>
              </div>
            </div>

           <button
			  className="btn btn_one w-100"
			  onClick={handleLogin}
			  disabled={loading}
			>
			  {loading ? "Please Wait..." : "Login"}
			</button>
			
			<div className="mt-3">
				  <p className="mb-0">Forgot password?</p>

				 <Link
						to="/forgot-password"
						style={{
							color: "#000080",
							textDecoration: "underline",
							fontWeight: "500",
						}}
					>
						Click here
					</Link>
			</div>
          </>
        ) : (
          <>
            {/* REGISTER */}

            <h3 className="text-center mb-4">
              REGISTER HERE
            </h3>
			
			
			{message && (
			  <div
				className={`alert alert-${messageType} alert-dismissible fade show mb-4`}
				role="alert"
			  >
				{message}

				<button
				  type="button"
				  className="btn-close"
				  aria-label="Close"
				  onClick={() => setMessage("")}
				/>
			  </div>
			)}


            <input
              className="form-control mb-3"
              placeholder="Name"
              value={registerData.Name}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  Name: e.target.value,
                })
              }
            />

            <input
              className="form-control mb-3"
              placeholder="Email"
              value={registerData.Email}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  Email: e.target.value,
                })
              }
            />

            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                className="form-control mb-3"
                placeholder="Password"
                value={registerData.Password}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    Password: e.target.value,
                  })
                }
              />

              <i
                className={`fa ${
                  showPassword ? "fa-eye" : "fa-eye-slash"
                }`}
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                style={{
                  position: "absolute",
                  right: "15px",
                  top: "15px",
                  cursor: "pointer",
                  color: "#666",
                }}
              ></i>
            </div>

            <input
              className="form-control mb-3"
              placeholder="Contact"
              value={registerData.Contact}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  Contact: e.target.value,
                })
              }
            />

            <input
              className="form-control mb-3"
              placeholder="Role"
              value={registerData.Role}
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  Role: e.target.value,
                })
              }
            />

            {/* User Type */}

            <div className="row mb-3">
              <div className="col-6">
                <label>
                  <input
                    type="checkbox"
                    checked={
                      registerData.UserType ===
                      "Attendee"
                    }
                    onChange={() =>
                      setRegisterData({
                        ...registerData,
                        UserType: "Attendee",
                      })
                    }
                  />{" "}
                  Customer
                </label>
              </div>

              <div className="col-6">
                <label>
                  <input
                    type="checkbox"
                    checked={
                      registerData.UserType ===
                      "Speaker"
                    }
                    onChange={() =>
                      setRegisterData({
                        ...registerData,
                        UserType: "Speaker",
                      })
                    }
                  />{" "}
                  Speaker
                </label>
              </div>
            </div>

            <button className="btn btn_one w-100" onClick={handleRegister} disabled={loading}>
              {loading ? "Please Wait..." : "Register"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default LoginRegister;