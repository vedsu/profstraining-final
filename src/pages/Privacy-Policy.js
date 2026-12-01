
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";

function PrivacyPolicy() {
	
  const [privacy, setPrivacy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");


  // =====================================================
  // GET PRIVACY POLICY
  // =====================================================


useEffect(() => {
  axios
    .get(`${API_URL}/privacy-policy?Website=${WEBSITE}`)
    .then((res) => {
		
      console.log("PRIVACY POLICY RESPONSE:", res.data);

      if (res.data?.status === true && res.data?.data) {
        setPrivacy(res.data.data);
      } else {
        setPrivacy(null);
        setErrorMessage("Privacy Policy is not available.");
      }
    })
    .catch((error) => {
      console.error("PRIVACY POLICY API ERROR:", error);
      setErrorMessage("Unable to load Privacy Policy.");
    })
    .finally(() => {
      setLoading(false);
    });
}, []);
  
  
 
  
  return (
    <>
	
	<Helmet>
        <title>Privacy Policy | Profs Training Data Practices Guide</title>
        <meta
          name="description"
          content="Review how Profs Training handles personal information, webinar updates, communication preferences, and training registration support."
        />
    </Helmet>
     
		<section class="section-top">
			<div class="container">
				<div class="col-lg-10 offset-lg-1 text-center">
					<div class="section-top-title wow fadeInRight" data-wow-duration="1s" data-wow-delay="0.3s" data-wow-offset="0">
						<h1>Privacy Policy</h1>
						<ul>
							<li><a href="/">Home</a></li>
							<li> / Privacy Policy</li>
						</ul>
					</div>
				</div>
			</div>
		</section>	
		
		
		<style>{`
			.ll ul {
				list-style: disc;
			}
		`}</style>


		<div id="contact" class="contact_area section-padding">
			<div class="container">

			  
			   
				<div class="row justify-content-center">

					<div class="col-lg-10 col-md-10 col-12 wow fadeInUp"
						 data-wow-duration="1s"
						 data-wow-delay="0.2s"
						 data-wow-offset="0">

						 <div class="card border-0 shadow-lg rounded-4">

							
							<div className="card-body p-4 p-lg-5 ll">
							  {loading ? (
								<p class="text-center">Loading Privacy Policy...</p>
							  ) : errorMessage ? (
								<p>{errorMessage}</p>
							  ) : privacy?.privacy_desc ? (
								<div
								  className="privacy-content"
								  dangerouslySetInnerHTML={{
									__html: privacy.privacy_desc,
								  }}
								/>
							  ) : (
								<p>Privacy Policy content is not available.</p>
							  )}
							</div>


						</div>

					</div>
				</div>
			</div>
		</div>

    </>
  );
}

export default PrivacyPolicy;