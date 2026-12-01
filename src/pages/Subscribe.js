import { useState } from "react";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";


function Subscribe() {

const [notification, setNotification] = useState("weekly");

const [formData, setFormData] = useState({
  subscriber_name: "",
  subscriber_email: "",
  subscriber_phone: "",
  subscriber_jobtitle: "",
  subscriber_country: "",
  industry: "",
});

const [successMsg, setSuccessMsg] = useState("");
const [errorMsg, setErrorMsg] = useState("");
const [loading, setLoading] = useState(false);



    // =====================================================
    // COUNTRIES
    // =====================================================

    const countries = [
        "Afghanistan",
        "Albania",
        "Algeria",
        "Andorra",
        "Angola",
        "Antigua and Barbuda",
        "Argentina",
        "Armenia",
        "Australia",
        "Austria",
        "Azerbaijan",
        "Bahamas",
        "Bahrain",
        "Bangladesh",
        "Barbados",
        "Belarus",
        "Belgium",
        "Belize",
        "Benin",
        "Bhutan",
        "Bolivia",
        "Bosnia and Herzegovina",
        "Botswana",
        "Brazil",
        "Brunei",
        "Bulgaria",
        "Burkina Faso",
        "Burundi",
        "Cabo Verde",
        "Cambodia",
        "Cameroon",
        "Canada",
        "Central African Republic",
        "Chad",
        "Chile",
        "China",
        "Colombia",
        "Comoros",
        "Congo",
        "Costa Rica",
        "Croatia",
        "Cuba",
        "Cyprus",
        "Czech Republic",
        "Denmark",
        "Djibouti",
        "Dominica",
        "Dominican Republic",
        "Ecuador",
        "Egypt",
        "El Salvador",
        "Equatorial Guinea",
        "Eritrea",
        "Estonia",
        "Eswatini",
        "Ethiopia",
        "Fiji",
        "Finland",
        "France",
        "Gabon",
        "Gambia",
        "Georgia",
        "Germany",
        "Ghana",
        "Greece",
        "Grenada",
        "Guatemala",
        "Guinea",
        "Guinea-Bissau",
        "Guyana",
        "Haiti",
        "Honduras",
        "Hungary",
        "Iceland",
        "India",
        "Indonesia",
        "Iran",
        "Iraq",
        "Ireland",
        "Israel",
        "Italy",
        "Jamaica",
        "Japan",
        "Jordan",
        "Kazakhstan",
        "Kenya",
        "Kiribati",
        "Kuwait",
        "Kyrgyzstan",
        "Laos",
        "Latvia",
        "Lebanon",
        "Lesotho",
        "Liberia",
        "Libya",
        "Liechtenstein",
        "Lithuania",
        "Luxembourg",
        "Madagascar",
        "Malawi",
        "Malaysia",
        "Maldives",
        "Mali",
        "Malta",
        "Marshall Islands",
        "Mauritania",
        "Mauritius",
        "Mexico",
        "Micronesia",
        "Moldova",
        "Monaco",
        "Mongolia",
        "Montenegro",
        "Morocco",
        "Mozambique",
        "Myanmar",
        "Namibia",
        "Nauru",
        "Nepal",
        "Netherlands",
        "New Zealand",
        "Nicaragua",
        "Niger",
        "Nigeria",
        "North Korea",
        "North Macedonia",
        "Norway",
        "Oman",
        "Pakistan",
        "Palau",
        "Palestine",
        "Panama",
        "Papua New Guinea",
        "Paraguay",
        "Peru",
        "Philippines",
        "Poland",
        "Portugal",
        "Qatar",
        "Romania",
        "Russia",
        "Rwanda",
        "Saint Kitts and Nevis",
        "Saint Lucia",
        "Saint Vincent and the Grenadines",
        "Samoa",
        "San Marino",
        "Sao Tome and Principe",
        "Saudi Arabia",
        "Senegal",
        "Serbia",
        "Seychelles",
        "Sierra Leone",
        "Singapore",
        "Slovakia",
        "Slovenia",
        "Solomon Islands",
        "Somalia",
        "South Africa",
        "South Korea",
        "South Sudan",
        "Spain",
        "Sri Lanka",
        "Sudan",
        "Suriname",
        "Sweden",
        "Switzerland",
        "Syria",
        "Taiwan",
        "Tajikistan",
        "Tanzania",
        "Thailand",
        "Timor-Leste",
        "Togo",
        "Tonga",
        "Trinidad and Tobago",
        "Tunisia",
        "Turkey",
        "Turkmenistan",
        "Tuvalu",
        "Uganda",
        "Ukraine",
        "United Arab Emirates",
        "United Kingdom",
        "United States",
        "Uruguay",
        "Uzbekistan",
        "Vanuatu",
        "Vatican City",
        "Venezuela",
        "Vietnam",
        "Yemen",
        "Zambia",
        "Zimbabwe"
    ];


const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value,
  });
};



const handleSubmit = async (e) => {
  e.preventDefault();

  setSuccessMsg("");
  setErrorMsg("");
  setLoading(true);

  try {
	  
    const payload = {
		
      subscriber_name: formData.subscriber_name.trim(),
      subscriber_email: formData.subscriber_email.trim(),
      subscriber_phone: formData.subscriber_phone.trim(),
      subscriber_jobtitle: formData.subscriber_jobtitle.trim(),
      subscriber_country: formData.subscriber_country,
      industry: formData.industry,
      notification: notification,
      website: WEBSITE,
    };

    console.log("Subscribe Payload:", payload);

    const response = await axios.post(
      `${API_URL}/subscribe?Website=${WEBSITE}`,
      payload
    );

    console.log("Subscribe Response:", response.data);

    if (
      response.data?.status === true ||
      response.data?.status === 1
    ) {
      setSuccessMsg(
        response.data?.message || "Subscribed successfully!"
      );
      setErrorMsg("");

      setFormData({
        subscriber_name: "",
        subscriber_email: "",
        subscriber_phone: "",
        subscriber_jobtitle: "",
        subscriber_country: "",
        industry: "",
      });

      setNotification("weekly");
    } else {
      setErrorMsg(
        response.data?.message || "Unable to subscribe. Please try again."
      );
    }
  } catch (error) {
    console.error(
      "Subscribe Error:",
      error.response?.data || error.message
    );

    setErrorMsg(
      error.response?.data?.message ||
      "Unable to subscribe. Please try again."
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <>
      
	<Helmet>
        <title>Subscribe for Webinar Updates | Profs Training Online </title>
        <meta
          name="description"
          content="Subscribe to Profs Training for webinar updates, expert-led courses, industry training alerts, and professional development opportunities."
        />
     </Helmet>
		<section className="section-top">
			<div className="container">
				<div className="col-lg-10 offset-lg-1 text-center">
					<div className="section-top-title wow fadeInRight" data-wow-duration="1s" data-wow-delay="0.3s" data-wow-offset="0">
						<h1>Subscribe</h1>
						<ul>
							<li><a href="/">Home</a></li>
							<li> / Subscribe</li>
						</ul>
					</div>
				</div>
			</div>
		</section>	
		
		
		<style>{`
		
		.form-check-input{
			appearance: auto !important;
			-webkit-appearance: auto !important;
			-moz-appearance: auto !important;

			width: 16px !important;
			height: 16px !important;

			min-width: 16px !important;
			min-height: 16px !important;

			box-shadow: none !important;
			transform: none !important;

			cursor: pointer;
			vertical-align: middle;
		}


		.form-check-input[type="radio"]{
			border-radius: 50% !important;
		}


		.form-check-input[type="checkbox"]{
			border-radius: 3px !important;
		}


		.form-check-input:checked{
			background-color: #0d6efd !important;
			border-color: #0d6efd !important;
		}


		.form-check-label{
			cursor: pointer;
			margin-left: 4px;
		}


		.form-check-inline{
			margin-right: 18px;
		}
			

		.form-check.form-check-inline {
			margin-top: 26px;
		}	
		
		.unsubscribe_text {
    font-size: 22px;
    line-height: 38px;
    color: #222;
}
		`}</style>


<div id="contact" className="contact_area section-padding">
    <div className="container">
        
		<div className="row justify-content-center mb-5 mt-5 mt-md-0">
            <div className="col-lg-10 text-center">
              <p className="unsubscribe_text">
             Subscribe for exclusive updates on webinars, expert-led training, new courses, and professional development opportunities.
              </p>
            </div>
         </div>
        
        <div className="row justify-content-center">

            <div className="col-lg-10 col-md-10 col-12 wow fadeInUp"
                 data-wow-duration="1s"
                 data-wow-delay="0.2s"
                 data-wow-offset="0">

                 <div className="card border-0 shadow-lg rounded-4">

                    <div className="card-body p-4 p-lg-5">
							
                    <div className="contact">
					{successMsg && (
						  <div className="alert alert-success mb-4 text-center">
							{successMsg}
						  </div>
						)}
						
                       <form className="form" onSubmit={handleSubmit}>
					  
						
                            <div className="row">

                               
                                <div className="form-group col-md-6 mb-2">
                                    <label>Name <span className="text-danger">*</span></label>

                                   <input type="text" name="subscriber_name" className="form-control" placeholder="Your Name" value={formData.subscriber_name} onChange={handleChange} required />
                                </div>
								
								<div className="form-group col-md-6 mb-2">
                                    <label>Email <span className="text-danger">*</span></label>

                                    <input type="email" name="subscriber_email" className="form-control" placeholder="Your Email" value={formData.subscriber_email} onChange={handleChange} required />
								</div>
								<div className="form-group col-md-6 mb-2">
                                    <label>Phone <span className="text-danger">*</span></label>
								
                                   <input type="number" name="subscriber_phone" className="form-control" placeholder="Your Phone" value={formData.subscriber_phone} onChange={handleChange} required />
                                </div>
								
								 <div className="form-group col-md-6 mb-2">
                                    <label>Job Title</label>

                                   <input type="text" name="subscriber_jobtitle" className="form-control" placeholder="Job Title" value={formData.subscriber_jobtitle} onChange={handleChange} />
                                </div>
								
								
								<div className="form-group col-md-12 mb-3">
									<label>Your Industry</label>

									<select name="industry" className="form-control" value={formData.industry} onChange={handleChange} >
										<option value="">---------Select Industry---------</option>
										<option value="Healthcare">Healthcare</option>
										<option value="IT">IT</option>
										<option value="Finance">Finance</option>
										<option value="Education">Education</option>
										<option value="Manufacturing">Manufacturing</option>
										<option value="Retail">Retail</option>
									</select>
								</div>

								
								<div className="form-group col-md-12 mb-2">
									<label>Country</label>

									    <select name="subscriber_country" className="form-control form-control-lg" value={ formData.subscriber_country } onChange={ handleChange } >
										
                                            <option value=""> Select Country </option>

												{countries.map(
                                                    (country) => (

                                                        <option key={country} value={country} > {country} </option>

                                                    )
                                                )}

                                        </select>
								</div>
								
								<div className="form-group col-md-12 mb-2">
									<div className="row align-items-center">

										<div className="col-md-2">
										  <label className="fw-bold mb-0">
											Notification
										  </label>
										</div>

										<div className="col-md-10">

											<div className="form-check form-check-inline">
												<input className="form-check-input" type="radio" name="notification" id="weekly" value="weekly" checked={notification === "weekly"} onChange={(e) => setNotification(e.target.value)} />

												<label className="form-check-label" htmlFor="weekly"> Weekly </label>
											</div>

											<div className="form-check form-check-inline">
												<input className="form-check-input" type="radio" name="notification" id="monthly" value="monthly" checked={notification === "monthly"} onChange={(e) => setNotification(e.target.value)} />
												<label className="form-check-label" htmlFor="monthly"> Monthly	</label>
											</div>

										</div>

									</div>
								</div>
								
							
								
								<div className="form-group col-md-12 mb-4">

									<div className="form-check d-flex align-items-start">

										<input className="form-check-input" type="checkbox" defaultChecked id="terms" />

										<label className="form-check-label terms_text ms-2" htmlFor="terms">

											By Agreeing to our Terms of Service and privacy policy,
											you can receive mail notifications.

											Enjoy a <span>$30</span> discount on your first event,
											and subscribe to our newsletter with the option
											to unsubscribe anytime.

										</label>

									</div>

								</div>

                                
                                <div className="col-md-12 text-center">
									<button type="submit" name="submit" id="submitButton" className="btn_one" disabled={loading} title="Submit Your Message!" >
										  {loading ? (
											<>
											  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" ></span>
											  Submitting...
											</>
										  ) : (
											"Submit"
										  )}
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
	</div>

     
    </>
  );
}

export default Subscribe;