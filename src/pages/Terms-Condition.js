
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";

function Terms() {
	
  const [terms, setTerms] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");


  // =====================================================
  // GET PRIVACY POLICY
  // =====================================================


useEffect(() => {
  axios
    .get(`${API_URL}/terms-conditions?Website=${WEBSITE}`)
    .then((res) => {
		
      console.log("Terms Conditions RESPONSE:", res.data);

      if (res.data?.status === true && res.data?.data) {
        setTerms(res.data.data);
      } else {
        setTerms(null);
        setErrorMessage("Terms Conditions is not available.");
      }
    })
    .catch((error) => {
      console.error("Terms Conditions API ERROR:", error);
      setErrorMessage("Unable to load Terms Conditions.");
    })
    .finally(() => {
      setLoading(false);
    });
}, []);
 
  return (
    <>
	 <Helmet>
        <title>Terms & Conditions | Profs Training Course Access Policy </title>
        <meta
          name="description"
          content="Read Profs Training terms for webinar access, copyrighted training content, authorized use, vendor processing, and purchase conditions."
        />
     </Helmet>
    
		<section className="section-top">
			<div className="container">
				<div className="col-lg-10 offset-lg-1 text-center">
					<div className="section-top-title wow fadeInRight" data-wow-duration="1s" data-wow-delay="0.3s" data-wow-offset="0">
						<h1>Terms & Conditions</h1>
						<ul>
							<li><a href="/">Home</a></li>
							<li> / Terms & Conditions</li>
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


	<div id="contact" className="contact_area section-padding">
		<div className="container">

			<div className="row justify-content-center">

				<div className="col-lg-10 col-md-10 col-12 wow fadeInUp"
					 data-wow-duration="1s"
					 data-wow-delay="0.2s"
					 data-wow-offset="0">

					<div className="card border-0 shadow-lg rounded-4">

						<div className="card-body p-4 p-lg-5 ll">
						
							{loading ? (
								<p class="text-center">Loading Terms & Conditions...</p>
							  ) : errorMessage ? (
								<p>{errorMessage}</p>
							  ) : terms?.terms_desc ? (
								<div
								  className="privacy-content"
								  dangerouslySetInnerHTML={{
									__html: terms.terms_desc,
								  }}
								/>
							  ) : (
							  
								<p>Terms & Conditions content is not available.</p>
								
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

export default Terms;