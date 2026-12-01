
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";


function SpeakerOpportunity() {
	
	const [formData, setFormData] = useState({
	  name: "",
	  email: "",
	  job_title: "",
	  company: "",
	  phone: "",
	  industries: "",
	  fax: "",
	});

	const [loading, setLoading] = useState(false);
	const [successMsg, setSuccessMsg] = useState("");
	const [errorMsg, setErrorMsg] = useState("");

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

  try {
	  
    setLoading(true);

    const nameParts = formData.name.trim().split(/\s+/);

    const payload = {
      first_name: nameParts[0] || "",
      last_name: nameParts.slice(1).join(" "),
      email: formData.email.trim(),
      job_title: formData.job_title.trim(),
      company: formData.company.trim(),
      phone: formData.phone.trim(),
      fax: formData.fax.trim(),
      industries: formData.industries.trim(),
      education: "",
      bio: "",
      website: WEBSITE,
    };

    const response = await axios.post(
      `${API_URL}/speaker-opportunity?Website=${WEBSITE}`,
      payload
    );

    if (response.data?.status === true) {
      setSuccessMsg(
        response.data.message ||
        "Speaker Opportunity Submitted Successfully."
      );

      setFormData({
        name: "",
        email: "",
        job_title: "",
        company: "",
        phone: "",
        industries: "",
        fax: "",
      });
    } else {
      setErrorMsg(
        response.data?.message || "Unable to submit the form."
      );
    }
  } catch (error) {
    console.error(
      "Speaker Opportunity Error:",
      error.response?.data || error.message
    );

    setErrorMsg(
      error.response?.data?.message ||
      "Unable to submit. Please check the form."
    );
  } finally {
    setLoading(false);
  }
};




  return (
    <>
	
	<style>{`
	.unsubscribe_text {
    font-size: 22px;
    line-height: 38px;
    color: #222;
}
	`}</style>
	
	<Helmet>
        <title>Speaker Opportunity | Profs Training Webinars Online</title>
        <meta
          name="description"
          content="Apply to speak with Profs Training and share your expertise through live webinars, industry education, and professional training sessions."
        />
     </Helmet>
    
		<section className="section-top">
			<div className="container">
				<div className="col-lg-10 offset-lg-1 text-center">
					<div className="section-top-title wow fadeInRight" data-wow-duration="1s" data-wow-delay="0.3s" data-wow-offset="0">
						<h1>Speaker Opportunity</h1>
						<ul>
							<li><a href="/">Home</a></li>
							<li> / Speaker Opportunity</li>
						</ul>
					</div>
				</div>
			</div>
		</section>	
		
				
		<div id="contact" className="contact_area section-padding">
			<div className="container">		

				<div className="row justify-content-center mb-5 mt-5 mt-md-0">
					<div className="col-lg-10 text-center">
					  <p className="unsubscribe_text">
						Share your expertise through live webinars and industry training sessions.
					  </p>
					</div>
				</div>			
				<div className="row justify-content-center">					
					<div className="col-lg-10 col-sm-12 col-xs-12 wow fadeInUp" data-wow-duration="1s" data-wow-delay="0.2s" data-wow-offset="0">	
						<div className="card border-0 shadow-lg rounded-4">

							<div className="card-body p-4 p-lg-5">					
								<div className="contact">
									<form className="form" onSubmit={handleSubmit}>
									
									 {/* Success / Error Message */}
									  {(successMsg || errorMsg) && (
										<div className={`alert ${ successMsg ? "alert-success" : "alert-danger"} text-center`}
										  role="alert" style={{ marginBottom: "25px", borderRadius: "8px", fontWeight: "500", }} >
										  {successMsg || errorMsg}
										</div>
									  )}

										<div className="row">
											<div className="form-group col-md-6">
												<label>Name <span className="text-danger">*</span></label>
												<input type="text" name="name" className="form-control"  placeholder="Your Name" value={formData.name}  onChange={handleChange}  required />
											</div>
																						
											<div className="form-group col-md-6">
												<label>Email <span className="text-danger">*</span></label>
												<input type="email" name="email" className="form-control" placeholder="Your Email" value={formData.email} onChange={handleChange} required />
											</div>
											<div className="form-group col-md-6">
												<label>Job Title</label>
												<input type="text" name="job_title" className="form-control" placeholder="Job Title" value={formData.job_title} onChange={handleChange} />
											</div>
											
											<div className="form-group col-md-6">
												<label>Company</label>
												<input type="text" name="company" className="form-control" placeholder="Company" value={formData.company} onChange={handleChange} />
											</div>
											
											<div className="form-group col-md-6">
												<label>Phone <span className="text-danger">*</span></label>
												<input type="number" name="phone" className="form-control" placeholder="Phone" value={formData.phone} onChange={handleChange} required />
											</div>
											
											<div className="form-group col-md-6">
												<label>Fax </label>
												<input type="text" name="fax" className="form-control" placeholder="Fax" value={formData.fax} onChange={handleChange} />
											</div>
											
											<div className="form-group col-md-12">
												<label>Industries</label>
												<textarea rows="4" name="industries" className="form-control" placeholder="Industries"  value={formData.industries} onChange={handleChange} />
											</div>
											<div className="col-md-12 text-center">
												<button type="submit" name="submit" id="submitButton" className="btn_one" disabled={loading} title="Submit Your Message!" >
												  {loading ? "Submitting..." : "Submit"}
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

export default SpeakerOpportunity;