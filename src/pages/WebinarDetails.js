import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import axios from "axios";
import { decode } from "html-entities";
import { API_URL, WEBSITE } from "../config";


function WebinarDetails() {

	const { slug } = useParams();
	const navigate = useNavigate();
	const [showFullBio, setShowFullBio] = useState(false);
	
	const formatWebinarDate = (dateValue) => {
    if (!dateValue) return "";

    // Extract date without timezone conversion
    const datePart = String(dateValue).substring(0, 10);

    const [year, month, day] = datePart.split("-").map(Number);

    if (!year || !month || !day) return "";

    // Create local calendar date
    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    });
};
	
	
		const webinarCacheKey = `${WEBSITE}_webinar_details_${slug}`;

		const [webinar, setWebinar] = useState(() => {
		  try {
			const cached = sessionStorage.getItem(webinarCacheKey);
			return cached ? JSON.parse(cached) : null;
		  } catch {
			return null;
		  }
		});

  
	const [total, setTotal] = useState(0);

	const [selected, setSelected] = useState({
	  live: false,
	  recording: false,
	  download: false,
	  transcript: false,
	});
	
	
	const [showLoginRegisterModal, setShowLoginRegisterModal] = useState(false);
	const [modalTab, setModalTab] = useState("login");

	const [loginData, setLoginData] = useState({
	  Email: "",
	  Password: "",
	});

	const [registerData, setRegisterData] = useState({
	  Name: "",
	  Email: "",
	  Password: "",
	  Contact: "",
	  Role: "",
	  UserType: "",
	});
	
	const [optionError, setOptionError] = useState("");

	const handleModalLogin = async (e) => {
	  e.preventDefault();
	  
	  if (!loginData.Email || !loginData.Password) {
		alert("Please enter email and password");
		return;
	  }
	  
	  try {
		  
		const response = await axios.post(
		  `${API_URL}/customer-login`,
		  {
			Email: loginData.Email,
			Password: loginData.Password,
			UserType: loginData.UserType,
			Website: WEBSITE,
		  }
		);
		
		if (response.data.success) {
			  const user = response.data.user;

			  sessionStorage.setItem("USERINFO", JSON.stringify(user));
			  sessionStorage.setItem("AUTH_TOKEN", response.data.token);

			  window.dispatchEvent(new Event("authChanged"));

			  // Close popup after successful login
			  setShowLoginRegisterModal(false);

			  // Add to cart only if a training option is selected
			  const hasSelectedOption =
				selected.live ||
				selected.recording ||
				selected.download ||
				selected.transcript;

			  if (hasSelectedOption) {
				addToCart();
			  }
			} else {
			  alert(response.data.message || "Invalid Credentials");
			}
		
	  } catch (error) {
		  
		alert("Login Failed");
	  }
	  
	};

	const handleModalRegister = async (e) => {
		
	  e.preventDefault();
	  
	  if (!registerData.Name || !registerData.Email || !registerData.Password || !registerData.Contact) 
	  {
		  
		alert("Please fill all required fields");
		return;
		
	  }
	  
	  const formData = new FormData();
	  formData.append("Name", registerData.Name);
	  formData.append("Email", registerData.Email);
	  formData.append("Password", registerData.Password);
	  formData.append("Contact", registerData.Contact);
	  formData.append("Role", registerData.Role);
	  formData.append("UserType", registerData.UserType);
	  formData.append("Website", WEBSITE);
	  
	  try {
		  
		const response = await axios.post(
		  `${API_URL}/customer-register`,
		  formData,
		  { headers: { "Content-Type": "multipart/form-data" } }
		  
		);
		
		if (response.data.success) 
		{
			  const user = response.data.user;

			  sessionStorage.setItem("USERINFO", JSON.stringify(user));
			  sessionStorage.setItem("AUTH_TOKEN", response.data.token);

			window.dispatchEvent(new Event("authChanged"));
			 
			 const added = addToCart();

			if (added) {
			  setShowLoginRegisterModal(false);
			}
			  
		} else {
			
		  alert(response.data.message || "Registration Failed");
		  
		}
		
	  } catch (error) {
		  
		if (error.response && error.response.status === 203) {
			
		  alert(error.response.data.message || "User already registered");
		  
		} else {
			
		  alert("Registration Failed");
		}
	  }
	};


	const showSHRM =
  slug ===
  "managing-remote--multistate-employees-payroll-tax--compliance-essentials-for-hr";


useEffect(() => {
  // 1. Load cached details immediately
  try {
    const cached = sessionStorage.getItem(
      `${WEBSITE}_webinar_details_${slug}`
    );

    if (cached) {
      const cachedWebinar = JSON.parse(cached);

      if (cachedWebinar && typeof cachedWebinar === "object") {
        setWebinar(cachedWebinar);
      }
    }
  } catch (error) {
    console.warn("Webinar cache could not be read:", error);
  }

  // 2. Fetch latest details from API
  const getWebinarDetails = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/conference-details/${slug}?Website=${WEBSITE}`
      );

      console.log("WEBINAR DETAILS:", res.data);

      const responseData = res.data;
      const conference = responseData.conference || {};
      const conferenceInfo = responseData.conference_info || {};

      const trainingOptions = Array.isArray(responseData.training_options)
        ? responseData.training_options
        : [];

      const ceuProviders = Array.isArray(responseData.ceu_providers)
        ? responseData.ceu_providers
        : [];

      const getPrice = (optionName) => {
        const option = trainingOptions.find(
          (item) =>
            String(item.name || "").trim().toLowerCase() ===
            optionName.toLowerCase()
        );

        return Number(option?.price || 0);
      };

      const formattedWebinar = {
        ...conference,
        ...conferenceInfo,

        id: conference.id,
        topic: conference.conference_name || "",
        webinar_url: conference.conference_url || "",
        webinar_id: conference.webinar_id || "",
        date: conference.date || "",
        time: conference.time || "",
        minute: conference.minute ?? 0,
        ampm: conference.ampm || "",
        timezone: conference.timezone || "ET",
        duration: conference.length || 0,

        speaker: conference.speaker_name || "",
        speaker_image: conference.speaker_image || "",
        speaker_bio: conference.speaker_desc || "",
        category: conference.category_name || "",
        industry: conference.category_name || "",

        description: conferenceInfo.description || "",

        sessionLive:
          String(conference.type || "").toLowerCase() === "live",

        priceLive: getPrice("Live Session"),
        priceRecording: getPrice("Recording"),
        priceDigitalDownload: getPrice("Digital Download"),
        priceTranscript: getPrice("Transcript (PDF)"),

        certificate: ceuProviders.map((cert) => ({
          id: cert.id,
          name: cert.title || "",
          description: cert.description || "",
          url: cert.logo || "",
        })),
      };

      setWebinar(formattedWebinar);
	  
	  // Save latest webinar details in sessionStorage
		try {
		  sessionStorage.setItem(
			`${WEBSITE}_webinar_details_${slug}`,
			JSON.stringify(formattedWebinar)
		  );
		} catch (error) {
		  console.warn("Webinar cache could not be saved:", error);
		}

      const savedSelection = sessionStorage.getItem(
        `selected_${formattedWebinar.id}`
      );

      if (savedSelection) {
        const parsed = JSON.parse(savedSelection);
        setSelected(parsed);

        let totalAmount = 0;

        if (parsed.live) {
          totalAmount += formattedWebinar.priceLive;
        }

        if (parsed.recording) {
          totalAmount += formattedWebinar.priceRecording;
        }

        if (parsed.download) {
          totalAmount += formattedWebinar.priceDigitalDownload;
        }

        if (parsed.transcript) {
          totalAmount += formattedWebinar.priceTranscript;
        }

        setTotal(totalAmount);
      }
    } catch (error) {
      console.error("Webinar Details API Error:", error);
    }
  };

  getWebinarDetails();
}, [slug]);


  if (!webinar) {
    return (
      <div className="container text-center py-5">
        <h3>Loading...</h3>
      </div>
    );
  }
  
  
  const handleCheckbox = (type) => {

  const updated = {
    ...selected,
    [type]: !selected[type],
  };

  setSelected(updated);
  setOptionError("");
  
  sessionStorage.setItem(
  `selected_${webinar.id}`,
  JSON.stringify(updated)
);

  let totalAmount = 0;

  if (updated.live) {
    totalAmount += Number(webinar.priceLive || 0);
  }

  if (updated.recording) {
    totalAmount += Number(webinar.priceRecording || 0);
  }

  if (updated.download) {
    totalAmount += Number(webinar.priceDigitalDownload || 0);
  }

  if (updated.transcript) {
    totalAmount += Number(webinar.priceTranscript || 0);
  }

  setTotal(totalAmount);
};


console.log(decode(webinar.description));

	const addToCart = () => {
		  const hasSelectedOption =
			selected.live ||
			selected.recording ||
			selected.download ||
			selected.transcript;

		  if (!hasSelectedOption) {
			setOptionError("Please select at least one training option");
			return false;
		  }

		  setOptionError("");

		  const selectedOptions = [];

		  if (selected.live) {
			selectedOptions.push({
			  name: "Live Session",
			  price: webinar.priceLive || 0,
			});
		  }

		  if (selected.recording) {
			selectedOptions.push({
			  name: "Recording",
			  price: webinar.priceRecording || 0,
			});
		  }

		  if (selected.download) {
			selectedOptions.push({
			  name: "Digital Download",
			  price: webinar.priceDigitalDownload || 0,
			});
		  }

		  if (selected.transcript) {
			selectedOptions.push({
			  name: "Transcript PDF",
			  price: webinar.priceTranscript || 0,
			});
		  }

		  const cartItemsToAdd = selectedOptions.map((option) => ({
			webinarId: webinar.id,
			webinarSlug: webinar.webinar_url,
			title: webinar.topic,
			speaker: webinar.speaker,
			category: webinar.category,
			date: webinar.date,
			time: webinar.time,
			duration: webinar.duration,
			optionName: option.name,
			price: Number(option.price),
			quantity: 1,
			totalPrice: Number(option.price),
		  }));

		  const existingCart = JSON.parse(
			sessionStorage.getItem("cart") || "[]"
		  );

		  const updatedCart = [...existingCart];

		  cartItemsToAdd.forEach((newItem) => {
			const exists = updatedCart.find(
			  (item) =>
				item.webinarId === newItem.webinarId &&
				item.optionName === newItem.optionName
			);

			if (!exists) {
			  updatedCart.push(newItem);
			}
		  });

		  sessionStorage.setItem("cart", JSON.stringify(updatedCart));

		  window.dispatchEvent(new Event("cartUpdated"));

		  navigate("/Cart");
		  return true;
	};

  return (
  

    <>
     <style>{`

.training-options-box{
    background: #fff;
    border-radius: 18px;
    overflow: hidden;
    border: 1px solid #ececec;
    box-shadow: 0 6px 20px rgba(0,0,0,0.05);
}


.training-header{
    background: linear-gradient(90deg,#efdfc9,#dfe3ff);
    padding: 18px 15px;
    text-align: center;
    border-bottom: 1px solid #ececec;
}

.training-header h3{
    margin: 0;
    font-size: 20px;
    font-weight: 800;
    color: #082567;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}


.training-item{
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1px solid #f1f1f1;
    transition: 0.3s;
}

.training-item:hover{
    background: #fafbff;
}


.training-left{
    font-size: 15px;
    color: #3c3c3c;
    font-weight: 500;
    line-height: 1.5;
    width: 68%;
}


.training-right{
    display: flex;
    align-items: center;
    gap: 14px;
}


.training-price{
    font-size: 16px;
    font-weight: 700;
    color: #082567;
    min-width: 65px;
    text-align: right;
}


.training-check{
    width: 16px;
    height: 16px;
    cursor: pointer;
    accent-color: #5663e9;
}

/* Total */
.training-total{
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px 20px;
    background: #fafafa;
}

.training-total h4{
    margin: 0;
    font-size: 18px;
    font-weight: 700;
    color: #082567;
}

.training-total .total-price{
    font-size: 22px;
    font-weight: 800;
    color: #5663e9;
}


.cart-btn-area{
    padding:20px;
    display:flex;
    flex-direction:column;
    gap:12px;
}

.cart-btn-area .cart-btn{
    width:100%;
    margin:0 !important;
}
.cart-btn{
    display: inline-block;
    background: linear-gradient(90deg,#5663e9,#6c63ff);
    color: #fff;
    padding: 11px 19px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
    transition: 0.3s;
}

.cart-btn:hover{
    background: #f26b65;
    color: #fff;
}


@media(max-width:991px){

    .training-options-box{
        margin-top: 30px;
    }
}

@media(max-width:767px){

    .training-item{
        padding: 14px 16px;
    }

    .training-header h3{
        font-size: 18px;
    }

    .training-total h4{
        font-size: 17px;
    }

    .training-total .total-price{
        font-size: 20px;
    }

    .cart-btn{
        width: 100%;
        text-align: center;
    }
}




@media(max-width:767px){

    .single_event_text_single h4{
        font-size: 24px !important;
        line-height: 1.4;
        margin-bottom: 15px;
        word-break: break-word;
    }
		
   
    .training-options-box{
        margin-top: 25px;
    }

    .container{
        padding-left: 15px;
        padding-right: 15px;
    }
}



.register-modal-overlay{
    position:fixed;
    top:0;
    left:0;
    width:100%;
    height:100%;
    background:rgba(0,0,0,0.6);
    display:flex;
    justify-content:center;
    align-items:center;
    z-index:99999;
}

.register-modal{
    background:#fff;
    width:500px;
    max-width:95%;
    padding:30px;
    border-radius:10px;
    position:relative;
}

.register-modal h3{
    text-align:center;
    margin-bottom:20px;
    color:#082567;
    font-weight:700;
}

.register-modal input{
    width:100%;
    padding:12px;
    margin-bottom:15px;
    border:1px solid #ddd;
    border-radius:6px;
}

.close-modal{
    position:absolute;
    right:15px;
    top:10px;
    background:none;
    border:none;
    font-size:30px;
    cursor:pointer;
}

@media only screen
and (min-width: 834px)
and (max-width: 1194px) {

  .button-group {
    display: flex;
    gap: 10px;
    flex-wrap: nowrap;
  }

  .button-group .btn {
    flex: 1;
    padding: 12px 6px;
    font-size: 13px;
  }

}

/* ===========================
   Responsive
=========================== */

@media (max-width:1199px){

.training-options-box{
    width:100%;
}

.training-item{
    padding:14px 15px;
}

.training-left{
    width:60%;
    font-size:14px;
}

.training-right{
    gap:8px;
}

.training-price{
    min-width:55px;
    font-size:15px;
}

.cart-btn-area{
    padding:15px;
}

.cart-btn{
    width:100%;
}

}

@media (max-width:991px){

.training-options-box{
    margin-top:30px;
}

.cart-btn{
    width:100%;
}

}

@media (max-width:767px){

.training-item{
    flex-wrap:wrap;
    align-items:flex-start;
}

.training-left{
    width:100%;
    margin-bottom:10px;
}

.training-right{
    width:100%;
    justify-content:space-between;
}

.training-total{
    flex-direction:row;
}

.cart-btn-area{
    padding:15px;
}

}
	 `}</style>

	
		<section className="section-top">
			<div className="container">
				<div className="col-lg-10 offset-lg-1 text-center">
					<div className="section-top-title wow fadeInRight" data-wow-duration="1s" data-wow-delay="0.3s" data-wow-offset="0">
						<h1>{webinar.topic}</h1>
						<ul>
							<li>
							  <span style={{ color: "#525fe1", fontWeight: "600" }}>
							    Presented by
							  </span>{" "}
							  <strong>{webinar.speaker}</strong>
							</li>
							</ul>
					</div>
				</div>
			</div>
		</section>	
		
		<style>{`
		.btn-order{
		
        background-color: #0b104a;
    color: #ffffff;
      border-style: groove;
       border-color: #0b104a;
    border-radius: 6px;
    padding: 2px;
	    font-size: inherit;
}


.speaker-bio{
    margin-top:20px;
    text-align:left;
    line-height:1.8;
    font-size:16px;
}

.speaker-bio p{
    margin-bottom:15px;
}

.speaker-bio ul{
    padding-left:20px;
}

.speaker-bio li{
    margin-bottom:8px;
}

.instructor-thumb img {
    width: 12%;
}


.user-type-row{
    display:flex;
    justify-content:space-between;
    margin-bottom:20px;
}

.user-type-label{
   
    align-items:center;
    gap:8px;
    font-size:16px;
    font-weight:500;
    cursor:pointer;
}

.user-type-label input{
    width:18px;
    height:18px;
    cursor:pointer;
}

.detail-icon{
    font-size:16px;
   color: #cdc4c4;
    margin-right:15px;
    margin-top:4px;
    flex-shrink:0;
}

button.btn_one.webinar-details {
    padding: 8px 20px !important;
    font-size: 15px;
    border-radius: 4px;
    min-width: 140px;
}





.webinar-description{
    font-size:16px;
    line-height:1.9;
}

.webinar-description p{
    margin-bottom:18px;
}

.webinar-description ul{
    margin:15px 0;
    padding-left:22px;
}

.webinar-description li{
    list-style:disc;
    margin-bottom:8px;
}

.webinar-description strong{
    font-weight:700;
}



.speaker-section{
    margin-top:25px;
}

.speaker-bio{
    overflow:hidden;
    transition:all .4s ease;
    line-height:1.9;
    font-size:16px;
    color:#444;
}

/* Show only first 8 lines */
.speaker-bio.collapsed{
    display:-webkit-box;
    -webkit-box-orient:vertical;
    -webkit-line-clamp:8;
    overflow:hidden;
}

/* Full text */
.speaker-bio.expanded{
    display:block;
}

.read-more-btn{
    padding:0;
    margin-top:15px;
    font-weight:600;
    color:#525fe1;
    text-decoration:none;
    border:none;
    background:none;
}

.read-more-btn:hover{
    color:#f26b65;
    text-decoration:underline;
}
		
	 `}</style>
		
		<section className="our_event section-padding">
			<div className="container">
				<div className="row">	
					<div className="col-12 col-lg-8">
						<div className="single_event_single">
							
							<div className="card shadow-sm border-0 mb-4 webinar-info-card">

  <div className="card-body">

    <div className="row g-4">

      {/* Date */}
      {/* Date */}
<div className="col-lg-3 col-md-6 col-12">
  <div className="d-flex">
    <i className="fa fa-calendar detail-icon"></i>

    <div>
      {webinar.sessionLive ? (
        <>
          <small className="text-muted d-block">
            Date
          </small>

        <strong>
    {formatWebinarDate(webinar.date)}
</strong>
        </>
      ) : (
        <>
          <small className="text-muted d-block">
            Available
          </small>

          <strong>
            All Days
          </strong>
        </>
      )}
    </div>
  </div>
</div>


      {/* Time */}

      <div className="col-lg-3 col-md-6 col-12">

        <div className="d-flex">

          <i className="fa fa-clock-o detail-icon"></i>

          <div>
			{webinar.sessionLive ? (
                <>
            <small className="text-muted d-block">
              Time
            </small>

				<strong>

					{`${String(webinar.time || "0").padStart(2, "0")}:${String(
									  webinar.minute ?? 0
									).padStart(2, "0")} ${String(webinar.ampm || "").toUpperCase()}`}{" "}
									{webinar.timezone || "ET"}
				</strong>
                </>
              ) : (
                <>
				  <small className="text-muted d-block">
              Access
            </small>
                 <strong> 6 Months
				 </strong>
                </>
              )}
			
           

          </div>

        </div>

      </div>


      {/* Duration */}

      <div className="col-lg-3 col-md-6 col-12">

        <div className="d-flex">

         <i className="fa fa-hourglass-half detail-icon"></i>

          <div>

            <small className="text-muted d-block">
              Duration
            </small>

            <strong>

              
                {webinar.duration} Minutes

            </strong>

          </div>

        </div>

      </div>


      {/* Webinar ID */}

      <div className="col-lg-3 col-md-6 col-12">

        <div className="d-flex">

          <i className="fa fa-id-card detail-icon"></i>

          <div>

            <small className="text-muted d-block">
              Webinar ID
            </small>

        <strong>
		  {`${webinar.speaker_id}00${webinar.id}`.replace(/[A-Za-z_]/g, "")}
		</strong>

          </div>

        </div>

      </div>

    </div>

    <hr />

    <div className="text-lg-end text-center">

     <button
		  className="btn_one webinar-details"
		  onClick={() =>
			window.open(
			  `/order-form/${webinar.conference_url || webinar.webinar_url}`,
			  "_blank"
			)
		  }
		>
		  Order Form
		</button>

    </div>

  </div>

</div>


{Array.isArray(webinar.certificate) &&
  webinar.certificate.length > 0 &&
  webinar.certificate
    .filter(
      (cert) =>
        cert?.name &&
        cert.name.toLowerCase() !== "none"
    )
    .map((cert, index) => (
      <div
        className="card shadow-sm border-0 mt-4 certificate-card mb-4"
        key={cert.id || index}
      >
        <div className="card-body">

          <div className="row align-items-center">

            <div className="col-lg-2 col-md-3 col-sm-3 col-12 text-center mb-3 mb-md-0">

              <img
                src={cert.url}
                alt={cert.name}
                className="img-fluid certificate-logo"
              />

            </div>

            <div className="col-lg-10 col-md-9 col-sm-9 col-12">

              <div
                className="certificate-description"
                dangerouslySetInnerHTML={{
                  __html: decode(cert.description || "")
                }}
              />

            </div>

          </div>

        </div>
      </div>
    ))}
			

				<div
				  className="webinar-description"
				  dangerouslySetInnerHTML={{
					__html: decode(webinar.description || "").replace(
					  /(<li>[\s\S]*?<\/li>)+/g,
					  (match) => `<ul>${match}</ul>`
					),
				  }}
				/>	
				</div>
                            <div className="course-details-content section-bg">
                                <ul className="nav nav-tabs" role="tablist">
                                  
                                    <li className="nav-item">
                                        <a href="#instructor" className="nav-link active" data-bs-toggle="tab">Speaker</a>
                                    </li>
                                  
                                </ul>
                                <div className="tab-content" id="myTabContent">
                                  
                                  
                                    <div className="tab-pane show fade active" id="instructor">
                                        <div className="overview text-center">
                                            <div className="instructor-item">
                                                <div className="instructor-thumb">
                                                   
														  <img
															src={webinar.speaker_image}
															alt={webinar.speaker}
														  />
														
                                                </div>
                                                <div className="instructor-content">
                                                    <h6 className="title">
													  {webinar.speaker}
													</h6>
                                                    <span className="details">{webinar.industry}</span>
                                                </div>
                                            </div>
												<div className="speaker-section">

												  <div
													className={`speaker-bio ${showFullBio ? "expanded" : "collapsed"}`}
													dangerouslySetInnerHTML={{
													  __html: decode(webinar.speaker_bio || ""),
													}}
												  />

												  {decode(webinar.speaker_bio || "").trim() !== "" && (
													<button
													  type="button"
													  className="btn btn-link read-more-btn"
													  onClick={() => setShowFullBio(!showFullBio)}
													>
													  {showFullBio ? "Show Less ▲" : "Read More ▼"}
													</button>
												  )}

												</div>

                                          
                                        </div>
                                    </div>
                             
                                </div>
                            </div>						
					</div>
				<div className="col-12 col-lg-4">
    
	<div className="training-options-box">

    
			<div className="training-header">
				<h3>Training Options</h3>
			</div>
			
			{optionError && (
				  <div
					className="alert alert-danger"
					role="alert"
					style={{
					  marginBottom: "15px",
					  borderRadius: "6px",
					  fontSize: "14px",
					}}
				  >
					{optionError}
				  </div>
				)}

   
		    {webinar.sessionLive && (
				<div className="training-item">
					<div className="training-left">Live Session</div>

					<div className="training-right">
					  <div
						className="training-price"
						data-price={webinar.priceLive || 0}
					  >
						${webinar.priceLive || 0}
					  </div>

					  <input
						type="checkbox"
						className="training-check"
						checked={selected.live}
						onChange={() => handleCheckbox("live")}
					  />
					</div>
				</div>
		    )}

   
    <div className="training-item">
		<div className="training-left">Recording</div>
			<div className="training-right">
				<div className="training-price" data-price={webinar.priceRecording || 0}>
				  ${webinar.priceRecording || 0}
				</div>
				<input
				  type="checkbox"
				  className="training-check"
				  checked={selected.recording}
				  onChange={() => handleCheckbox("recording")}
				/>
			</div>
		</div>

   
    <div className="training-item">
	  <div className="training-left">Digital Download</div>
		<div className="training-right">
			<div className="training-price" data-price={webinar.priceDigitalDownload || 0}>
			  ${webinar.priceDigitalDownload || 0}
			</div>
			<input
			  type="checkbox"
			  className="training-check"
			  checked={selected.download}
			  onChange={() => handleCheckbox("download")}
			/>
		</div>
	</div>

   
    <div className="training-item">
		<div className="training-left">Transcript (PDF)</div>
			<div className="training-right">
				<div className="training-price" data-price={webinar.priceTranscript || 0}>
				  ${webinar.priceTranscript || 0}
				</div>
				<input
				  type="checkbox"
				  className="training-check"
				  checked={selected.transcript}
				  onChange={() => handleCheckbox("transcript")}
				/>
			</div>
		</div>

   
    

   
    <div className="training-total">
        <h4>Total</h4>
        <div className="total-price">${total}</div>
    </div>

  
    <div className="cart-btn-area">
        {sessionStorage.getItem("USERINFO") ? (
          <button className="cart-btn" onClick={addToCart}>
            Add to Cart
          </button>
        ) : (
          <>
           <button
			  className="cart-btn me-3 mb-2 mb-md-0"
			  onClick={() => {

				  // Guest checkout flag
				  sessionStorage.setItem("GUEST_CHECKOUT", "true");

				  addToCart();

			  }}
			>
			  Continue As Guest
			</button>
            <button
              className="cart-btn register-btn"
              onClick={() => setShowLoginRegisterModal(true)}
            >
              Login / Register
            </button>
          </>
        )}
    </div>

</div>

</div>
				</div>
			</div>
		</section>
		
		
    

{showLoginRegisterModal && (
  <div className="register-modal-overlay">
    <div className="register-modal">
      <button className="close-modal" onClick={() => setShowLoginRegisterModal(false)}>×</button>
      <div style={{ display: "flex", marginBottom: "20px" }}>
        <button
          className={`btn w-50 ${modalTab === "login" ? "btn_one" : "btn-light"}`}
          onClick={() => setModalTab("login")}
          style={{ borderRadius: "6px 0 0 6px" }}
        >Login</button>
        <button
          className={`btn w-50 ${modalTab === "register" ? "btn_one" : "btn-light"}`}
          onClick={() => setModalTab("register")}
          style={{ borderRadius: "0 6px 6px 0" }}
        >Register</button>
      </div>
      {modalTab === "login" ? (
        <form onSubmit={handleModalLogin}>
		
          <input type="email" placeholder="Email" value={loginData.Email} onChange={(e) => setLoginData({ ...loginData, Email: e.target.value })} required />
          <input type="password" placeholder="Password" value={loginData.Password} onChange={(e) => setLoginData({ ...loginData, Password: e.target.value })} required />
		  
			<div className="user-type-row">

				<label className="user-type-label me-4">
					<input
						type="radio"
						name="UserType"
						value="Attendee"
						required
						checked={loginData.UserType === "Attendee"}
						onChange={(e) =>
							setLoginData({
								...loginData,
								UserType: e.target.value,
							})
						}
					/>{" "}
					Customer
				</label>
			
				<label className="user-type-label">
					<input
						type="radio"
						name="UserType"
						value="Speaker"
						required
						checked={loginData.UserType === "Speaker"}
						onChange={(e) =>
							setLoginData({
								...loginData,
								UserType: e.target.value,
							})
						}
					/>{" "}
					Speaker
				</label>

			</div>
          <button type="submit" className="cart-btn" style={{ width: "100%" }}>Login & Continue</button>
        </form>
      ) : (
        <form onSubmit={handleModalRegister}>
          <input type="text" placeholder="Name" value={registerData.Name} onChange={(e) => setRegisterData({ ...registerData, Name: e.target.value })} required />
          <input type="email" placeholder="Email" value={registerData.Email} onChange={(e) => setRegisterData({ ...registerData, Email: e.target.value })} required />
          <input type="password" placeholder="Password" value={registerData.Password} onChange={(e) => setRegisterData({ ...registerData, Password: e.target.value })} required />
          <input type="text" placeholder="Contact" value={registerData.Contact} onChange={(e) => setRegisterData({ ...registerData, Contact: e.target.value })} required />
          <input type="text" placeholder="Role / Job Title" value={registerData.Role} onChange={(e) => setRegisterData({ ...registerData, Role: e.target.value })} />
		<div className="user-type-row">
		
			<label className="user-type-label me-4">
				<input
					type="radio"
					name="UserType"
					value="Attendee"
					required
					checked={registerData.UserType === "Attendee"}
					onChange={(e) =>
						setRegisterData({
							...registerData,
							UserType: e.target.value,
						})
					}
				/>{" "}
				Customer
			</label>

			<label className="user-type-label">
				<input
					type="radio"
					name="UserType"
					value="Speaker"
					required
					checked={registerData.UserType === "Speaker"}
					onChange={(e) =>
						setRegisterData({
							...registerData,
							UserType: e.target.value,
						})
					}
				/>{" "}
				Speaker
			</label>

		</div>
          <button type="submit" className="cart-btn" style={{ width: "100%" }}>Register & Continue</button>
        </form>
      )}
    </div>
  </div>
)}

    </>
  );
}


		

export default WebinarDetails;
