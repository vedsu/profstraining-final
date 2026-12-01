
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";


function RefundCancellation() {
	
  const [terms, setTerms] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  
  
  // =====================================================
  // GET PRIVACY POLICY
  // =====================================================


	useEffect(() => {
	  axios
		.get(`${API_URL}/refund-cancellation?Website=${WEBSITE}`)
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
			<title>Refund & Cancellation Policy | Profs Training Webinars </title>
			<meta
			  name="description"
			  content="Review refund and cancellation terms for Profs Training webinars, including applicable processing, handling, transaction, or return fees."
			/>
		 </Helmet>
		<section className="section-top">
			<div className="container">
				<div className="col-lg-10 offset-lg-1 text-center">
					<div className="section-top-title wow fadeInRight" data-wow-duration="1s" data-wow-delay="0.3s" data-wow-offset="0">
						<h1>Refund & Cancellation</h1>
						<ul>
							<li><a href="/">Home</a></li>
							<li> / Refund & Cancellation</li>
						</ul>
					</div>
				</div>
			</div>
		</section>	
		
		
		<style>{`
		  .refund-content {
			width: 100%;
			/* color: #071b55;*/
			line-height: 1.7;
			overflow-wrap: anywhere;
		  }

		  .refund-content h1,
		  .refund-content h2,
		  .refund-content h3,
		  .refund-content h4,
		  .refund-content h5,
		  .refund-content h6 {
			color: #071b55;
			font-weight: 400;
			line-height: 1.4;
			margin-top: 0.5rem;
			margin-bottom: 0.25rem;
		  }

		  .refund-content h1 { font-size: 1.75rem; }
		  .refund-content h2 { font-size: 1.5rem; }
		  .refund-content h3 { font-size: 1.3rem; }
		 

		  .refund-content p {
			margin-bottom: 0.75rem;
		  }

		  .refund-content ul {
			list-style-type: disc;
			padding-left: 2.2rem;
			margin-top: 0.25rem;
			margin-bottom: 0.5rem;
		  }

		  .refund-content ol {
			list-style-type: decimal;
			padding-left: 2.2rem;
			margin-top: 0.25rem;
			margin-bottom: 0.5rem;
		  }

		  .refund-content li {
			display: list-item;
			padding-left: 0;
			margin-bottom: 0.15rem;
		  }

		  .refund-content ul ul {
			list-style-type: circle;
		  }

		  .refund-content img {
			max-width: 100%;
			height: auto;
		  }

		  .refund-content table {
			width: 100%;
			border-collapse: collapse;
		  }

		  .refund-content th,
		  .refund-content td {
			border: 1px solid #dee2e6;
			padding: 0.5rem;
		  }

		  @media (max-width: 767.98px) {
			.refund-content h1 { font-size: 1.5rem; }
			.refund-content h2 { font-size: 1.3rem; }
			.refund-content h3 { font-size: 1.15rem; }
			.refund-content h4 { font-size: 1.05rem; }

			.refund-content ul,
			.refund-content ol {
			  padding-left: 1.5rem;
			}
		  }
		`}</style>


		<div className="contact_area py-5">
		  <div className="container">
			<div className="row justify-content-center">
			  <div className="col-12 col-lg-10">

				<div className="card border-0 shadow-lg rounded-4">
				  <div className="card-body p-3 p-md-4 p-lg-5">

					{loading ? (
					  <p className="text-center mb-0">
						Loading Refund & Cancellation...
					  </p>
					) : errorMessage ? (
					  <p className="text-center mb-0">
						{errorMessage}
					  </p>
					) : terms?.refund_desc ? (
					  <div
						className="refund-content"
						dangerouslySetInnerHTML={{
						  __html: terms.refund_desc || "",
						}}
					  />
					) : (
					  <p className="mb-0">
						Refund & Cancellation content is not available.
					  </p>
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

export default RefundCancellation;