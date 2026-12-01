import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";


function About() {
	
		const [about, setAbout] = useState(null);
		

			useEffect(() => {
			axios
			  .get(`${API_URL}/about-list?Website=${WEBSITE}`)
			  .then((res) => {
				console.log("about-list:", res.data);

				// Handle API response formats
				const responseData = res.data?.data ?? res.data;
				setAbout(
				  Array.isArray(responseData)
					? responseData[0] ?? null
					: responseData
				);
			  })
			  .catch((err) => {
				console.error("About API Error:", err);
				setAbout(null);
			  })
			  
		  }, []);

		 

  return (
     <>
	 
	<Helmet>
	  <title>About Profs Training | Expert-Led Webinar Course Hub </title>
	  <meta
		name="description"
		content="Learn how Profs Training supports professionals with live and on-demand webinars across compliance, healthcare, HR, pharma, finance, and IT."
	  />
	</Helmet>
		<section className="section-top">
			<div className="container">
				<div className="col-lg-10 offset-lg-1 text-center">
					<div className="section-top-title wow fadeInRight" data-wow-duration="1s" data-wow-delay="0.3s" data-wow-offset="0">
						<h1>About Us</h1>
						<ul>
							<li><a href="/">Home</a></li>
							<li> / About</li>
						</ul>
					</div>
				</div>
			</div>
		</section>	
		
			
	
	<section className="ab_area section-padding">
		<div className="container">									
			<div className="row">								
				<div className="col-lg-6 col-sm-12 col-xs-12 wow fadeInUp" data-wow-duration="1s" data-wow-delay="0.2s" data-wow-offset="0">
					<div className="ab_img">
						<img src="/assets/img/aboutus.png" className="img-fluid" alt="image" />
					</div>
				</div>						
				<div className="col-lg-6 col-sm-12 col-xs-12 wow fadeInUp" data-wow-duration="1s" data-wow-delay="0.1s" data-wow-offset="0">
					<div className="ab_content">
						 <h2>
						 {about?.heading || "Empower Your Professional Growth With Us"}
						</h2>
						<div
							dangerouslySetInnerHTML={{
								__html: about?.description || "",
							}}
						/>
					</div>
				</div>				  
			</div>
		</div>
	</section>
		
	
			
	<section className="top_cat__area section-padding"  style={{ backgroundImage: "url('/assets/img/bg/shape-1.png')", backgroundSize: "cover", backgroundPosition: "center center",}}>
		<div className="container">									
			<div className="section-title text-center">
				<h2>Empower Your Professional Growth With Us</h2>
				<p>We provide expert-led webinars and professional training programs designed to help you upgrade your skills, stay compliant, and advance your career with flexible online learning solutions.</p>
			</div>						
			<div className="row d-flex align-items-stretch">					
				<div className="col-lg-4 col-sm-12 col-xs-12 wow fadeInUp" data-wow-duration="1s" data-wow-delay="0.2s" data-wow-offset="0">
					<div className="single_tp h-100 w-100">
						
						<h3>Our Vision</h3>
						 <p>{about?.short_description || ""}</p>
					</div>
				</div>			
				<div className="col-lg-4 col-sm-12 col-xs-12 wow fadeInUp" data-wow-duration="1s" data-wow-delay="0.3s" data-wow-offset="0">
					<div className="single_tp h-100 w-100">
						
						<h3>Our Mission</h3>
					  <p>{about?.our_mission || ""}</p>
					</div>
				</div>	
				
				<div className="col-lg-4 col-sm-12 col-xs-12 wow fadeInUp" data-wow-duration="1s" data-wow-delay="0.3s" data-wow-offset="0">
					<div className="single_tp h-100 w-100">
						
						<h3>Our Goal</h3>
						    <p>{about?.our_goal || ""}</p>
					</div>
				</div>					
										
			</div>
		</div>
	</section>
	
  </>
  );
}

export default About;